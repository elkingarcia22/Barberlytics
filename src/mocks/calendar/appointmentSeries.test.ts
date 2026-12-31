import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../db";
import { appointmentsOn } from "./handlers";

/** Una cita que se repite: hasta su fecha final, omitiendo lo que no cabe, igual en la revisión que al guardar. */

const headers = { authorization: "Bearer mock-acc_admin-test", "content-type": "application/json" };
const post = async (path: string, body: unknown) => {
  const response = await fetch(`http://localhost/api${path}`, { method: "POST", headers, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};

describe("citas que se repiten", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-25T08:00:00-04:00"));
    db.reset();
    db.sessions.set("mock-acc_admin-test", "acc_admin");
    // Cuatro viernes libres.
    for (const day of ["2026-09-25", "2026-10-02", "2026-10-09", "2026-10-16"]) appointmentsOn("ma", day);
    db.calendar.appointments = [];
    db.calendar.blocks = [];
  });
  afterEach(() => vi.useRealTimers());

  const input = () => ({ clientId: db.calendar.clients.find((client) => client.type !== "walkin")!.id, barberId: "team-04", serviceIds: [db.services.items[0].id], start: "2026-09-25T11:00", walkIn: false, repeat: "weekly", repeatUntil: "2026-10-16", branchId: "ma" });

  test("llega hasta la fecha final, incluida", async () => {
    const { body } = await post("/appointments/series/preview", input());
    expect(body.items.map((item: { date: string }) => item.date)).toEqual(["2026-09-25", "2026-10-02", "2026-10-09", "2026-10-16"]);
    expect(body).toMatchObject({ total: 4, creates: 4, noHours: false });
  });

  test("la fecha ocupada se omite y al guardar pasa lo mismo que se avisó", async () => {
    await post("/appointments", { ...input(), start: "2026-10-09T11:00", repeat: "none", repeatUntil: undefined });
    const { body } = await post("/appointments/series/preview", input());
    expect(body.items.find((item: { date: string }) => item.date === "2026-10-09").problem).toBe("busy");
    expect(body.creates).toBe(3);
    const saved = await post("/appointments", input());
    expect(saved.status).toBe(201);
    expect(db.calendar.appointments.filter((item) => item.seriesId === saved.body.seriesId).map((item) => item.start.slice(0, 10)).sort()).toEqual(["2026-09-25", "2026-10-02", "2026-10-16"]);
  });

  test("a una hora en que el barbero nunca trabaja, lo dice", async () => {
    expect((await post("/appointments/series/preview", { ...input(), start: "2026-09-26T03:00" })).body.noHours).toBe(true);
  });

  test("no acepta terminar antes de empezar ni pasarse de dos años", async () => {
    expect((await post("/appointments", { ...input(), repeatUntil: "2026-09-20" })).status).toBe(422);
    expect((await post("/appointments", { ...input(), repeatUntil: "2030-01-01" })).status).toBe(422);
  });
});
