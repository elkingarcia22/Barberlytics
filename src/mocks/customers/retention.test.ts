import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import type { RetentionReport } from "@/features/customers2/retentionTypes";

const OWNER = "mock-acc_admin-retention";
const BARBER = "mock-acc_barber-retention";
const RECEPTION = "mock-acc_reception-retention";
const call = (token: string, path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${token}` } });

type Report = RetentionReport;

describe("Clientes 2: retención y resultados", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
    db.sessions.set(RECEPTION, "acc_reception");
  });

  test("la cohorte madura suma entera entre a quién volvieron y todos están en el informe", async () => {
    // Act
    const report: Report = await (await call(OWNER, "/customers-v2/retention")).json();
    // Assert
    const ids = Object.values(report.mature.buckets).flat();
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(report.people[id]).toBeDefined();
  });

  test("la clientela suma entera por condición y el camino solo baja", async () => {
    const report: Report = await (await call(OWNER, "/customers-v2/retention")).json();
    const everyone = Object.values(report.book.conditions).reduce((sum, ids) => sum + ids.length, 0);
    expect(everyone).toBe(Object.keys(report.people).length);
    const reached = report.funnel.map((step) => step.reached);
    expect(reached).toEqual([...reached].sort((a, b) => b - a));
    for (const step of report.funnel) for (const id of step.stuck) expect(report.people[id].stage).toBe(step.stage);
    expect(report.barbers.every((barber) => barber.keptFirstTimers <= barber.firstTimers && barber.atRisk.every((id) => barber.earned.includes(id)))).toBe(true);
  });

  test("cada cohorte mensual parte a los suyos entre volvieron y no, sin contar a quien aún no tuvo los días", async () => {
    const report: Report = await (await call(OWNER, "/customers-v2/retention?meses=12")).json();
    expect(report.cohorts).toHaveLength(12);
    expect(report.trend).toHaveLength(12);
    for (const cohort of report.cohorts) {
      for (const window of cohort.windows) {
        expect(window.returned.length + window.missed.length).toBe(window.eligible);
        expect(window.eligible).toBeLessThanOrEqual(cohort.ids.length);
      }
      expect(cohort.active.every((id) => cohort.ids.includes(id))).toBe(true);
    }
    const newcomers = report.cohorts.reduce((sum, cohort) => sum + cohort.ids.length, 0);
    expect(newcomers).toBeGreaterThan(0);
  });

  test("meses fuera de lo ofrecido cae a 6", async () => {
    const report: Report = await (await call(OWNER, "/customers-v2/retention?meses=99")).json();
    expect(report.months).toBe(6);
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
    // Seguimiento ve solo los apartados de recuperar: los de los momentos son de Fidelización.
    const isMoment = (reason: string | null) => reason !== null && ["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"].includes(reason);
    expect(cases.filter((item) => item.heldOut)).toHaveLength(db.customers.followUps!.contacts.filter((contact) => contact.outcome === "heldOut" && !isMoment(contact.reason)).length);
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
  }, 15_000);
});

describe("Clientes 2: periodo de Retención", () => {
  const OWNER = "mock-acc_admin-retention-range";
  const call = (path: string) => fetch(`http://localhost/api${path}`, { headers: { authorization: `Bearer ${OWNER}` } });

  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  test("acepta el último mes, dos, el trimestre, seis y doce meses", async () => {
    for (const months of [1, 2, 3, 6, 12]) {
      const report = await (await call(`/customers-v2/retention?meses=${months}`)).json();
      expect(report.months).toBe(months);
      expect(report.cohorts).toHaveLength(months);
      expect(report.trend).toHaveLength(months);
    }
  });

  test("con fechas específicas, un mes por cada mes del rango, y manda sobre los meses", async () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 10);
    const end = new Date(now.getFullYear(), now.getMonth() - 1, 20);
    const day = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const report = await (await call(`/customers-v2/retention?meses=12&desde=${day(start)}&hasta=${day(end)}`)).json();
    expect(report.months).toBe(2);
    expect(report.range).toMatchObject({ from: expect.any(String), to: expect.any(String) });
    // Al revés o incompleto no es un rango: vale el de meses
    expect((await (await call(`/customers-v2/retention?meses=3&desde=${day(end)}&hasta=${day(start)}`)).json()).months).toBe(3);
  });

  test("los filtros de Métricas recortan la clientela antes de contar y devuelven las opciones", async () => {
    // Arrange
    const all: Report = await (await call("/customers-v2/retention")).json();
    const barber = all.options.barbers[0];
    // Act
    const vip: Report = await (await call("/customers-v2/retention?etapa=vip")).json();
    const byBarber: Report = await (await call(`/customers-v2/retention?barbero=${barber.id}`)).json();
    const top: Report = await (await call("/customers-v2/retention?valor=high")).json();
    // Assert
    expect(all.options.barbers.length).toBeGreaterThan(0);
    expect(all.options.services.length).toBeGreaterThan(0);
    const vipIds = Object.keys(vip.people);
    expect(vipIds.length).toBeGreaterThan(0);
    expect(vipIds.length).toBeLessThan(Object.keys(all.people).length);
    for (const id of vipIds) expect(vip.people[id].stage).toBe("vip");
    for (const person of Object.values(byBarber.people)) expect(person.barberId).toBe(barber.id);
    const visited = Object.values(all.people).filter((person) => person.lastVisitAt !== null).length;
    expect(Object.keys(top.people).length).toBeLessThanOrEqual(Math.ceil(visited * 0.2));
    // Las opciones no dependen de lo filtrado: se puede cambiar de barbero sin quitar el filtro.
    expect(vip.options.barbers).toEqual(all.options.barbers);
  });
});
