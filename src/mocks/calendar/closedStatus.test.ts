import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../db";
import { appointmentsOn } from "./handlers";

/** Cancelar tarde, «perdida» y hasta dónde se agenda hacia atrás: las reglas del servidor simulado. */

const headers = { authorization: "Bearer mock-acc_admin-test", "content-type": "application/json" };
const send = async (method: string, path: string, body: unknown) => {
  const response = await fetch(`http://localhost/api${path}`, { method, headers, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};
const at = (id: string, start: string) => {
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === id ? { ...item, start, status: "scheduled" as const, cancellationType: null } : item));
};

describe("citas cerradas", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // Las 10:20 en Miami Beach.
    vi.setSystemTime(new Date("2026-09-25T10:20:00-04:00"));
    db.reset();
    db.sessions.set("mock-acc_admin-test", "acc_admin");
  });
  afterEach(() => vi.useRealTimers());

  test("cancelar con menos aviso del que pide la barbería queda como a última hora", async () => {
    const [soon, later] = appointmentsOn("ma", "2026-09-25").filter((item) => item.status === "scheduled");
    at(soon.id, "2026-09-25T12:00:00");
    at(later.id, "2026-09-25T18:00:00");
    expect((await send("PATCH", `/appointments/${soon.id}`, { status: "cancelled" })).body.cancellationType).toBe("last_minute");
    expect((await send("PATCH", `/appointments/${later.id}`, { status: "cancelled" })).body.cancellationType).toBeNull();
  });

  test("nadie marca una cita como perdida a mano", async () => {
    const [item] = appointmentsOn("ma", "2026-09-25").filter((entry) => entry.status === "scheduled");
    expect((await send("PATCH", `/appointments/${item.id}`, { status: "missed" })).status).toBe(422);
  });

  test("se agenda hasta dos horas atrás, no más", async () => {
    const [item] = appointmentsOn("ma", "2026-09-25").filter((entry) => entry.status === "scheduled");
    const input = { clientId: item.clientId, barberId: item.barberId, serviceIds: item.serviceIds, branchId: "ma", walkIn: false, repeat: "none", force: true };
    expect((await send("POST", "/appointments", { ...input, start: "2026-09-25T08:30:00" })).status).toBe(201);
    expect((await send("POST", "/appointments", { ...input, start: "2026-09-25T08:00:00" })).status).toBe(422);
  });
});
