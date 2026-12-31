import { beforeEach, describe, expect, test } from "vitest";
import { renderWithProviders, screen, within } from "@/test/render";
import { db } from "@/mocks/db";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import type { MockAppointment } from "@/mocks/calendar/seed";
import { counterCharges, paymentsOf, paymentsOfSale, stepsOf } from "@/mocks/transactions/payments";
import { fromAppointment } from "@/mocks/transactions/handlers";
import { AccountDrawer } from "./AccountDrawer";
import { accountSchema } from "./types";

const PAST_DAY = "2026-09-22";
const PAID_AT = "2026-09-22T15:00:00.000Z";
const money = (value: number): string => `$${value.toFixed(2)}`;

/** Una cita cobrada de verdad, con el pago que pide cada caso. */
function paid(payment: Partial<NonNullable<MockAppointment["payment"]>> = {}, patch: Partial<MockAppointment> = {}): MockAppointment {
  const seeded = appointmentsOn("ma", PAST_DAY).find((item) => item.status === "paid" && item.payment && !item.walkIn && item.products.length > 0)!;
  return { ...seeded, online: null, refunds: [], failedPayments: [{ at: "2026-09-22T14:58:00.000Z", amount: 45.13, by: "Ana" }], payment: { ...seeded.payment!, method: "card", split: undefined, parts: undefined, paidAt: PAID_AT, ...payment }, ...patch };
}

beforeEach(() => db.reset());

describe("los pagos de una cuenta", () => {
  test("el rechazado va antes del aprobado, cada uno con su referencia", () => {
    const payments = paymentsOf(paid());
    expect(payments.map((item) => item.status)).toEqual(["declined", "approved"]);
    expect(payments[0]).toMatchObject({ amount: 45.13, by: "Ana" });
    expect(new Set(payments.map((item) => item.reference)).size).toBe(2);
  });

  test("un pago en partes sale una por una y el efectivo no trae referencia", () => {
    const item = paid({ method: "mixed", parts: [{ method: "cash", amount: 20 }, { method: "card", amount: 30 }] }, { failedPayments: undefined });
    expect(counterCharges(item)).toHaveLength(2);
    expect(paymentsOf(item).map(({ method, amount, reference }) => [method, amount, reference !== null])).toEqual([["cash", 20, false], ["card", 30, true]]);
  });

  test("una transferencia lleva por dónde y la referencia del cliente", () => {
    const [transfer] = paymentsOf(paid({ method: "transfer", transfer: { via: "nequi", reference: "M-991" } }, { failedPayments: undefined }));
    expect(transfer).toMatchObject({ method: "transfer", via: "nequi", reference: "M-991" });
  });

  test("de la tarjeta de regalo solo se ven los últimos cuatro, y no se cobra dos veces", () => {
    const base = { failedPayments: undefined };
    const approved = (item: MockAppointment) => paymentsOf(item).filter((payment) => payment.status === "approved");
    const full = approved(paid({}, base))[0].amount;
    const payments = approved(paid({ gift: { code: "GIFT-ABCD-1234", amount: 5 } }, base));
    expect(payments.map((item) => [item.kind, item.method])).toEqual([["counter", "card"], ["own", "gift"]]);
    expect(payments[0].amount).toBeCloseTo(full - 5);
    expect(payments[1].note).toBe("•••• 1234");
  });

  test("una venta borrada queda anulada con su motivo", () => {
    const item = paid({}, { status: "seated", payment: null, failedPayments: undefined, voidedPayments: [{ id: "v1", at: PAID_AT, by: "Ana", reason: "Cobro duplicado", entries: [{ kind: "charge", method: "card", amount: 40, at: PAID_AT, by: "Ana" }, { kind: "tip", method: "card", amount: 5, at: PAID_AT, by: "Ana" }] }] });
    expect(paymentsOf(item)).toEqual([expect.objectContaining({ status: "voided", amount: 45, note: "Cobro duplicado" })]);
  });

  test("la venta de mostrador dice quién la registró", () => {
    expect(paymentsOfSale({ id: "s1", branchId: "ma", items: [], method: "cash", total: 12, paidAt: PAID_AT, by: "Ana" })).toEqual([expect.objectContaining({ method: "cash", amount: 12, by: "Ana", reference: null })]);
  });
});

describe("el recorrido de la cita", () => {
  const moved = { id: "m", at: "2026-09-20T10:00:00.000Z", actor: "Lucía Bernal", event: "moved:2026-09-22T10:00", change: { from: "2026-09-21T09:00", to: "2026-09-22T10:00" } };

  test("va de cuándo se agendó a cuándo cerró, con el cambio de hora en medio", () => {
    const item = paid();
    const steps = stepsOf({ ...item, history: [item.history[0], moved, ...item.history.slice(1)] });
    expect(steps.map((step) => step.kind)).toEqual(["booked", "moved", "arrived", "seated", "closed"]);
    expect(steps[1]).toMatchObject({ from: "2026-09-21T09:00", to: "2026-09-22T10:00", by: "Lucía Bernal" });
    expect(steps.every((step) => step.at !== null)).toBe(true);
  });

  test("un paso que se deshizo no se cuenta", () => {
    expect(stepsOf({ ...paid(), status: "arrived", payment: null }).map((step) => step.kind)).toEqual(["booked", "arrived"]);
  });

  test("sin cita previa empieza al llegar; la que no vino dice eso", () => {
    expect(stepsOf({ ...paid(), walkIn: true })[0].kind).toBe("arrived");
    expect(stepsOf({ ...paid(), status: "no_show", payment: null }).at(-1)).toEqual({ kind: "noShow", at: null, by: null });
  });
});

test("el panel muestra vendedor, pagos y recorrido", async () => {
  const account = accountSchema.parse(fromAppointment(paid()));
  renderWithProviders(<AccountDrawer account={account} onClose={() => undefined} formatMoney={money} />);
  const payments = await screen.findByTestId("account-payments");
  expect(within(payments).getByText("Rechazado")).toBeInTheDocument();
  expect(within(payments).getByText("Aprobado")).toBeInTheDocument();
  expect(within(payments).getAllByText(/^Ref\. TX-/)).toHaveLength(2);
  const journey = screen.getByTestId("account-journey");
  for (const step of ["Se agendó", "Llegó", "Pasó a la silla", "Cerró"]) expect(within(journey).getByText(step)).toBeInTheDocument();
  expect(screen.getByText(new RegExp(`Vendió ${account.barber}`))).toBeInTheDocument();
});
