import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import { FULL_CALENDAR_ACCESS } from "../calendarAccess";
import { historyChange, historyLabel, historyTitle, servicesOf, type ModelContext } from "../calendarModel";
import { alignPrices } from "../checkoutMath";
import type { Appointment, CalendarCatalog } from "../types";
import { AdjustPage } from "./AdjustPage";
import { adjustable, isValidDuration } from "./adjustRules";
import { UpcomingVisits } from "./ClientHistory";
import { Popover } from "@/components/ui/popover";
import { BlockClientPage } from "./BlockClientPage";
import { ClosedMoney } from "./ClosedMoney";
import { RefundPage } from "./RefundPage";
import { StatusConfirmContent } from "./StatusConfirm";
import type { AppointmentModel } from "./useAppointmentModel";

const CATALOG = {
  barbers: [],
  clients: [],
  products: [],
  services: [
    { id: "s1", name: "Corte", category: "Cortes", durationMin: 30, price: 35 },
    { id: "s2", name: "Barba", category: "Barba", durationMin: 20, price: 20 },
  ],
} as CalendarCatalog;
const ctx: ModelContext = { t: (key) => key, intl: "es-CO", formatMoney: (value) => `$${value}`, catalog: CATALOG };
const BASE = { id: "a1", branchId: "ma", clientId: "c1", barberId: "b1", serviceIds: ["s1", "s2"], products: [], start: "2026-09-25T10:30:00", durationMin: 50, status: "scheduled", createdAt: "2026-09-20T10:00:00.000Z", history: [], payment: null } as unknown as Appointment;
const line = (event: string, change?: { from: string; to: string }) => ({ id: "h", at: "2026-09-25T10:00:00.000Z", actor: "Ana", event, change });

describe("reglas del panel de la cita", () => {
  test("el precio acordado manda sobre el de lista y sigue a su servicio", () => {
    expect(servicesOf(CATALOG, { ...BASE, servicePrices: [null, 12] }).map((service) => service.price)).toEqual([35, 12]);
    expect(alignPrices(["s1", "s2"], [null, 12], ["s2"])).toEqual([12]);
    expect(alignPrices(["s1", "s2"], [null, 12], ["s1"])).toBeUndefined();
    expect(alignPrices(["s1"], undefined, ["s1"])).toBeUndefined();
  });

  test("qué se ajusta según el rol y el momento", () => {
    const commission = { ...FULL_CALENDAR_ACCESS, canEditPrices: false, locksAfterCheckIn: true };
    expect(adjustable(BASE, FULL_CALENDAR_ACCESS)).toEqual({ price: true, duration: true });
    expect(adjustable(BASE, commission)).toEqual({ price: false, duration: true });
    expect(adjustable({ ...BASE, status: "arrived" }, commission)).toEqual({ price: false, duration: false });
    expect(adjustable({ ...BASE, status: "cancelled" }, FULL_CALENDAR_ACCESS)).toEqual({ price: false, duration: false });
    expect([4, 5, 600, 601, null].map(isValidDuration)).toEqual([false, true, true, false, false]);
  });

  test("el historial dice lo que había y lo que quedó", () => {
    expect(historyChange(line("price:Corte", { from: "35", to: "30" }), ctx)).toBe("$35 → $30");
    expect(historyChange(line("notes", { from: "", to: "Bajo" }), ctx)).toBe("calendar.history.changed.empty → Bajo");
    expect(historyChange(line("moved:2026-09-25T10:30", { from: "2026-09-25T10:00", to: "2026-09-25T10:30" }), ctx)).toMatch(/10:00.*→.*10:30/);
    expect(historyTitle(line("barber:Ana", { from: "Luis", to: "Ana" }), ctx)).toBe("calendar.history.changed.barber");
    // Las líneas viejas no lo traen: se leen como antes, con la hora entera.
    expect(historyChange(line("barber:Ana"), ctx)).toBeNull();
    const values: unknown[] = [];
    historyLabel("moved:2026-09-25T10:30", { ...ctx, t: (key, params) => (values.push(params?.value), key) });
    expect(values[0]).toMatch(/10:30/);
  });
});

describe("páginas del panel de la cita", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set("mock-acc_admin-test", "acc_admin");
  });

  test("bloquear al cliente: sin motivo no deja, y al guardar vuelve a la cita", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    const client = db.calendar.clients.find((item) => item.id === "cli_001")!;
    renderWithProviders(<BlockClientPage model={{ known: client } as unknown as AppointmentModel} onDone={onDone} />, { token: "mock-acc_admin-test" });
    expect(screen.getByTestId("panel-block-save")).toBeDisabled();
    await user.type(screen.getByTestId("customer-block-reason"), "No llegó dos veces");
    await user.click(screen.getByTestId("panel-block-save"));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(db.customers.profiles[client.id]?.blockReason?.text).toBe("No llegó dos veces");
  });

  test("precio y duración: se guardan los dos con un solo botón", async () => {
    const user = userEvent.setup();
    const found = appointmentsOn("ma", "2026-09-25")[0];
    db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === found.id ? { ...item, status: "scheduled", payment: null, serviceIds: [item.serviceIds[0]], durationMin: 30 } : item));
    const appointment = { ...BASE, id: found.id, serviceIds: ["s1"], durationMin: 30 };
    const done = vi.fn();
    renderWithProviders(<AdjustPage model={{ appointment, services: servicesOf(CATALOG, appointment) } as unknown as AppointmentModel} ctx={ctx} canPrice canDuration onDone={done} />, { token: "mock-acc_admin-test" });
    const save = screen.getByTestId("panel-adjust-submit");
    expect(save).toBeDisabled();
    await user.clear(screen.getByTestId("panel-adjust-price"));
    await user.type(screen.getByTestId("panel-adjust-price"), "40");
    await user.clear(screen.getByTestId("panel-adjust-duration"));
    await user.type(screen.getByTestId("panel-adjust-duration"), "20");
    await user.tab();
    await user.click(save);
    await waitFor(() => expect(done).toHaveBeenCalled());
    expect(db.calendar.appointments.find((item) => item.id === found.id)).toMatchObject({ servicePrices: [40], durationMin: 20 });
  });

  test("la cita cerrada cuenta lo pagado y lo devuelto; sin pago, nada", () => {
    const online = { reservation: "BRB-7", method: "card", paid: 20, tip: 5, discount: 0 };
    const cancelled = { ...BASE, status: "cancelled" as const, online };
    const { unmount } = renderWithProviders(<ClosedMoney appointment={cancelled} ctx={ctx} />);
    expect(screen.getByTestId("panel-closed-money")).toHaveTextContent("$25");
    expect(screen.getByTestId("panel-closed-money")).toHaveTextContent("BRB-7");
    expect(screen.getByTestId("panel-closed-money")).toHaveTextContent("Sin devolución registrada.");
    unmount();
    const refunded = renderWithProviders(<ClosedMoney appointment={{ ...cancelled, refunds: [{ id: "r1", amount: 18, to: "credit", reason: "", at: "2026-09-24T10:00:00.000Z", by: "Ana" }] }} ctx={ctx} />);
    expect(screen.getByTestId("panel-closed-money")).toHaveTextContent("$18");
    expect(screen.queryByText("Sin devolución registrada.")).toBeNull();
    refunded.unmount();
    renderWithProviders(<ClosedMoney appointment={{ ...BASE, status: "cancelled" }} ctx={ctx} />);
    expect(screen.queryByTestId("panel-closed-money")).toBeNull();
  });

  test("al cancelar con un pago por adelantado se elige qué pasa con él; sin pago, se confirma como siempre", async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    const online = { reservation: "BRB-7", method: "card", paid: 20, tip: 5, discount: 0 };
    const modelOf = (appointment: typeof BASE) => ({ appointment, clientName: "Leo", run }) as unknown as AppointmentModel;
    const first = renderWithProviders(<Popover open><StatusConfirmContent model={modelOf({ ...BASE, status: "scheduled", online })} ctx={ctx} action="cancel" onClose={vi.fn()} /></Popover>);
    expect(screen.getByTestId("panel-prepaid-refund")).toHaveTextContent("Devolver y cancelar");
    await user.click(screen.getByTestId("panel-prepaid-keep"));
    expect(run).toHaveBeenCalledWith("cancel", "keep");
    first.unmount();
    renderWithProviders(<Popover open><StatusConfirmContent model={modelOf({ ...BASE, status: "scheduled" })} ctx={ctx} action="cancel" onClose={vi.fn()} /></Popover>);
    expect(screen.queryByTestId("panel-prepaid-choice")).toBeNull();
    expect(screen.getByTestId("panel-confirm-yes")).toBeInTheDocument();
  });

  test("devolver termina en su resultado, con la referencia y quién la hizo", async () => {
    const user = userEvent.setup();
    const found = appointmentsOn("ma", "2026-09-25").find((item) => item.clientId)!;
    const payment = { method: "cash" as const, tip: 5, tax: 0, total: 45, paidAt: "2026-09-25T15:00:00.000Z" };
    db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === found.id ? { ...item, status: "paid", serviceIds: ["svc_corte"], servicePrices: [40], products: [], online: null, refunds: [], payment } : item));
    const appointment = { ...BASE, id: found.id, status: "paid" as const, serviceIds: ["s1"], servicePrices: [40], products: [], refunds: [], payment };
    const done = vi.fn();
    renderWithProviders(<RefundPage model={{ appointment, services: servicesOf(CATALOG, appointment) } as unknown as AppointmentModel} ctx={ctx} onDone={done} />, { token: "mock-acc_admin-test" });
    await user.click(await screen.findByTestId("refund-reason"));
    await user.click(await screen.findByRole("option", { name: "Cobro duplicado" }));
    expect(screen.getByTestId("panel-refund-submit")).toBeDisabled();
    await user.type(screen.getByTestId("panel-refund-amount"), "10");
    await user.tab();
    await user.click(screen.getByTestId("panel-refund-submit"));
    const result = await screen.findByTestId("panel-refund-result");
    expect(result).toHaveTextContent("$10");
    expect(result).toHaveTextContent(/DEV-\d{8}-1/);
    expect(result).toHaveTextContent("Cobro duplicado");
    expect(result).toHaveTextContent("Carolina Vargas");
    expect(done).not.toHaveBeenCalled();
    await user.click(screen.getByTestId("panel-refund-close"));
    expect(done).toHaveBeenCalled();
  });

  test("las próximas citas van de la más cercana a la más lejana y marcan la abierta", () => {
    const visit = (id: string, start: string, status: "scheduled" | "completed") => ({ id, start, status, service: "Corte", barber: "Ana", barberId: "b1", source: "internal" as const, requestedBarber: false, total: 35 });
    renderWithProviders(<UpcomingVisits currentId="a1" intl="es-CO" appointments={[visit("z", "2026-10-20T10:00:00", "scheduled"), visit("a1", "2026-10-02T10:00:00", "scheduled"), visit("p", "2026-09-01T10:00:00", "completed")]} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Esta cita");
  });
});
