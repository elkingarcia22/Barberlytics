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

  test("sin pedir nada a su favor, el cobro no lleva wallet", async () => {
    const appointment = scheduled();
    const paid = await call(`/appointments/${appointment.id}/checkout`, post({ method: "cash", tip: 0 }));
    expect((await paid.json()).payment.wallet).toBeUndefined();
  });
});
