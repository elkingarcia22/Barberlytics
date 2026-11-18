import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";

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
    const order = ["slipping", "late", "noSecond", "lost"];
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
});
