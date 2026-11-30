import { beforeEach, describe, expect, test } from "vitest";
import { db } from "./db";
import { appointmentsOn } from "./calendar/handlers";
import { openDayFrom } from "./calendar/openDay";

const OWNER = "mock-acc_admin-wallet";
const call = (path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${OWNER}` } });
const post = (body: unknown) => ({ method: "POST", body: JSON.stringify(body) });
const scheduled = () => appointmentsOn("ma", openDayFrom(2)).filter((item) => item.status === "scheduled" && !item.walkIn)[0];
const ahead = () => new Date(Date.now() + 30 * 86_400_000).toISOString();

describe("cobrar con lo que el cliente tiene a su favor", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  function giveWallet(clientId: string, serviceId: string) {
    db.booking.credits = { ...db.booking.credits, [clientId]: 10 };
    db.booking.ownedPackages = { ...(db.booking.ownedPackages ?? {}), [clientId]: [{ id: "pk_test", packageId: "pk_test", name: "Paquete de prueba", serviceId, remaining: 2, total: 5, expiresAt: ahead() }] };
  }

  test("el saldo y una sesión del paquete se descuentan del cobro y quedan en el pago", async () => {
    const appointment = scheduled();
    giveWallet(appointment.clientId, appointment.serviceIds[0]);
    const paid = await call(`/appointments/${appointment.id}/checkout`, post({ method: "cash", tip: 0, wallet: { credit: 4, packageId: "pk_test", packageAmount: 1 } }));
    expect(paid.ok).toBe(true);
    const payment = (await paid.json()).payment;
    expect(payment.wallet).toEqual({ credit: 4, package: { id: "pk_test", name: "Paquete de prueba", amount: 1 } });
    expect(db.booking.credits[appointment.clientId]).toBe(6);
    expect(db.booking.ownedPackages?.[appointment.clientId]?.[0].remaining).toBe(1);
  });

  test("no se usa más saldo del que tiene ni un paquete de otro servicio, y no se toca nada", async () => {
    const appointment = scheduled();
    giveWallet(appointment.clientId, "srv_que_no_va");
    const tooMuch = await call(`/appointments/${appointment.id}/checkout`, post({ method: "cash", tip: 0, wallet: { credit: 50 } }));
    expect(tooMuch.status).toBe(422);
    const otherService = await call(`/appointments/${appointment.id}/checkout`, post({ method: "cash", tip: 0, wallet: { packageId: "pk_test", packageAmount: 1 } }));
    expect(otherService.status).toBe(422);
    expect(db.booking.credits[appointment.clientId]).toBe(10);
    expect(db.booking.ownedPackages?.[appointment.clientId]?.[0].remaining).toBe(2);
  });

  async function paidWithWallet() {
    const appointment = scheduled();
    giveWallet(appointment.clientId, appointment.serviceIds[0]);
    const paid = await call(`/appointments/${appointment.id}/checkout`, post({ method: "cash", tip: 0, wallet: { credit: 4, packageId: "pk_test", packageAmount: 1 } }));
    return { appointment, payment: (await paid.json()).payment as { total: number; tip: number } };
  }
  const remaining = (clientId: string) => db.booking.ownedPackages?.[clientId]?.[0].remaining;

  test("al devolver, lo suyo vuelve a lo suyo una sola vez y el dinero no incluye lo que pagó con saldo", async () => {
    const { appointment, payment } = await paidWithWallet();
    const refund = (body: unknown) => call(`/appointments/${appointment.id}/refund`, post({ reason: "No le gustó", to: "cash", ...(body as object) }));
    // En dinero no se devuelve lo que cubrió lo suyo (4 + 1).
    expect((await refund({ amount: payment.total })).status).toBe(422);
    const back = await refund({ amount: 2, returnWallet: true });
    expect(back.ok).toBe(true);
    expect(db.booking.credits[appointment.clientId]).toBe(10);
    expect(remaining(appointment.clientId)).toBe(2);
    expect((await back.json()).refunds.at(-1).wallet).toEqual({ credit: 4, package: { id: "pk_test", name: "Paquete de prueba", amount: 1 } });
    // Ya se devolvió: no otra vez.
    expect((await refund({ amount: 0, returnWallet: true })).status).toBe(422);
    expect(db.booking.credits[appointment.clientId]).toBe(10);
  });

  test("se puede devolver solo lo suyo, sin dinero", async () => {
    const { appointment } = await paidWithWallet();
    const back = await call(`/appointments/${appointment.id}/refund`, post({ amount: 0, reason: "Se cobró de más", to: "cash", returnWallet: true }));
    expect(back.ok).toBe(true);
    expect(db.booking.credits[appointment.clientId]).toBe(10);
    const day = appointment.start.slice(0, 10);
    const list = await (await call(`/transactions?branchId=ma&from=${day}&to=${day}`)).json();
    expect(list.items.find((item: { id: string }) => item.id === appointment.id)).toMatchObject({ status: "refunded", covered: 5, coveredReturned: true });
  });

  test("al borrar la venta, el saldo y la sesión vuelven", async () => {
    const { appointment } = await paidWithWallet();
    expect(db.booking.credits[appointment.clientId]).toBe(6);
    const voided = await call(`/appointments/${appointment.id}/void-payment`, post({ reason: "Se cobró por error" }));
    expect(voided.ok).toBe(true);
    expect(db.booking.credits[appointment.clientId]).toBe(10);
    expect(remaining(appointment.clientId)).toBe(2);
  });

  test("un cobro de la caja con saldo entra en la ficha del cliente con lo que usó", async () => {
    const { appointment } = await paidWithWallet();
    const detail = await (await call(`/customers-v2/${appointment.clientId}`)).json();
    const visit = detail.visits.find((item: { id: string }) => item.id === appointment.id);
    expect(visit.paidWith.map((part: { means: string }) => part.means)).toEqual(expect.arrayContaining(["credit", "package", "cash"]));
  });

  test("sin pedir nada a su favor, el cobro no lleva wallet", async () => {
    const appointment = scheduled();
    const paid = await call(`/appointments/${appointment.id}/checkout`, post({ method: "cash", tip: 0 }));
    expect((await paid.json()).payment.wallet).toBeUndefined();
  });
});
