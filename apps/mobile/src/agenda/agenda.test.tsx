import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { ACTION_LABEL } from "@/features/calendar/appointmentLabels";
import type { CalendarAccess } from "@/features/calendar/calendarAccess";
import type { ModelContext } from "@/features/calendar/calendarModel";
import { BLOCK_CATEGORY_KEYS, CLIENT_TYPE_KEYS, PAYMENT_METHOD_KEYS, STATUS_KEYS, type Appointment, type Barber, type CalendarCatalog, type CalendarDay } from "@/features/calendar/types";
import { placeInDay } from "~/data/calendar";
import { t } from "~/i18n";
import { renderVaho } from "~/test/render";

import { buildGrid, focusTiles } from "./agendaGrid";
import { momentOf } from "./agendaText";
import { CheckoutSheet } from "./CheckoutSheet";
import type { AgendaDay } from "./useAgendaDay";
import { checkWhen } from "./WhenPicker";

const mockPay = jest.fn(async () => undefined);
const mockFee = { data: { enabled: true, name: "Recargo", rate: 10, type: "percent" }, isError: false };
jest.mock("~/data/calendar", () => ({
  ...jest.requireActual("~/data/calendar"),
  useCheckout: () => ({ mutateAsync: mockPay, isPending: false }),
  useCheckoutSettings: () => ({ tips: { data: { options: [{ id: "t", type: "percent", value: 20 }] } }, cardFee: mockFee }),
}));
jest.mock("~/session/SessionProvider", () => ({ useSession: () => ({ branch: { id: "ma", currency: "USD", country: "CO" }, access: {}, status: "authenticated", scopeKey: "x" }) }));

const DATE = "2026-12-23";
const NOW = new Date(2026, 11, 23, 10, 0);
const WEEK = Array.from({ length: 7 }, () => [{ start: "09:00", end: "17:00" }]);
const barber = (id: string, over: Partial<Barber> = {}) => ({ id, name: `Barbero ${id}`, workingHours: WEEK, ...over }) as unknown as Barber;
const catalog = {
  barbers: [barber("a"), barber("b")],
  clients: [{ id: "c1", name: "Mateo Ruiz", type: "frequent", visits: 4, notes: [], phone: "+57300", cancellations: 0, noShows: 0 }],
  services: [{ id: "s1", name: "Corte", price: 100, durationMin: 30, taxRate: 0 }],
  products: [],
} as unknown as CalendarCatalog;
const ctx: ModelContext = { t, intl: "es-CO", formatMoney: (value) => `$${value}`, catalog, now: NOW, access: { ownBarberId: null, canForce: true, canContact: true } as CalendarAccess };
const appt = (id: string, time: string, over: Partial<Appointment> = {}) =>
  ({ id, clientId: "c1", barberId: "a", serviceIds: ["s1"], products: [], start: `${DATE}T${time}:00`, durationMin: 30, status: "scheduled", confirmation: "pending", history: [], notes: null, requestedBarberId: null, walkIn: false, linkId: null, payment: null, online: null, ...over }) as unknown as Appointment;
const day = (appointments: Appointment[]) => ({ date: DATE, appointments, blocks: [] }) as unknown as CalendarDay;
const date = new Date(2026, 11, 23);

beforeEach(() => mockPay.mockClear());

test("los textos que salen de la web existen todos en la app", () => {
  const { edit: _edit, ...actions } = ACTION_LABEL;
  const keys = [...Object.values(actions), ...Object.values(STATUS_KEYS), ...Object.values(CLIENT_TYPE_KEYS), ...Object.values(BLOCK_CATEGORY_KEYS), ...Object.values(PAYMENT_METHOD_KEYS)];
  expect(keys.filter((key) => t(key) === key)).toEqual([]);
});

test("una cita anulada no ocupa sitio hasta que se piden las anuladas", () => {
  const data = day([appt("1", "11:00"), appt("2", "11:00", { status: "cancelled" })]);
  expect(buildGrid(data, ctx, date, "all").events.map(({ id }) => id)).toEqual(["1"]);
  const closed = buildGrid(data, ctx, date, "closed");
  expect(closed.events.map(({ id, faded }) => [id, faded])).toEqual([["1", true], ["2", false]]);
  expect(focusTiles(closed, "all").map(({ label, count }) => `${label} ${count}`)).toContain("Anuladas 1");
});

test("las horas salen del horario y se estiran hasta la cita de fuera", () => {
  const grid = buildGrid(day([appt("1", "19:15")]), ctx, date, "all");
  expect([grid.startHour, grid.endHour]).toEqual([9, 20]);
});

test("quien no trabaja ese día pero tiene una cita también sale", () => {
  const off = { ...ctx, catalog: { ...catalog, barbers: [barber("a"), barber("b", { workingHours: WEEK.map(() => []) } as never)] } };
  expect(buildGrid(day([]), off, date, "all").resources.map(({ id }) => id)).toEqual(["a"]);
  expect(buildGrid(day([appt("1", "11:00", { barberId: "b" })]), off, date, "all").resources.map(({ id }) => id)).toEqual(["a", "b"]);
});

test("una cita movida sale de su día y entra en el nuevo", () => {
  const moved = appt("1", "11:00", { start: "2026-12-24T11:00:00" });
  expect(placeInDay(day([appt("1", "11:00")]), moved).appointments).toEqual([]);
  expect(placeInDay({ ...day([]), date: "2026-12-24" }, moved).appointments).toEqual([moved]);
  const other = day([appt("2", "12:00")]);
  expect(placeInDay(other, moved)).toBe(other);
});

test("a quien no puede llamar no se le pide que llame", () => {
  const late = appt("1", "09:00");
  expect(momentOf(late, "late", ctx).lead).toMatch(/Llama o escribe/);
  expect(momentOf(late, "late", { ...ctx, access: { ...ctx.access!, canContact: false } }).lead).not.toMatch(/Llama/);
});

test("la hora se revisa contra lo que hay ese día, sin contar la cita que se mueve", () => {
  const agenda = { ctx, day: day([appt("1", "11:00")]), date, now: NOW } as unknown as AgendaDay;
  expect(checkWhen(agenda, { date: DATE, time: "14:00" }, "a", 30)).toEqual({ isFree: true, reason: null });
  expect(checkWhen(agenda, { date: DATE, time: "11:00" }, "a", 30)?.reason).toBeTruthy();
  expect(checkWhen(agenda, { date: DATE, time: "11:00" }, "a", 30, "1")).toEqual({ isFree: true, reason: null });
  expect(checkWhen({ ...agenda, day: undefined }, { date: DATE, time: "11:00" }, "a", 30)).toBeNull();
});

test("con tarjeta, el recargo va sobre la cuenta con la propina; en efectivo no hay", async () => {
  await renderVaho(<CheckoutSheet appointment={appt("1", "11:00", { status: "seated" })} ctx={ctx} />);
  await fireEvent.press(screen.getByText(/^20 %/));
  expect(screen.getByText("Cobrar $120")).toBeOnTheScreen();
  await fireEvent.press(screen.getByText("Tarjeta"));
  await fireEvent.press(screen.getByText("Cobrar $132"));
  await waitFor(() => expect(mockPay).toHaveBeenCalledWith({ id: "1", input: expect.objectContaining({ method: "card", tip: 20, surcharge: 12 }) }));
});

test("con menos efectivo del que cuesta no se cobra", async () => {
  await renderVaho(<CheckoutSheet appointment={appt("1", "11:00", { status: "seated" })} ctx={ctx} />);
  const received = screen.getByLabelText("Recibido en efectivo");
  await fireEvent.changeText(received, "50");
  await fireEvent(received, "blur");
  expect(screen.getByText("Faltan $50.", { includeHiddenElements: true })).toBeOnTheScreen();
  await fireEvent.press(screen.getByText("Cobrar $100"));
  await fireEvent(received, "submitEditing");
  expect(mockPay).not.toHaveBeenCalled();
});

test("«Listo» en el teclado no cobra, tampoco con el efectivo justo", async () => {
  await renderVaho(<CheckoutSheet appointment={appt("1", "11:00", { status: "seated" })} ctx={ctx} />);
  const received = screen.getByLabelText("Recibido en efectivo");
  await fireEvent.changeText(received, "100");
  await fireEvent(received, "submitEditing");
  expect(mockPay).not.toHaveBeenCalled();
});

test("cuando el cliente llegó, el barbero por comisión ya no mueve la cita", () => {
  const own = { ...ctx, access: { ...ctx.access!, locksAfterCheckIn: true } };
  const { events } = buildGrid(day([appt("1", "11:00"), appt("2", "12:00", { status: "arrived" })]), own, date, "all");
  expect(events.map(({ locked }) => Boolean(locked))).toEqual([false, true]);
});

test("por transferencia hay que decir por dónde", async () => {
  await renderVaho(<CheckoutSheet appointment={appt("1", "11:00", { status: "seated" })} ctx={ctx} />);
  await fireEvent.press(screen.getByText("Transferencia"));
  await fireEvent.press(screen.getByText("Cobrar $100"));
  expect(mockPay).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText("Nequi"));
  await fireEvent.press(screen.getByText("Cobrar $100"));
  await waitFor(() => expect(mockPay).toHaveBeenCalledWith({ id: "1", input: expect.objectContaining({ method: "transfer", transfer: { via: "nequi" }, tip: 0 }) }));
});
