import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { profileOf, saveProfile } from "./handlers";
import { appointmentsOn } from "../calendar/handlers";
import { dateKey } from "../calendar/seed";
import { reasonEnteredAt, type PlayReason } from "@/features/customers/engine";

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
  pausedUntil: string | null;
  lastVisitAt: string | null;
  rhythmDays: number | null;
  offer: unknown;
  task: "write" | "call" | "callBack" | "reschedule";
  contactedAt: string | null;
  response: string | null;
  note: string | null;
  complaint: { responseId: string; rating: number; status: string } | null;
}
interface ResultCase {
  clientId: string;
  status: string;
  heldOut: boolean;
  response: string | null;
  channel: string | null;
  reason: string | null;
}
interface Queue {
  items: Item[];
  leftOut: { clientId: string; reason: string; until: string | null }[];
  canApprove: boolean;
  rules: { sender: string; moments: unknown; includeLost: boolean; includeVisitMilestone?: boolean; quiet?: unknown; plays: Record<string, Record<string, unknown>>; escalation: Record<string, number>; birthday: Record<string, unknown>; anniversary: Record<string, unknown>; visitMilestone: Record<string, unknown>; firstThanks: Record<string, unknown>; unreliable: Record<string, number> };
  autoToday: number;
}

/** Sin `scope`, la cola de Seguimiento (recuperar); `moments`, la de Fidelización; `all`, las dos. */
const queue = (token: string, scope?: "moments" | "all") => json<Queue>(token, `/customers-v2/follow-ups${scope ? `?scope=${scope}` : ""}`);
const results = async (token: string, scope?: "moments" | "all") => (await json<{ cases: ResultCase[] }>(token, `/customers-v2/follow-ups/results${scope ? `?scope=${scope}` : ""}`)).cases;
const MOMENTS: readonly string[] = ["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"];
const approve = (token: string, items: Item[]) => call(token, "/customers-v2/follow-ups/batch", { method: "POST", body: JSON.stringify({ items: items.map((item) => ({ clientId: item.clientId, body: `Hola ${item.name}` })) }) });

describe("Clientes 2: seguimiento", () => {
  test("con una queja sin resolver no se le escribe: su caso es una llamada con la queja y, al resolverla, deja de llevarla", async () => {
    // Arrange
    const before = await queue(OWNER, "all");
    const target = before.items.find((item) => item.complaint !== null);
    if (!target?.complaint) throw new Error("La demo no trae ningún caso con queja sin resolver");
    const { responseId } = target.complaint;
    // Assert: se le llama, nunca sale en la tanda de mensajes.
    expect(target.channel).toBe("call");
    expect(target.task).not.toBe("write");
    const sent = (await (await approve(OWNER, [target])).json()) as { sent: number; skipped: { clientId: string; reason: string }[] };
    expect(sent.sent).toBe(0);
    expect(sent.skipped).toEqual([{ clientId: target.clientId, reason: "call" }]);
    // Act: la queja se cierra en Satisfacción.
    const closed = await call(OWNER, `/customers-v2/satisfaction/${encodeURIComponent(responseId)}/recovery`, { method: "PATCH", body: JSON.stringify({ status: "resolved" }) });
    expect(closed.status).toBe(200);
    // Assert: su caso ya no lleva esa queja.
    const after = await queue(OWNER, "all");
    expect(after.items.find((item) => item.clientId === target.clientId)?.complaint?.responseId).not.toBe(responseId);
  });

  test("Seguimiento y los momentos no se mezclan: cada uno pide su parte de la cola y de los resultados", async () => {
    const recovery = await queue(OWNER);
    const moments = await queue(OWNER, "moments");
    const all = await queue(OWNER, "all");
    expect(recovery.items.some((item) => MOMENTS.includes(item.reason))).toBe(false);
    expect(moments.items.every((item) => MOMENTS.includes(item.reason))).toBe(true);
    expect(all.items.length).toBe(recovery.items.length + moments.items.length);
    expect((await results(OWNER)).some((item) => item.reason !== null && MOMENTS.includes(item.reason))).toBe(false);
    const momentCases = await results(OWNER, "moments");
    expect(momentCases.length).toBeGreaterThan(0);
    expect(momentCases.every((item) => item.reason !== null && MOMENTS.includes(item.reason))).toBe(true);
  });

  test("los momentos tienen su propio horario y firma: cambiar los del seguimiento no los toca", async () => {
    const { rules } = await queue(OWNER);
    expect(rules.moments).toEqual({ sender: rules.sender, quiet: rules.quiet });
    const saved = await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, sender: "shop", quiet: { offDays: [0, 6], fromHour: 10, toHour: 18 } }) });
    const next = ((await saved.json()) as { rules: typeof rules }).rules;
    expect(next.sender).toBe("shop");
    expect(next.moments).toEqual(rules.moments);
  });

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
    // Todos los motivos, en el orden de la cola: primero el ritmo, después los momentos. Un motivo que falte aquí
    // daría -1 y la prueba fallaría según qué traiga la demo ese día.
    const order = ["slipping", "late", "noSecond", "lost", "unreliable", "birthday", "anniversary", "visitMilestone", "firstThanks", "expiring"];
    const reasons = data.items.map((item) => order.indexOf(item.reason));
    expect(reasons).not.toContain(-1);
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

  test("escribir sale solo a los de mensaje; a los que hay que llamar los devuelve sin escribirles", async () => {
    // Arrange
    const before = await queue(OWNER);
    const calls = before.items.filter((item) => item.channel === "call");
    // Act
    const result = await (await approve(OWNER, before.items)).json();
    // Assert
    expect(result.sent).toBeGreaterThan(0);
    expect(result.heldOut).toBe(0);
    expect(result.skipped.map((item: { clientId: string }) => item.clientId)).toEqual(expect.arrayContaining(calls.map((item) => item.clientId)));
    const messaged = before.items.find((item) => db.booking.outbox?.some((message) => message.clientId === item.clientId && message.kind === "reactivation" && message.body === `Hola ${item.name}`));
    expect(messaged).toBeDefined();
    const after = await queue(OWNER);
    expect(after.leftOut).toContainEqual(expect.objectContaining({ clientId: messaged!.clientId, reason: "recent" }));
    expect(after.items.some((item) => item.clientId === calls[0].clientId)).toBe(true);
    // El que recibió el mensaje está en Resultados, esperando.
    expect((await results(OWNER)).find((item) => item.clientId === messaged!.clientId)).toMatchObject({ status: "waiting", channel: "message", heldOut: false });
  });

  test("el grupo para medir se aparta al entrar en la cola, no al escribir, y espera como los demás", async () => {
    // Act
    const data = await queue(OWNER);
    // Assert
    // Los de hoy: la historia de la demo trae apartados de meses atrás.
    const heldToday = () => db.customers.followUps!.contacts.filter((contact) => contact.outcome === "heldOut" && !contact.id.startsWith("fuc_demo_"));
    const held = heldToday();
    expect(held.length).toBeGreaterThan(0);
    expect(data.items.some((item) => held.some((contact) => contact.clientId === item.clientId))).toBe(false);
    expect(data.leftOut.filter((item) => item.reason === "heldOut")).toHaveLength(held.length);
    // Volver a mirar no aparta a nadie más.
    await queue(OWNER);
    expect(heldToday()).toHaveLength(held.length);
    const ids = new Set(held.map((contact) => contact.clientId));
    expect((await results(OWNER)).filter((item) => item.heldOut && ids.has(item.clientId) && item.status === "waiting")).toHaveLength(held.length);
  });

  test("anotar la llamada lo pasa a Resultados con su respuesta", async () => {
    // Arrange
    const task = (await queue(OWNER)).items.find((item) => item.task === "call")!;
    // Act
    const response = await call(RECEPTION, `/customers-v2/follow-ups/${task.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "noAnswer" }) });
    // Assert
    expect(response.status).toBe(200);
    const after = await queue(OWNER);
    expect(after.items.some((item) => item.clientId === task.clientId)).toBe(false);
    expect(after.leftOut).toContainEqual(expect.objectContaining({ clientId: task.clientId, reason: "recent" }));
    expect((await results(OWNER)).find((item) => item.clientId === task.clientId)).toMatchObject({ status: "waiting", channel: "call", response: "noAnswer" });
  });

  test("la historia de la demo trae casos cerrados de los dos canales, y las llamadas llegan a una sesión de antes", async () => {
    // Arrange
    const closedCalls = async () => (await results(OWNER)).filter((item) => item.channel === "call" && item.status !== "waiting");
    const fresh = await closedCalls();
    // Assert: hay llamadas que trajeron al cliente y otras que no, y siguen siendo menos que los mensajes.
    expect(new Set(fresh.map((item) => item.status))).toEqual(new Set(["returned", "notReturned"]));
    expect(fresh.length).toBeLessThan((await results(OWNER)).filter((item) => item.channel === "message" && item.status !== "waiting").length);
    // Act: una sesión guardada antes de que existieran.
    const { followUps } = db.customers;
    const before = followUps!.contacts.map((contact) => (contact.id.startsWith("fuc_demo_") && contact.channel === "call" ? { ...contact, channel: "whatsapp" as const, outcome: "sent" as const } : contact));
    db.customers = { ...db.customers, followUps: { ...followUps!, contacts: before, demoCalls: undefined } };
    // Assert
    expect(await closedCalls()).toHaveLength(fresh.length);
  });

  test("cada fila dice qué pide: escribir a los de mensaje y llamar a los demás", async () => {
    // Act
    const { items } = await queue(OWNER);
    // Assert
    expect(items.filter((item) => item.task === "write").every((item) => item.channel === "message")).toBe(true);
    expect(items.filter((item) => item.task !== "write").every((item) => item.channel === "call")).toBe(true);
  });

  test("quien no contestó el mensaje en 3 días vuelve a «Por hacer» para llamarlo; anotar la llamada lo saca", async () => {
    // Arrange: la demo trae seguimientos en curso de hace unos días.
    const back = (await queue(OWNER)).items.find((item) => item.task === "callBack")!;
    expect(back).toBeDefined();
    expect(Date.now() - new Date(back.contactedAt!).getTime()).toBeGreaterThanOrEqual(3 * 86_400_000);
    // Act
    await call(RECEPTION, `/customers-v2/follow-ups/${back.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "noAnswer" }) });
    // Assert
    const after = await queue(OWNER);
    expect(after.items.some((item) => item.clientId === back.clientId)).toBe(false);
    expect(after.leftOut).toContainEqual(expect.objectContaining({ clientId: back.clientId, reason: "recent" }));
  });

  test("quien contestó que quiere otra hora queda para agendarlo, con lo que dijo; la cita lo saca", async () => {
    // Arrange
    const later = (await queue(OWNER)).items.find((item) => item.task === "reschedule")!;
    expect(later).toMatchObject({ response: "later", channel: "call" });
    expect(later.note).toBeTruthy();
    // Act
    db.calendar.appointments.push({ id: "apt_later_1", clientId: later.clientId, start: new Date(Date.now() + 2 * 86_400_000).toISOString(), status: "scheduled", requestedBarberId: null, barberId: "team-04", walkIn: false, branchId: "ma" } as unknown as (typeof db.calendar.appointments)[number]);
    // Assert
    expect((await queue(OWNER)).items.some((item) => item.clientId === later.clientId)).toBe(false);
    expect((await results(OWNER)).find((item) => item.clientId === later.clientId)).toMatchObject({ status: "returned" });
  });

  test("a quien se le acaba de escribir no se le pide nada: espera en Resultados", async () => {
    // Arrange
    const before = await queue(OWNER);
    const writes = before.items.filter((item) => item.task === "write");
    // Act
    await approve(OWNER, writes);
    // Assert
    const after = await queue(OWNER);
    expect(after.items.some((item) => writes.some((write) => write.clientId === item.clientId))).toBe(false);
  });

  test("la respuesta al mensaje se anota en su caso; «no va» lo cierra y una cita lo da por vuelto", async () => {
    // Arrange
    const before = await queue(OWNER);
    await approve(OWNER, before.items);
    const [first, second] = (await results(OWNER)).filter((item) => item.channel === "message");
    // Act
    await call(RECEPTION, `/customers-v2/follow-ups/${first.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "declined", channel: "whatsapp" }) });
    const start = new Date(Date.now() + 2 * 86_400_000).toISOString();
    db.calendar.appointments.push({ id: "apt_back_1", clientId: second.clientId, start, status: "scheduled", requestedBarberId: null, barberId: "team-04", walkIn: false, branchId: "ma" } as unknown as (typeof db.calendar.appointments)[number]);
    // Assert
    const after = await results(OWNER);
    expect(after.find((item) => item.clientId === first.clientId)).toMatchObject({ status: "notReturned", response: "declined", channel: "message" });
    expect(after.find((item) => item.clientId === second.clientId)).toMatchObject({ status: "returned" });
  });

  test("la respuesta anotada guarda lo que dijo, recortado, y vacía no se guarda", async () => {
    // Arrange
    await approve(OWNER, (await queue(OWNER)).items);
    const [first, second] = (await results(OWNER)).filter((item) => item.channel === "message");
    // Act
    await call(RECEPTION, `/customers-v2/follow-ups/${first.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "later", channel: "whatsapp", note: "  Prefiere la tarde  " }) });
    await call(RECEPTION, `/customers-v2/follow-ups/${second.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "noAnswer", channel: "whatsapp", note: "   " }) });
    // Assert
    const withNote = await json<{ contacts: { outcome: string; note?: string }[] }>(OWNER, `/customers-v2/${first.clientId}/follow-up`);
    expect(withNote.contacts.find((contact) => contact.outcome === "later")?.note).toBe("Prefiere la tarde");
    const empty = await json<{ contacts: { outcome: string; note?: string }[] }>(OWNER, `/customers-v2/${second.clientId}/follow-up`);
    expect(empty.contacts.find((contact) => contact.outcome === "noAnswer")).not.toHaveProperty("note");
  });

  test("descartar lo saca de la cola con su porqué y reabrir lo devuelve", async () => {
    // Arrange
    const [first] = (await queue(OWNER)).items;
    // Act
    await call(RECEPTION, `/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", body: JSON.stringify({ discarded: true }) });
    // Assert
    expect((await queue(OWNER)).leftOut).toContainEqual(expect.objectContaining({ clientId: first.clientId, reason: "discarded" }));
    await call(OWNER, `/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", body: JSON.stringify({ discarded: false }) });
    expect((await queue(OWNER)).items.some((item) => item.clientId === first.clientId)).toBe(true);
  });

  test("pausar lo deja en «Por hacer» con su fecha (en su filtro) y reanudar lo devuelve", async () => {
    // Arrange
    const [first] = (await queue(OWNER)).items;
    const until = new Date(Date.now() + 10 * 86_400_000).toISOString();
    // Act
    await call(OWNER, `/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", body: JSON.stringify({ pausedUntil: until }) });
    // Assert
    expect((await queue(OWNER)).items.find((item) => item.clientId === first.clientId)?.pausedUntil).toBe(until);
    await call(OWNER, `/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", body: JSON.stringify({ pausedUntil: null }) });
    expect((await queue(OWNER)).items.find((item) => item.clientId === first.clientId)?.pausedUntil).toBeNull();
  });

  test("el barbero ve solo lo suyo, sin dinero, y no escribe", async () => {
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
    const before = await queue(OWNER, "all");
    const listed = new Set([...before.items, ...before.leftOut].map((item) => item.clientId));
    // Sin una queja sin resolver: con ella el cumpleaños también se llama en vez de escribirse.
    const report = await json<{ items: { clientId: string; recovery: { status: string } | null }[] }>(OWNER, "/customers-v2/satisfaction");
    const complained = new Set(report.items.filter((item) => item.recovery && item.recovery.status !== "resolved").map((item) => item.clientId));
    const client = db.calendar.clients.find((item) => item.visits >= 3 && !listed.has(item.id) && item.phone && !complained.has(item.id))!;
    const today = new Date();
    const birthDate = `1990-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    saveProfile(client.id, { ...profileOf(client), birthDate, marketingConsent: { accepted: true, at: today.toISOString(), source: "app" } });
    const setAutomatic = (enabled: boolean) => {
      db.settings.sections = { ...db.settings.sections, marketing: { ...((db.settings.sections as Record<string, unknown>).marketing as object), automations: { birthday: { enabled } } } } as typeof db.settings.sections;
    };
    // Act / Assert: con el automático encendido, sale de la cola con su porqué.
    setAutomatic(true);
    expect((await queue(OWNER, "moments")).leftOut).toContainEqual(expect.objectContaining({ clientId: client.id, reason: "automatic" }));
    // Act / Assert: apagado, entra en la cola como mensaje y aprobarlo lo pone en la cola de WhatsApp.
    setAutomatic(false);
    const item = (await queue(OWNER, "moments")).items.find((entry) => entry.clientId === client.id)!;
    expect(item).toMatchObject({ reason: "birthday", channel: "message" });
    const result = await (await approve(OWNER, [item])).json();
    if (result.sent === 1) expect(db.booking.outbox?.some((message) => message.clientId === client.id && message.kind === "birthday")).toBe(true);
  });
  describe("reglas por motivo", () => {
    const withPlay = async (reason: PlayReason, patch: Record<string, unknown>) => {
      const { rules } = await queue(OWNER);
      const saved = await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, plays: { ...rules.plays, [reason]: { ...rules.plays[reason], ...patch } } }) });
      expect(saved.status).toBe(200);
    };

    test("por defecto escalan: tarde un recordatorio, se está yendo un descuento, perdido un corte de regalo; nada sale solo", async () => {
      const { rules, autoToday } = await queue(OWNER);
      expect(rules.plays.late).toMatchObject({ action: "reminder", auto: false, askContext: true });
      expect(rules.plays.slipping).toMatchObject({ action: "discount", discountPct: 10 });
      expect(rules.plays.lost).toMatchObject({ action: "gift" });
      expect(autoToday).toBe(0);
    });

    test("un motivo automático sale solo: deja «Por hacer» y queda en su caso como automático, con lo que llevaba", async () => {
      // Arrange
      const before = await queue(OWNER);
      const ready = before.items.filter((item) => item.reason === "late" && item.channel === "message" && item.offer !== null && item.pausedUntil === null);
      expect(ready.length).toBeGreaterThan(0);
      // Act
      await withPlay("late", { auto: true });
      const after = await queue(OWNER);
      // Assert
      expect(after.autoToday).toBe(ready.length);
      for (const item of ready) expect(after.items.some((entry) => entry.clientId === item.clientId)).toBe(false);
      const history = await json<{ contacts: { auto?: boolean; action?: string; body?: string; by: string }[] }>(OWNER, `/customers-v2/${ready[0].clientId}/follow-up`);
      expect(history.contacts[0]).toMatchObject({ auto: true, action: "reminder", by: "Automático" });
      expect(history.contacts[0].body).toContain("no te queda bien");
      // Y no se le escribe dos veces al volver a pedir la cola.
      expect((await queue(OWNER)).autoToday).toBe(ready.length);
    });

    test("el servicio de regalo queda como una sesión de regalo en su billetera al salir el mensaje", async () => {
      // Arrange: los que van tarde regalan el arreglo de barba y salen solos
      const service = db.services.items.find((item) => item.kind === "service" && item.name.toLowerCase().includes("barba")) ?? db.services.items[0];
      await withPlay("late", { action: "gift", giftServiceId: service.id, auto: true });
      // Act
      await queue(OWNER);
      // Assert
      const sent = db.customers.followUps!.contacts.find((contact) => contact.auto && contact.reason === "late" && !contact.id.startsWith("fuc_demo_"))!;
      expect(sent).toMatchObject({ action: "gift", grant: { kind: "service", name: service.name, amount: service.price } });
      expect(sent.body).toContain(service.name.toLocaleLowerCase());
      expect(db.booking.ownedPackages?.[sent.clientId]).toContainEqual(expect.objectContaining({ serviceId: service.id, remaining: 1, total: 1, name: `Regalo: ${service.name}` }));
    });

    test("el saldo a favor se suma a su saldo al aprobar el mensaje", async () => {
      // Arrange
      await withPlay("late", { action: "credit", creditAmount: 20 });
      const item = (await queue(OWNER)).items.find((entry) => entry.reason === "late" && entry.channel === "message")!;
      const before = db.booking.credits[item.clientId] ?? 0;
      // Act
      await approve(OWNER, [item]);
      // Assert
      expect(db.booking.credits[item.clientId]).toBe(before + 20);
    });

    test("el descuento queda como un cupón suyo de un solo uso: vale para él, no para otro, y la caja lo ve", async () => {
      // Arrange
      await withPlay("late", { action: "discount", discountPct: 15 });
      const [item, other] = (await queue(OWNER)).items.filter((entry) => entry.reason === "late" && entry.channel === "message");
      // Act
      await approve(OWNER, [item]);
      // Assert
      const coupon = db.booking.personalCoupons?.find((entry) => entry.clientId === item.clientId);
      expect(coupon).toMatchObject({ pct: 15, source: "followUp" });
      const mine = await call(OWNER, "/coupons/check", { method: "POST", body: JSON.stringify({ code: coupon!.code, clientId: item.clientId, branchId: "ma", serviceIds: [] }) });
      expect(mine.status).toBe(200);
      const theirs = await call(OWNER, "/coupons/check", { method: "POST", body: JSON.stringify({ code: coupon!.code, clientId: other.clientId, branchId: "ma", serviceIds: [] }) });
      expect(theirs.status).toBe(422);
      const relationship = await json<{ coupons: { code: string; pct: number }[] }>(OWNER, `/customers/${item.clientId}/relationship`);
      expect(relationship.coupons).toContainEqual(expect.objectContaining({ code: coupon!.code, pct: 15 }));
    });

    test("los días de «Cuándo se manda» se eligen por motivo, de 0 a 60", async () => {
      await withPlay("slipping", { afterDays: 21 });
      expect((await queue(OWNER)).rules.plays.slipping).toMatchObject({ afterDays: 21 });
      await withPlay("slipping", { afterDays: 99 });
      expect((await queue(OWNER)).rules.plays.slipping).toMatchObject({ afterDays: 0 });
    });

    test("el descuento y el saldo se escriben a mano: cualquier porcentaje de 1 a 100 y cualquier monto", async () => {
      await withPlay("noSecond", { discountPct: 12 });
      await withPlay("lost", { action: "credit", creditAmount: 17.5 });
      const { rules } = await queue(OWNER);
      expect(rules.plays.noSecond).toMatchObject({ discountPct: 12 });
      expect(rules.plays.lost).toMatchObject({ creditAmount: 17.5 });
      await withPlay("noSecond", { discountPct: 150 });
      expect((await queue(OWNER)).rules.plays.noSecond).toMatchObject({ discountPct: 10 });
    });

    test("cumpleaños, aniversario y falla seguido guardan su configuración y lo que no vale vuelve al de siempre", async () => {
      // Arrange
      const { rules } = await queue(OWNER);
      const body = {
        ...rules,
        birthday: { daysBefore: 3, play: { ...(rules.birthday.play as object), action: "credit", creditAmount: 15, auto: true } },
        anniversary: { milestones: [12, 6, 999, 6], everyYear: false, play: { ...(rules.anniversary.play as object), action: "discount", discountPct: 20 } },
        unreliable: { misses: 3, days: 90 },
      };
      // Act
      const saved = await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify(body) });
      // Assert
      expect(saved.status).toBe(200);
      const after = (await queue(OWNER)).rules;
      expect(after.birthday).toMatchObject({ daysBefore: 3, play: { action: "credit", creditAmount: 15, auto: true } });
      expect(after.anniversary).toMatchObject({ milestones: [6, 12], everyYear: false, play: { action: "discount", discountPct: 20 } });
      expect(after.unreliable).toEqual({ misses: 3, days: 90 });
      await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...body, birthday: { daysBefore: 40 }, unreliable: { misses: 9, days: 7 } }) });
      const fallback = (await queue(OWNER)).rules;
      expect(fallback.birthday).toMatchObject({ daysBefore: 6 });
      expect(fallback.unreliable).toEqual({ misses: 2, days: 60 });
    });

    test("visita número N guarda sus hitos (solo los permitidos) y su regla", async () => {
      const { rules } = await queue(OWNER);
      await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, includeVisitMilestone: false, visitMilestone: { milestones: [25, 7, 10], everyTen: true, play: { ...(rules.visitMilestone.play as object), action: "product" } } }) });
      const after = await queue(OWNER);
      expect(after.rules).toMatchObject({ includeVisitMilestone: false, visitMilestone: { milestones: [10, 25], everyTen: true, play: { action: "product" } } });
      expect(after.items.some((item) => item.reason === "visitMilestone")).toBe(false);
    });

    test("el gracias de la primera visita guarda sus días (de 1 a 14) y su regla", async () => {
      const { rules } = await queue(OWNER);
      const put = (firstThanks: unknown) => call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, firstThanks }) });
      await put({ daysAfter: 5, play: { ...(rules.firstThanks.play as object), action: "credit", creditAmount: 8 } });
      expect((await queue(OWNER)).rules.firstThanks).toMatchObject({ daysAfter: 5, play: { action: "credit", creditAmount: 8 } });
      await put({ daysAfter: 30 });
      expect((await queue(OWNER)).rules.firstThanks).toMatchObject({ daysAfter: 3, play: { action: "discount" } });
    });

    test("algo suyo por vencer: un paquete que vence en 5 días lo mete a la cola con su aviso", async () => {
      // Arrange: un cliente al día, sin cita, con una sesión que le vence pronto
      const before = await queue(OWNER, "all");
      const busy = new Set([...before.items.map((item) => item.clientId), ...before.leftOut.map((item) => item.clientId)]);
      const client = db.calendar.clients.find((item) => item.id !== "cli_walkin" && item.phone && !busy.has(item.id))!;
      saveProfile(client.id, { ...profileOf(client), marketingConsent: { accepted: true, at: new Date().toISOString(), source: "app" } });
      const expiresAt = new Date(Date.now() + 5 * 86_400_000).toISOString();
      db.booking.ownedPackages = { ...(db.booking.ownedPackages ?? {}), [client.id]: [{ id: "own_test", packageId: "pkg_test", name: "Paquete 4 cortes", serviceId: db.services.items[0].id, remaining: 2, total: 4, expiresAt }] };
      // Act
      const after = await queue(OWNER, "moments");
      // Assert
      const item = after.items.find((entry) => entry.clientId === client.id) as (Item & { expiring?: { kind: string; name: string } }) | undefined;
      const left = after.leftOut.find((entry) => entry.clientId === client.id);
      expect(item?.reason ?? left?.reason).toBeDefined();
      if (item) expect(item).toMatchObject({ reason: "expiring", expiring: { kind: "package", name: "Paquete 4 cortes" } });
      else expect((left as unknown as { followReason: string }).followReason).toBe("expiring");
    });

    test("la escalera de «si no responde» se guarda: hasta dos escalones y cada uno válido", async () => {
      await withPlay("late", { nextOffers: [{ action: "discount", discountPct: 20 }, { action: "credit", creditAmount: 15 }, { action: "gift" }] });
      expect((await queue(OWNER)).rules.plays.late.nextOffers).toEqual([
        expect.objectContaining({ action: "discount", discountPct: 20 }),
        expect.objectContaining({ action: "credit", creditAmount: 15 }),
      ]);
      await withPlay("late", { nextOffers: [{ action: "nada", discountPct: 900 }] });
      expect((await queue(OWNER)).rules.plays.late.nextOffers).toEqual([expect.objectContaining({ action: "reminder", discountPct: 10 })]);
    });

    test("el mensaje de quien ya recibió uno sin volver lleva la oferta del 2.º escalón", async () => {
      // Arrange: si no responde, el 2.º mensaje de «Van tarde» deja 20 de saldo
      await withPlay("late", { action: "reminder", nextOffers: [{ action: "credit", creditAmount: 20 }] });
      const day = 86_400_000;
      const target = (await queue(OWNER)).items.find((entry) => entry.reason === "late" && entry.channel === "message" && entry.lastVisitAt !== null && Date.now() - new Date(entry.lastVisitAt).getTime() > 45 * day)!;
      // Un primer mensaje hace 35 días, después de su última visita, que no respondió
      const sentAt = new Date(Math.max(new Date(target.lastVisitAt!).getTime() + day, Date.now() - 35 * day)).toISOString();
      db.customers.followUps = { ...db.customers.followUps!, contacts: [{ id: "fuc_first", clientId: target.clientId, at: sentAt, channel: "whatsapp", outcome: "sent", by: "Dueño", reason: "late", batchId: "b_first", action: "reminder" }, ...db.customers.followUps!.contacts] };
      const item = (await queue(OWNER)).items.find((entry) => entry.clientId === target.clientId) as Item & { attempts: number };
      expect(item).toMatchObject({ channel: "message", attempts: 1 });
      const before = db.booking.credits[target.clientId] ?? 0;
      // Act
      await approve(OWNER, [item]);
      // Assert: salió con el escalón y el saldo quedó en su billetera
      const second = db.customers.followUps!.contacts.find((contact) => contact.clientId === target.clientId && contact.id !== "fuc_first" && contact.outcome === "sent");
      expect(second).toMatchObject({ action: "credit", grant: { kind: "credit", amount: 20 } });
      expect(db.booking.credits[target.clientId]).toBe(before + 20);
    });

    test("los días y horas de la barbería se guardan, y lo que deja la semana vacía vuelve a la de siempre", async () => {
      const { rules } = await queue(OWNER);
      const put = (quiet: unknown) => call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, quiet }) });
      await put({ offDays: [6, 0, 0, 9], fromHour: 10, toHour: 18 });
      expect((await queue(OWNER)).rules).toMatchObject({ quiet: { offDays: [0, 6], fromHour: 10, toHour: 18 } });
      await put({ offDays: [0, 1, 2, 3, 4, 5, 6], fromHour: 10, toHour: 18 });
      expect((await queue(OWNER)).rules).toMatchObject({ quiet: { offDays: [0], fromHour: 9, toHour: 19 } });
      await put({ offDays: [0], fromHour: 18, toHour: 10 });
      expect((await queue(OWNER)).rules).toMatchObject({ quiet: { offDays: [0], fromHour: 9, toHour: 19 } });
    });

    test("el texto propio del motivo es el que sale, con el nombre del cliente y lo que lleva al final", async () => {
      // Arrange: los que van tarde, con su texto y 15 % de descuento, salen solos
      await withPlay("late", { message: "Qué más, {nombre}. Te extrañamos en {barberia}.", action: "discount", discountPct: 15, auto: true, askContext: false });
      // Act
      await queue(OWNER);
      // Assert
      const sent = db.customers.followUps!.contacts.find((contact) => contact.auto && contact.reason === "late" && !contact.id.startsWith("fuc_demo_"))!;
      const client = db.calendar.clients.find((item) => item.id === sent.clientId)!;
      expect(sent.body).toMatch(new RegExp(`^Qué más, ${client.name.split(" ")[0]}\\. Te extrañamos en .+\\. Esta vez te guardo un 15 % de descuento\\.$`));
      // Un texto demasiado largo no se guarda: vuelve al de siempre
      await withPlay("late", { message: "x".repeat(700) });
      expect((await queue(OWNER)).rules.plays.late.message).toBeNull();
    });

    test("una acción o un regalo que no existen se guardan como los de siempre", async () => {
      await withPlay("lost", { action: "credit", creditAmount: 5000, giftProductId: "prod_no_existe" });
      const { rules } = await queue(OWNER);
      expect(rules.plays.lost).toMatchObject({ action: "credit", creditAmount: 10, giftProductId: null });
    });

    test("un motivo puede firmarlo la barbería aunque la regla general diga su barbero", async () => {
      // Arrange: los que van tarde, automáticos y firmados por la barbería
      await withPlay("late", { auto: true, sender: "shop" });
      // Act
      await queue(OWNER);
      // Assert
      const shop = (db.settings.sections.company as { name?: string } | undefined)?.name?.trim() || "la barbería";
      const sent = db.customers.followUps!.contacts.filter((contact) => contact.auto && contact.reason === "late" && !contact.id.startsWith("fuc_demo_"));
      expect(sent.length).toBeGreaterThan(0);
      for (const contact of sent) expect(contact.body).toContain(shop);
    });

    test("la escalada se guarda con las reglas y la lista la usa: con tope de 60, a los 60 días ya es perdido", async () => {
      // Arrange
      const { rules } = await queue(OWNER);
      expect(rules.escalation).toEqual({ slippingAfterLateDays: 14, lostAfterLateDays: 30, lostCapDays: 90 });
      // Act
      const saved = await call(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, escalation: { slippingAfterLateDays: 7, lostAfterLateDays: 45, lostCapDays: 60 } }) });
      const list = await json<{ items: { state: { lastVisitAt: string | null; condition: { kind: string } | null } }[] }>(OWNER, "/customers-v2");
      // Assert
      expect(saved.status).toBe(200);
      expect((await queue(OWNER)).rules.escalation).toEqual({ slippingAfterLateDays: 7, lostAfterLateDays: 45, lostCapDays: 60 });
      const old = list.items.filter((item) => item.state.lastVisitAt && Date.now() - new Date(item.state.lastVisitAt).getTime() >= 61 * 86_400_000);
      expect(old.length).toBeGreaterThan(0);
      for (const item of old) expect(item.state.condition?.kind).toBe("lost");
    });

    test("una escalada fuera de sus márgenes vuelve a la de siempre; dentro, se guarda tal cual", async () => {
      // Arrange
      const { rules } = await queue(OWNER);
      // Act
      const saved = await json<{ rules: { escalation: unknown } }>(OWNER, "/customers-v2/follow-ups/rules", { method: "PUT", body: JSON.stringify({ ...rules, escalation: { slippingAfterLateDays: 0, lostAfterLateDays: 30, lostCapDays: 77 } }) });
      // Assert
      expect(saved.rules.escalation).toEqual({ slippingAfterLateDays: 14, lostAfterLateDays: 30, lostCapDays: 77 });
    });

    test("a los días que dice la regla: antes de eso no entra a la cola", async () => {
      // Act
      await withPlay("lost", { afterDays: 7 });
      const after = await queue(OWNER);
      // Assert: ningún perdido de la cola entró a «perdido» hace menos de 7 días
      const now = Date.now();
      for (const item of after.items.filter((entry) => entry.reason === "lost" && entry.lastVisitAt)) {
        expect(now - reasonEnteredAt("lost", item.lastVisitAt as string, item.rhythmDays).getTime()).toBeGreaterThanOrEqual(7 * 86_400_000);
      }
    });

    test("«aún no» (el pelo, un viaje) pausa su caso un mes", async () => {
      // Arrange
      const [first] = (await queue(OWNER)).items.filter((item) => item.pausedUntil === null);
      // Act
      const response = await call(OWNER, `/customers-v2/follow-ups/${first.clientId}/contact`, { method: "POST", body: JSON.stringify({ outcome: "notYet", channel: "whatsapp" }) });
      // Assert
      expect(response.status).toBe(200);
      const paused = (await queue(OWNER)).items.find((item) => item.clientId === first.clientId);
      const days = (new Date(paused?.pausedUntil ?? 0).getTime() - Date.now()) / 86_400_000;
      expect(days).toBeGreaterThan(29);
      expect(days).toBeLessThanOrEqual(30);
    });
  });
});
