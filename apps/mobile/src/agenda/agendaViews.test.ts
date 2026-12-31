import { canEditBlock, FULL_CALENDAR_ACCESS } from "@/features/calendar/calendarAccess";
import type { ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment, Barber, CalendarCatalog, CalendarDay, TimeBlock } from "@/features/calendar/types";
import type { Absence } from "@/features/team/absenceTypes";
import { t } from "~/i18n";

import { buildGrid } from "./agendaGrid";
import { NO_PICKS, pickMatcher, pickOptions } from "./agendaPicks";
import { agendaActions } from "./agendaActions";
import { cardOf, PHONE_CARD } from "./agendaPrefs";
import { countText } from "./agendaText";
import { dayFigures } from "./DayPanelScreen";
import { listed } from "./ListAgenda";
import { blockDay, blockText, daysText } from "./timeOffText";
import { timeOffRows } from "./TimeOffScreen";
import { summarizeDay } from "./weekSummary";

const DATE = "2026-12-23";
const NOW = new Date(2026, 11, 23, 10, 0);
const WEEK = Array.from({ length: 7 }, () => [{ start: "09:00", end: "17:00" }]);
const barber = (id: string, over: Partial<Barber> = {}) => ({ id, name: `Barbero ${id}`, workingHours: WEEK, ...over }) as unknown as Barber;
const catalog = { barbers: [barber("a"), barber("b"), barber("c", { workingHours: WEEK.map(() => []) } as never)], clients: [], services: [{ id: "s1", name: "Corte", price: 100, durationMin: 60 }], products: [] } as unknown as CalendarCatalog;
const ctx: ModelContext = { t, intl: "es-CO", formatMoney: (value) => `$${value}`, catalog, now: NOW };
const appt = (id: string, time: string, over: Partial<Appointment> = {}) =>
  ({ id, clientId: "c1", barberId: "a", serviceIds: ["s1"], products: [], start: `${DATE}T${time}:00`, durationMin: 60, status: "scheduled", confirmation: "pending", history: [], payment: null, ...over }) as unknown as Appointment;
const day = (appointments: Appointment[]) => ({ date: DATE, appointments, blocks: [] }) as unknown as CalendarDay;
const date = new Date(2026, 11, 23);

test("la lista va en orden, por barbero, y las anuladas solo si se piden", () => {
  const items = [appt("2", "15:00"), appt("1", "11:00", { barberId: "b" }), appt("3", "12:00", { status: "cancelled" })];
  expect(listed(items, "all", null, NOW).map(({ id }) => id)).toEqual(["1", "2"]);
  expect(listed(items, "all", "a", NOW).map(({ id }) => id)).toEqual(["2"]);
  expect(listed(items, "closed", null, NOW).map(({ id }) => id)).toEqual(["3"]);
});

test("los filtros suman servicio, equipo y tipo de cliente, y las enlazadas se piden aparte", () => {
  const steamer = { id: "r", name: "Vaporizador", units: 1, serviceIds: ["s2"] };
  const full = { ...ctx, catalog: { ...catalog, clients: [{ id: "c1", name: "Mateo", type: "vip", notes: [] }], services: [...catalog.services, { id: "s2", name: "Afeitado", price: 50, durationMin: 60 }] } as unknown as CalendarCatalog };
  const appointments = [appt("1", "09:00"), appt("2", "10:00", { serviceIds: ["s2"], linkId: "l" }), appt("3", "10:30", { barberId: "b", serviceIds: ["s2"], linkId: "l", clientId: "otro" })];
  const input = { ctx: full, appointments, resources: [steamer] };
  const ids = (picks: Partial<typeof NO_PICKS>) => appointments.filter(pickMatcher({ ...NO_PICKS, ...picks }, input)).map(({ id }) => id);
  expect(ids({})).toEqual(["1", "2", "3"]);
  expect(ids({ serviceIds: ["s1"] })).toEqual(["1"]);
  expect(ids({ resourceIds: ["r"] })).toEqual(["2", "3"]);
  expect(ids({ resourceIds: ["r"], clientTypes: ["vip"] })).toEqual(["2"]);
  expect(ids({ linked: true })).toEqual(["2", "3"]);
  const options = pickOptions(input);
  expect(options.resources[0].detail).toMatch(/^2 citas · 1 choque/);
  expect(options.linkedCount).toBe(2);
  const grid = buildGrid(day(appointments), full, date, "all", { matches: pickMatcher({ ...NO_PICKS, linked: true }, input), highlightLinked: true });
  expect(grid.events.map(({ id, faded, group }) => [id, faded, group?.highlight])).toEqual([["1", true, undefined], ["2", false, true], ["3", false, true]]);
});

test("un bloqueo lo edita quien arregla la agenda, no el que espera aprobación ni el de una ausencia", () => {
  expect(canEditBlock(FULL_CALENDAR_ACCESS, { id: "blk_1" })).toBe(true);
  expect(canEditBlock({ ...FULL_CALENDAR_ACCESS, canForce: false }, { id: "blk_1" })).toBe(false);
  expect(canEditBlock(FULL_CALENDAR_ACCESS, { id: "blk_1", status: "pending" })).toBe(false);
  expect(canEditBlock(FULL_CALENDAR_ACCESS, { id: "blk_abs_9" })).toBe(false);
});

test("la semana reparte la carga entre quienes trabajan ese día", () => {
  const data = day([appt("1", "09:00"), appt("2", "10:00", { status: "cancelled" })]);
  expect(summarizeDay(date, data, ctx, null)).toEqual({ count: 1, matched: 1, load: 1 / 16, expected: 100 });
  // Con un filtro, el dinero es el de las que lo cumplen y la carga sigue siendo la del día.
  expect(summarizeDay(date, data, ctx, null, () => false)).toEqual({ count: 1, matched: 0, load: 1 / 16, expected: 0 });
  expect(summarizeDay(date, data, ctx, "a").load).toBe(1 / 8);
  expect(summarizeDay(date, data, ctx, "c")).toEqual({ count: 0, matched: 0, load: null, expected: 0 });
});

test("las cifras del día separan lo cobrado de lo que falta", () => {
  const items = [appt("1", "09:00", { status: "paid", payment: { total: 130 } as never }), appt("2", "11:00"), appt("3", "12:00", { status: "no_show" })];
  expect(dayFigures(items, ctx)).toMatchObject({ booked: 2, unpaid: 1, lost: 1, collected: 130 });
});

test("lo que falta por aprobar va primero, y una ausencia aprobada no sale dos veces", () => {
  const absence = (id: string, status: Absence["status"], startDate: string) => ({ id, status, startDate, endDate: startDate }) as unknown as Absence;
  const block = (id: string, over: Partial<TimeBlock> = {}) => ({ id, startDate: "2026-12-24", endDate: "2026-12-24", ...over }) as unknown as TimeBlock;
  const rows = timeOffRows([absence("ok", "approved", "2026-12-23"), absence("no", "rejected", "2026-12-26"), absence("vieja", "pending", "2026-12-01"), absence("falta", "pending", "2026-12-30")], [block("blk_abs_ok"), block("reunion"), block("pide", { status: "pending" })], DATE);
  expect(rows.map(({ id }) => id)).toEqual(["pide", "falta", "ok", "reunion"]);
});

test("las fechas y los conteos se escriben en singular y en plural", () => {
  expect(daysText(DATE, DATE, NOW)).toBe("Hoy, 23 dic");
  expect(daysText(DATE, "2026-12-25", NOW)).toBe("23 – 25 dic · 3 días");
  const lunch = { startDate: "2026-01-01", endDate: "2027-12-31", startTime: "13:00", endTime: "14:00" };
  expect(blockText({ ...lunch, repeat: "daily" }, NOW)).toBe("Diariamente · 13:00–14:00");
  expect(blockText({ ...lunch, startDate: DATE, endDate: DATE, repeat: "none" }, NOW)).toBe("Hoy, 23 dic · 13:00–14:00");
  expect([countText(1), countText(3)]).toEqual(["1 cita", "3 citas"]);
});

test("lo elegido en los ajustes va encima de la tarjeta del teléfono", () => {
  expect(cardOf({ card: {} })).toEqual(PHONE_CARD);
  expect(cardOf({ card: { price: true } })).toEqual({ ...PHONE_CARD, price: true });
});

test("solo crear es la acción principal; sin permiso no se ofrece bloquear, y sin conexión se dice por qué", () => {
  const can = { ...FULL_CALENDAR_ACCESS, canCreateBlock: false };
  const actions = agendaActions({ dateKey: DATE, can, isOffline: true, onRefresh: () => undefined });
  expect(actions.filter(({ primary }) => primary).map(({ id }) => id)).toEqual(["create"]);
  expect(actions.find(({ id }) => id === "create")?.blockedReason).toMatch(/Sin conexión/);
  expect(actions.some(({ id }) => id === "block")).toBe(false);
  // La vista se elige en los ajustes, no aquí.
  expect(actions.some(({ id }) => id.startsWith("view-"))).toBe(false);
});

describe("ver una ausencia o un bloqueo solo en la agenda", () => {
  const absence = { id: "9", memberId: "a", memberName: "Ana", kind: "vacation", startDate: DATE, endDate: "2026-12-24", status: "pending", note: "" } as unknown as Absence;
  const block = (id: string) => ({ id, barberId: "a", category: "lunch", startDate: DATE, endDate: DATE, startTime: "13:00", endTime: "14:00", repeat: "none" }) as unknown as TimeBlock;
  const data = { ...day([appt("1", "09:00")]), blocks: [block("blk_1"), block("blk_2"), block("blk_abs_9")] } as CalendarDay;
  const only = (over: Partial<Absence>, on = date) => buildGrid(data, ctx, on, "all", { matches: () => false, timeOff: { type: "absence", id: "9" }, absences: [{ ...absence, ...over }] }).events;

  test("la que espera aprobación ocupa la jornada como propuesta y las citas se apagan", () => {
    const events = only({}).filter(({ id }) => id !== "blk_abs_9");
    expect(events.map(({ id, faded, ghost }) => [id, Boolean(faded), Boolean(ghost)])).toEqual([["1", true, false], ["absence-9", false, true]]);
    expect([events[1].start.getHours(), events[1].end.getHours()]).toEqual([9, 17]);
  });

  test("la aprobada es su bloqueo, y fuera de sus días no hay propuesta", () => {
    expect(only({ status: "approved" }).map(({ id }) => id)).toEqual(["1", "blk_abs_9"]);
    expect(only({ endDate: DATE }, new Date(2026, 11, 24)).some(({ ghost }) => ghost)).toBe(false);
  });

  test("de los bloqueos solo queda el pedido; sin pedir ninguno, salen todos", () => {
    const shown = (timeOff: { type: "block"; id: string } | null) => buildGrid(data, ctx, date, "all", { timeOff }).events.filter(({ kind }) => kind === "block").map(({ id }) => id);
    expect(shown({ type: "block", id: "blk_2" })).toEqual(["blk_2"]);
    expect(shown(null)).toHaveLength(3);
  });

  test("un bloqueo que se repite se enseña en su próximo día; uno que ya pasó, en el suyo", () => {
    expect(blockDay({ startDate: "2026-12-02", endDate: "2027-12-02", repeat: "weekly" }, NOW)).toEqual(new Date(2026, 11, 23));
    expect(blockDay({ startDate: "2026-12-01", endDate: "2027-12-01", repeat: "weekly" }, NOW)).toEqual(new Date(2026, 11, 29));
    expect(blockDay({ startDate: "2026-12-01", endDate: "2026-12-01", repeat: "none" }, NOW)).toEqual(new Date(2026, 11, 1));
  });
});
