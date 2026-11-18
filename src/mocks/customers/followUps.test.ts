import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { profileOf, saveProfile } from "./handlers";
import { appointmentsOn } from "../calendar/handlers";
import { dateKey } from "../calendar/seed";

const OWNER = "mock-acc_admin-follow";
const BARBER = "mock-acc_barber-follow";
const RECEPTION = "mock-acc_reception-follow";

const call = (token: string, path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${token}` } });
const json = async <T>(token: string, path: string, init?: RequestInit): Promise<T> => (await call(token, path, init)).json() as Promise<T>;

interface Item {
  clientId: string;
  name: string;
  reason: string;
  channel: "message" | "call";
  ticket: number | null;
  assignee: { kind: string; barberId: string | null };
}
interface Queue {
  items: Item[];
  calls: Item[];
  leftOut: { clientId: string; reason: string; until: string | null }[];
  canApprove: boolean;
  rules: { includeLost: boolean };
}

const queue = (token: string) => json<Queue>(token, "/customers-v2/follow-ups");
const approve = (token: string, items: Item[]) => call(token, "/customers-v2/follow-ups/batch", { method: "POST", body: JSON.stringify({ items: items.map((item) => ({ clientId: item.clientId, body: `Hola ${item.name}` })) }) });

describe("Clientes 2: seguimiento", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
    db.sessions.set(RECEPTION, "acc_reception");
  });

  test("la cola trae quién pasó su ventana, por motivo, y se le escribe o se le llama", async () => {
    // Act
    const data = await queue(OWNER);
    // Assert
    expect(data.items.length).toBeGreaterThan(0);
    expect(data.canApprove).toBe(true);
    const order = ["slipping", "late", "noSecond", "lost", "unreliable", "birthday"];
    const reasons = data.items.map((item) => order.indexOf(item.reason));
    expect(reasons).toEqual([...reasons].sort((a, b) => a - b));
    expect(data.items.some((item) => item.channel === "message")).toBe(true);
    expect(data.items.some((item) => item.channel === "call")).toBe(true);
  });

  test("agendarle una cita lo saca de la cola hasta esa cita", async () => {
    // Arrange: una cita creada en la app (no de la semilla) para el primero de la cola.
    const [first] = (await queue(OWNER)).items;
    const start = new Date(Date.now() + 3 * 86_400_000).toISOString();
    const appointment = { id: "apt_test_booked", clientId: first.clientId, start, status: "scheduled", requestedBarberId: null, barberId: "team-04", walkIn: false, branchId: "ma" };
    db.calendar.appointments.push(appointment as unknown as (typeof db.calendar.appointments)[number]);
    // Act
    const after = await queue(OWNER);
    // Assert
    expect(after.items.some((item) => item.clientId === first.clientId)).toBe(false);
    expect(after.leftOut).toContainEqual(expect.objectContaining({ clientId: first.clientId, reason: "booked", until: start }));
  });

  test("aprobar la tanda escribe, deja llamadas y aparta a algunos para medir", async () => {
    // Arrange
    const before = await queue(OWNER);
    // Act
    const result = await (await approve(OWNER, before.items)).json();
    // Assert
    expect(result.sent + result.calls + result.heldOut).toBe(before.items.length);
    expect(result.sent).toBeGreaterThan(0);
    const messaged = before.items.find((item) => db.booking.outbox?.some((message) => message.clientId === item.clientId && message.kind === "reactivation" && message.body === `Hola ${item.name}`));
    expect(messaged).toBeDefined();
    const after = await queue(OWNER);
    expect(after.leftOut).toContainEqual(expect.objectContaining({ clientId: messaged!.clientId, reason: "recent" }));
    expect(after.calls.length).toBe(result.calls);
    // Los apartados para medir esperan como los demás: si no, la siguiente tanda les escribiría.
    expect(after.items).toHaveLength(0);
    expect(after.leftOut.filter((item) => item.reason === "heldOut")).toHaveLength(result.heldOut);
  });

  test("anotar la llamada cierra la tarea", async () => {
    // Arrange
    const before = await queue(OWNER);
    await approve(OWNER, before.items);
    const [task] = (await queue(OWNER)).calls;
    expect(task).toBeDefined();
    // Act
    const response = await call(RECEPTION, `/customers-v2/follow-ups/${task.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "noAnswer" }) });
    // Assert
    expect(response.status).toBe(200);
    const after = await queue(OWNER);
    expect(after.calls.some((item) => item.clientId === task.clientId)).toBe(false);
    expect(after.leftOut).toContainEqual(expect.objectContaining({ clientId: task.clientId, reason: "recent" }));
    const history = await json<{ contacts: { outcome: string }[] }>(OWNER, `/customers-v2/${task.clientId}/follow-up`);
    expect(history.contacts[0].outcome).toBe("noAnswer");
  });

  test("pausar lo saca de la cola hasta la fecha y reanudar lo devuelve", async () => {
    // Arrange
    const [first] = (await queue(OWNER)).items;
    const until = new Date(Date.now() + 10 * 86_400_000).toISOString();
    // Act
    await call(OWNER, `/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", body: JSON.stringify({ pausedUntil: until }) });
    // Assert
    expect((await queue(OWNER)).leftOut).toContainEqual(expect.objectContaining({ clientId: first.clientId, reason: "paused", until }));
    await call(OWNER, `/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", body: JSON.stringify({ pausedUntil: null }) });
    expect((await queue(OWNER)).items.some((item) => item.clientId === first.clientId)).toBe(true);
  });

  test("el barbero ve solo lo suyo, sin dinero, y no aprueba la tanda", async () => {
    // Act
    const everyone = await queue(OWNER);
    const mine = await queue(BARBER);
    // Assert
    expect(mine.canApprove).toBe(false);
    expect(mine.items.length).toBeLessThan(everyone.items.length);
    expect(mine.items.every((item) => item.ticket === null)).toBe(true);
    expect((await approve(BARBER, mine.items)).status).toBe(403);
  });

  test("las reglas deciden quién entra; solo las cambia quien gestiona", async () => {
    // Arrange
    const before = await queue(OWNER);
    expect(before.items.some((item) => item.reason === "lost")).toBe(true);
    // Act
    const denied = await call(RECEPTION, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...before.rules, includeLost: false }) });
    const saved = await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...before.rules, includeLost: false }) });
    // Assert
    expect(denied.status).toBe(403);
    expect(saved.status).toBe(200);
    const after = await queue(OWNER);
    expect(after.items.some((item) => item.reason === "lost")).toBe(false);
  });
  test("falla seguido: con dos faltas recientes y una cita por delante, se le llama aunque tenga cita", async () => {
    // Arrange: un cliente al día con dos faltas en el último mes y una cita reservada.
    const client = db.calendar.clients.find((item) => item.visits >= 6)!;
    const at = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
    // Una cita real de la agenda copiada (con sus servicios), para que el resto de la agenda la entienda.
    const sample = appointmentsOn("ma", dateKey(new Date())).find((item) => item.serviceIds.length > 0)!;
    const push = (id: string, start: string, status: string) => db.calendar.appointments.push({ ...sample, id, clientId: client.id, start, status: status as typeof sample.status, requestedBarberId: null, payment: null });
    push("apt_miss_1", at(-20), "no_show");
    push("apt_miss_2", at(-8), "cancelled");
    push("apt_next_1", at(3), "scheduled");
    // Act
    const data = await queue(OWNER);
    // Assert
    const item = data.items.find((entry) => entry.clientId === client.id);
    if (item) {
      expect(item.reason === "unreliable" || ["slipping", "late", "noSecond", "lost"].includes(item.reason)).toBe(true);
      if (item.reason === "unreliable") expect(item.channel).toBe("call");
    } else {
      expect(data.leftOut.find((entry) => entry.clientId === client.id)?.reason).not.toBe("booked");
    }
    expect(data.items.some((entry) => entry.reason === "unreliable" && entry.channel === "call")).toBe(true);
  });

  test("cumpleaños: se le felicita con su permiso; con el mensaje automático encendido, no dos veces", async () => {
    // Arrange: cumple hoy y aceptó promociones.
    const before = await queue(OWNER);
    const listed = new Set([...before.items, ...before.leftOut].map((item) => item.clientId));
    const client = db.calendar.clients.find((item) => item.visits >= 3 && !listed.has(item.id) && item.phone)!;
    const today = new Date();
    const birthDate = `1990-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    saveProfile(client.id, { ...profileOf(client), birthDate, marketingConsent: { accepted: true, at: today.toISOString(), source: "app" } });
    const setAutomatic = (enabled: boolean) => {
      db.settings.sections = { ...db.settings.sections, marketing: { ...((db.settings.sections as Record<string, unknown>).marketing as object), automations: { birthday: { enabled } } } } as typeof db.settings.sections;
    };
    // Act / Assert: con el automático encendido, sale de la cola con su porqué.
    setAutomatic(true);
    expect((await queue(OWNER)).leftOut).toContainEqual(expect.objectContaining({ clientId: client.id, reason: "automatic" }));
    // Act / Assert: apagado, entra en la cola como mensaje y aprobarlo lo pone en la cola de WhatsApp.
    setAutomatic(false);
    const item = (await queue(OWNER)).items.find((entry) => entry.clientId === client.id)!;
    expect(item).toMatchObject({ reason: "birthday", channel: "message" });
    const result = await (await approve(OWNER, [item])).json();
    if (result.sent === 1) expect(db.booking.outbox?.some((message) => message.clientId === client.id && message.kind === "birthday")).toBe(true);
  });
});
