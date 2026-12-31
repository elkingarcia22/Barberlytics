import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../db";
import { appointmentsOn } from "./handlers";

/** Varias personas de una vez: o quedan todas, enlazadas, o ninguna. */

const headers = { authorization: "Bearer mock-acc_admin-test", "content-type": "application/json" };
const post = async (body: unknown) => {
  const response = await fetch("http://localhost/api/appointments/group", { method: "POST", headers, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};

describe("citas en grupo", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-25T08:00:00-04:00"));
    db.reset();
    db.sessions.set("mock-acc_admin-test", "acc_admin");
    for (const day of ["2026-09-25", "2026-10-02"]) appointmentsOn("ma", day);
    db.calendar.appointments = [];
    db.calendar.blocks = [];
  });
  afterEach(() => vi.useRealTimers());

  const person = (index: number, start: string, more: object = {}) => ({ clientId: db.calendar.clients.filter((client) => client.type !== "walkin")[index].id, barberId: "team-04", serviceIds: [db.services.items[0].id], start, walkIn: false, repeat: "none", ...more });

  test("se guardan todas, con ids distintos y el mismo enlace", async () => {
    const { status, body } = await post({ branchId: "ma", appointments: [person(0, "2026-09-25T11:00"), person(1, "2026-09-25T15:00")] });
    expect(status).toBe(201);
    expect(new Set(body.items.map((item: { id: string }) => item.id)).size).toBe(2);
    expect(body.items[0].linkId).toBeTruthy();
    expect(body.items[1].linkId).toBe(body.items[0].linkId);
    expect(db.calendar.appointments.map((item) => item.linkId)).toEqual([body.items[0].linkId, body.items[0].linkId]);
  });

  test("si una se pisa con otra del mismo grupo, no se guarda ninguna y dice cuál", async () => {
    const { status, body } = await post({ branchId: "ma", appointments: [person(0, "2026-09-25T11:00"), person(1, "2026-09-25T11:00")] });
    expect(status).toBe(409);
    expect(body.details).toMatchObject({ index: 1, fields: { start: [expect.stringContaining("Se pisa")] } });
    expect(db.calendar.appointments).toEqual([]);
  });

  test("si una se repite, solo la primera va con el grupo", async () => {
    const { body } = await post({ branchId: "ma", appointments: [person(0, "2026-09-25T11:00", { repeat: "weekly", repeatUntil: "2026-10-02" }), person(1, "2026-09-25T15:00")] });
    expect(body.items).toHaveLength(2);
    expect(db.calendar.appointments).toHaveLength(3);
    expect(db.calendar.appointments.find((item) => item.start.startsWith("2026-10-02"))?.linkId).toBeUndefined();
  });

  test("uno solo no es un grupo", async () => {
    expect((await post({ branchId: "ma", appointments: [person(0, "2026-09-25T11:00")] })).status).toBe(422);
  });
});
