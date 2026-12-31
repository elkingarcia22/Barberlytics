import { describe, expect, test } from "vitest";
import { matchesPayment, paymentMovementsOf, paymentTotals } from "./customerPayments";
import type { CustomerAccount } from "./types";

const account = (patch: Partial<CustomerAccount>): CustomerAccount => ({
  id: "a", kind: "appointment", date: "2026-06-10T10:00:00", invoice: "00012345", client: null, barber: null, barberId: "b1", openedBy: null, chargedBy: null, status: "paid", appointmentStatus: "paid", source: "internal",
  lines: [{ kind: "service", name: "Diseño de barba", qty: 1, amount: 40 }], subtotal: 40, tax: 0, tip: 5, total: 40, collected: 40, refunded: 0, covered: 0, coveredReturned: false, balance: 0, cardFee: 0, cardDeposit: null, failedAttempts: 0, method: "card", paidAt: "2026-06-10T11:00:00", reference: "ref", appointmentId: "a", durationMin: 30, branchId: "ma", prepaidAt: null, ...patch,
});

describe("movimientos de los pagos de un cliente", () => {
  test("una devolución de hoy sobre una cuenta vieja sale hoy, arriba, y no en la fecha de la cuenta", () => {
    const old = account({ refunds: [{ amount: 15, to: "cash", reason: "Cobro duplicado", at: "2026-12-29T09:00:00", by: "Ana", reference: "DEV-00012345-1" }] });
    const recent = account({ id: "b", paidAt: "2026-12-01T10:00:00" });
    const rows = paymentMovementsOf([old, recent]);
    expect(rows.map(({ kind, date, method, amount }) => ({ kind, date, method, amount }))).toEqual([
      { kind: "refund", date: "2026-12-29T09:00:00", method: "cash", amount: 15 },
      { kind: "charge", date: "2026-12-01T10:00:00", method: "card", amount: 45 },
      { kind: "charge", date: "2026-06-10T11:00:00", method: "card", amount: 45 },
    ]);
    expect(paymentTotals(rows)).toEqual({ paid: 90, refunded: 15 });
  });

  test("lo adelantado de una cita sin cobrar cuenta el día en que se pagó; sin dinero, no hay movimiento", () => {
    const open = account({ status: "open", method: null, paidAt: null, invoice: null, prepaid: 12, prepaidAt: "2026-06-01T08:00:00" });
    expect(paymentMovementsOf([open])).toMatchObject([{ kind: "charge", method: "online", amount: 12, date: "2026-06-01T08:00:00" }]);
    expect(paymentMovementsOf([{ ...open, prepaid: 0 }])).toEqual([]);
  });

  test("si solo volvió lo suyo, el movimiento es de saldo a favor por lo que cubrió", () => {
    const covered = account({ covered: 20, coveredReturned: true, refunds: [{ amount: 0, to: "card", reason: "x", at: "2026-07-01T09:00:00", by: "Ana" }] });
    expect(paymentMovementsOf([covered])[0]).toMatchObject({ kind: "refund", method: "credit", amount: 20 });
  });

  test("se busca por factura, por devolución o por servicio, sin tildes", () => {
    const [refund] = paymentMovementsOf([account({ refunds: [{ amount: 1, to: "cash", reason: "x", at: "2026-12-29T09:00:00", by: "Ana", reference: "DEV-9" }] })]);
    for (const query of ["", "0001234", "dev-9", "diseno"]) expect(matchesPayment(refund, query)).toBe(true);
    expect(matchesPayment(refund, "fade")).toBe(false);
  });
});
