import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../db";
import { appointmentAccount } from "./account";
import { appointmentsOn } from "./handlers";
import type { MockAppointment, MockHistoryEntry } from "./seed";

/** El precio y la duración que se acuerdan en la cita, y el antes y el después en su historial. */

const OWNER = "mock-acc_admin-adjust";
const BARBER = "mock-acc_barber-adjust";
const send = async (method: string, path: string, body: unknown, token = OWNER) => {
  const response = await fetch(`http://localhost/api${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};
const patch = (id: string, body: unknown, token?: string) => send("PATCH", `/appointments/${id}`, body, token);
const last = (body: { history: MockHistoryEntry[] }) => body.history[body.history.length - 1];
const set = (id: string, changes: Partial<MockAppointment>) => {
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === id ? { ...item, ...changes } : item));
};

describe("precio y duración de una cita", () => {
  let id = "";
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-25T10:20:00-04:00"));
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
    const own = appointmentsOn("ma", "2026-09-25").find((item) => item.barberId === "team-04" && item.status !== "paid")!;
    id = own.id;
    set(id, { status: "scheduled", serviceIds: ["svc_corte"], servicePrices: undefined, products: [], online: null, payment: null, checkoutDiscount: undefined });
  });
  afterEach(() => vi.useRealTimers());

  test("el precio acordado queda en la cita, en su cuenta y en el historial con el antes y el después", async () => {
    const before = appointmentAccount(db.calendar.appointments.find((item) => item.id === id)!).subtotal;
    const { status, body } = await patch(id, { servicePrices: [before + 5] });
    expect(status).toBe(200);
    expect(body.servicePrices).toEqual([before + 5]);
    expect(appointmentAccount(body).subtotal).toBe(before + 5);
    expect(last(body)).toMatchObject({ change: { from: String(before), to: String(before + 5) } });
    expect(last(body).event).toMatch(/^price:/);
    expect((await patch(id, { servicePrices: [null] })).body.servicePrices).toBeUndefined();
  });

  test("rechaza un precio negativo, uno de menos y el de una cita cerrada", async () => {
    expect((await patch(id, { servicePrices: [-1] })).status).toBe(422);
    expect((await patch(id, { servicePrices: [] })).status).toBe(422);
    set(id, { status: "cancelled" });
    expect((await patch(id, { servicePrices: [10] })).status).toBe(422);
  });

  test("el barbero de comisión no cambia el precio, pero cobra al que ya se acordó", async () => {
    expect((await patch(id, { servicePrices: [10] }, BARBER)).status).toBe(403);
    await patch(id, { servicePrices: [10] });
    set(id, { status: "seated" });
    const pay = (servicePrices?: (number | null)[]) => send("POST", `/appointments/${id}/checkout`, { serviceIds: ["svc_corte"], products: [], tip: 0, method: "cash", ...(servicePrices ? { servicePrices } : {}) }, BARBER);
    expect((await pay([5])).status).toBe(403);
    expect((await pay([null])).status).toBe(403);
    const paid = await pay([10]);
    expect(paid.status).toBe(200);
    expect(paid.body.servicePrices).toEqual([10]);
  });

  test("la caja sin precios cobra lo acordado, y con «el de lista» lo quita", async () => {
    const list = appointmentAccount(db.calendar.appointments.find((item) => item.id === id)!).total;
    await patch(id, { servicePrices: [10] });
    set(id, { status: "seated" });
    const paid = await send("POST", `/appointments/${id}/checkout`, { serviceIds: ["svc_corte"], products: [], tip: 0, method: "cash", servicePrices: [null] });
    expect(paid.body.payment.total).toBe(list);
  });

  test("al sumar un servicio, el precio acordado sigue al suyo y queda una sola línea", async () => {
    await patch(id, { servicePrices: [10] });
    const { body } = await patch(id, { serviceIds: ["svc_barba", "svc_corte"], force: true });
    expect(body.servicePrices).toEqual([null, 10]);
    expect(last(body).event).toMatch(/^services:/);
    expect(last(body).change?.to).toContain(" + ");
  });

  test("la duración va de 5 a 600 minutos y deja de cuánto a cuánto cambió", async () => {
    const before = db.calendar.appointments.find((item) => item.id === id)!.durationMin;
    expect((await patch(id, { durationMin: 4, force: true })).status).toBe(422);
    expect((await patch(id, { durationMin: 601, force: true })).status).toBe(422);
    const { body } = await patch(id, { durationMin: 5, force: true });
    expect(last(body)).toMatchObject({ event: "duration:5", change: { from: String(before), to: "5" } });
  });

  test("mover la cita al mismo sitio no deja línea; cambiar la nota sí", async () => {
    const { start, history } = db.calendar.appointments.find((item) => item.id === id)!;
    expect((await patch(id, { start, force: true })).body.history).toHaveLength(history.length);
    expect(last((await patch(id, { notes: "Bajo a los lados" })).body)).toMatchObject({ event: "notes", change: { to: "Bajo a los lados" } });
  });
});

describe("lo pagado por adelantado al cancelar", () => {
  let id = "";
  const online = { reservation: "BRB-9", method: "card", paid: 10, tip: 2, discount: 0 };
  const now = () => db.calendar.appointments.find((item) => item.id === id)!;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-25T10:20:00-04:00"));
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
    id = appointmentsOn("ma", "2026-09-25").find((item) => item.barberId === "team-04" && item.status !== "paid")!.id;
    set(id, { status: "scheduled", payment: null, refunds: undefined, prepaidKept: null, online });
  });
  afterEach(() => vi.useRealTimers());

  test("devolver deja la devolución en la cita y no se repite", async () => {
    const { status, body } = await patch(id, { status: "cancelled", prepaid: "refund" });
    expect(status).toBe(200);
    expect(body.refunds).toMatchObject([{ amount: 12, to: "card" }]);
    expect(last(body).event).toBe("refund:12");
    expect((await patch(id, { prepaid: "refund" })).status).toBe(409);
    expect(now().refunds).toHaveLength(1);
  });

  test("no devolver queda anotado con quién lo decidió", async () => {
    const { body } = await patch(id, { status: "cancelled", prepaid: "keep" });
    expect(body.prepaidKept).toMatchObject({ amount: 12, by: expect.any(String) });
    expect(body.refunds ?? []).toHaveLength(0);
    expect(last(body).event).toBe("prepaid-kept:12");
  });

  test("lo pagado con saldo vuelve al saldo", async () => {
    set(id, { online: { ...online, method: "credit" } });
    const before = db.booking.credits[now().clientId] ?? 0;
    await patch(id, { status: "cancelled", prepaid: "refund" });
    expect(db.booking.credits[now().clientId]).toBe(before + 12);
  });

  test("el barbero cancela pero no decide el dinero; la caja lo decide después", async () => {
    expect((await patch(id, { status: "cancelled", prepaid: "refund" }, BARBER)).status).toBe(403);
    expect((await patch(id, { status: "cancelled" }, BARBER)).status).toBe(200);
    expect(now().refunds ?? []).toHaveLength(0);
    expect((await patch(id, { prepaid: "keep" })).status).toBe(200);
  });

  test("solo se decide en una cita cancelada", async () => {
    expect((await patch(id, { prepaid: "refund" })).status).toBe(422);
  });

  test("si la cita vuelve a la agenda, lo devuelto se cobra otra vez", async () => {
    await patch(id, { status: "cancelled", prepaid: "refund" });
    const { status, body } = await patch(id, { status: "scheduled", force: true });
    expect(status).toBe(200);
    expect(appointmentAccount(body)).toMatchObject({ prepaid: 0, refunded: 0 });
  });
});
