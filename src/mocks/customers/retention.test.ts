import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";

const OWNER = "mock-acc_admin-retention";
const BARBER = "mock-acc_barber-retention";
const RECEPTION = "mock-acc_reception-retention";
const call = (token: string, path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${token}` } });

interface Report {
  cohort: { size: number; returned: number; avgTicket: number; lostValue: number; buckets: Record<string, string[]> };
  journey: { visits: number; clients: number }[];
  book: Record<string, string[]>;
  barbers: { id: string; earned: number; firstTimers: number; keptFirstTimers: number }[];
  people: Record<string, { name: string }>;
}

describe("Clientes 2: retención y resultados", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
    db.sessions.set(RECEPTION, "acc_reception");
  });

  test("la cohorte suma entera entre a quién volvieron y los que no", async () => {
    // Act
    const report: Report = await (await call(OWNER, "/customers-v2/retention")).json();
    // Assert
    const { cohort } = report;
    expect(cohort.size).toBeGreaterThan(0);
    const total = Object.values(cohort.buckets).reduce((sum, ids) => sum + ids.length, 0);
    expect(total).toBe(cohort.size);
    expect(cohort.returned).toBe(cohort.size - cohort.buckets.none.length);
    expect(cohort.lostValue).toBe(cohort.buckets.none.length * cohort.avgTicket);
    for (const ids of Object.values(cohort.buckets)) for (const id of ids) expect(report.people[id]).toBeDefined();
  });

  test("el camino visita a visita solo baja, y la clientela suma entera por condición", async () => {
    const report: Report = await (await call(OWNER, "/customers-v2/retention")).json();
    const counts = report.journey.map((step) => step.clients);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    const everyone = Object.values(report.book).reduce((sum, ids) => sum + ids.length, 0);
    expect(everyone).toBe(Object.keys(report.people).length);
    expect(report.barbers.every((barber) => barber.keptFirstTimers <= barber.firstTimers)).toBe(true);
  });

  test("solo la ven el dueño y el administrador", async () => {
    expect((await call(BARBER, "/customers-v2/retention")).status).toBe(403);
    expect((await call(RECEPTION, "/customers-v2/retention")).status).toBe(403);
  });

  test("los resultados cuentan quién volvió tras el mensaje, y los apartados aparte", async () => {
    // Arrange: mensajes enviados y una cita reservada después por uno de los que lo recibió.
    const queue = await (await call(OWNER, "/customers-v2/follow-ups")).json();
    await call(OWNER, "/customers-v2/follow-ups/batch", { method: "POST", body: JSON.stringify({ items: queue.items.map((item: { clientId: string }) => ({ clientId: item.clientId, body: "Hola" })) }) });
    const sent = db.customers.followUps!.contacts.find((contact) => contact.outcome === "sent")!;
    const start = new Date(Date.now() + 2 * 86_400_000).toISOString();
    db.calendar.appointments.push({ id: "apt_result_1", clientId: sent.clientId, start, status: "scheduled", requestedBarberId: null, barberId: "team-04", walkIn: false, branchId: "ma" } as unknown as (typeof db.calendar.appointments)[number]);
    // Act
    const results = await (await call(OWNER, "/customers-v2/follow-ups/results")).json();
    // Assert
    const cases = results.cases as { clientId: string; heldOut: boolean; status: string; channel: string | null }[];
    expect(cases.find((item) => item.clientId === sent.clientId)).toMatchObject({ status: "returned", channel: "message", heldOut: false });
    expect(cases.filter((item) => item.heldOut)).toHaveLength(db.customers.followUps!.contacts.filter((contact) => contact.outcome === "heldOut").length);
  });

  test("recepción ve los resultados sin dinero ni apartados; el barbero, solo los suyos", async () => {
    // Arrange
    const queue = await (await call(OWNER, "/customers-v2/follow-ups")).json();
    await call(OWNER, "/customers-v2/follow-ups/batch", { method: "POST", body: JSON.stringify({ items: queue.items.map((item: { clientId: string }) => ({ clientId: item.clientId, body: "Hola" })) }) });
    // Act
    const everyone = (await (await call(OWNER, "/customers-v2/follow-ups/results")).json()).cases as { heldOut: boolean; revenue: number | null }[];
    const desk = (await (await call(RECEPTION, "/customers-v2/follow-ups/results")).json()).cases as { heldOut: boolean; revenue: number | null }[];
    const mine = (await (await call(BARBER, "/customers-v2/follow-ups/results")).json()).cases as { heldOut: boolean; revenue: number | null }[];
    // Assert
    expect(desk.length).toBe(everyone.filter((item) => !item.heldOut).length);
    expect(desk.every((item) => item.revenue === null && !item.heldOut)).toBe(true);
    expect(mine.length).toBeLessThan(desk.length);
    expect(mine.every((item) => item.revenue === null)).toBe(true);
  });
});
