import { format } from "date-fns";
import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { hoursWithBlocks, minutesOfDay, parseClock } from "@/components/scheduling/scheduleUtils";
import { applyDayHours, appointmentStart, blockToEvent, isActive, matchesFilters, toEvent, toResource, type AgendaFilters, type ModelContext } from "./calendarModel";
import { scopeDay } from "./calendarAccess";
import type { Appointment, Barber, CalendarDay, TimeBlock } from "./types";

/** La semana de un barbero por horas: una columna por día. La pintan igual la web y la app. */

const DEFAULT_START_HOUR = 6;
const DEFAULT_END_HOUR = 24;
const MIN_VISIBLE_HOURS = 8;
const NO_FILTERS: AgendaFilters = { stages: [], serviceIds: [] };

export interface WeekDay {
  /** «2026-12-22»: también es el id de su columna. */
  key: string;
  date: Date;
  data: CalendarDay;
  /** El barbero con el horario de ese día. */
  barber: Barber;
}

/** Una serie sale en varios días: cada columna necesita su propio id para no arrastrarlas todas a la vez. */
export const blockColumnId = (block: TimeBlock, column: string): string => `${block.id}@${column}`;

export function weekDaysOf(dates: readonly Date[], days: readonly CalendarDay[], barber: Barber, ownBarberId: string | null): WeekDay[] {
  return dates.map((date, index) => {
    const data = scopeDay(days[index], ownBarberId);
    // Las excepciones de horario de ese día (no las del día abierto en la agenda).
    const [resolved] = applyDayHours([barber], date, data.hours);
    return { key: format(date, "yyyy-MM-dd"), date, data, barber: resolved };
  });
}

/**
 * Las citas vivas del barbero. Cada una va en la columna del día en que empieza, no del día que la trajo: al moverla a
 * otro día el cambio optimista ya la pinta en su destino antes de que la semana se vuelva a pedir.
 */
export function weekAppointments(week: readonly WeekDay[], barberId: string): Appointment[] {
  const byId = new Map(week.flatMap(({ data }) => data.appointments.map((item) => [item.id, item] as const)));
  return [...byId.values()].filter((item) => item.barberId === barberId && isActive(item));
}

export interface WeekGridOptions {
  ctx: ModelContext;
  barberId: string;
  filters?: AgendaFilters;
  /** Bloqueos que no se pintan. */
  hideBlock?: (block: TimeBlock) => boolean;
  /** Citas que se apagan aunque pasen `filters`. */
  isFaded?: (appointment: Appointment) => boolean;
  /** En una columna angosta, sin el tipo de cliente: le quitaba el sitio al nombre. */
  narrow?: boolean;
}

export function weekEvents(week: readonly WeekDay[], appointments: readonly Appointment[], { ctx, barberId, filters = NO_FILTERS, hideBlock, isFaded, narrow = false }: WeekGridOptions): ScheduleEvent[] {
  return [
    ...appointments.map((appointment) => ({
      ...toEvent(appointment, ctx, { faded: !matchesFilters(appointment, filters, ctx.now, ctx.catalog) || isFaded?.(appointment) }),
      ...(narrow ? { badge: undefined } : {}),
      resourceId: format(appointmentStart(appointment), "yyyy-MM-dd"),
    })),
    ...week.flatMap(({ key, date, data }) =>
      data.blocks.filter((block) => block.barberId === barberId && !hideBlock?.(block)).map((block) => ({ ...blockToEvent(block, date, ctx), id: blockColumnId(block, key), resourceId: key })),
    ),
  ];
}

export function weekResources(week: readonly WeekDay[], { ctx, barberId }: Pick<WeekGridOptions, "ctx" | "barberId">, text: { name: (date: Date) => string; subtitle: (count: number) => string }): ScheduleResource[] {
  return week.map(({ key, date, data, barber }) => ({
    ...toResource(barber, date, data.appointments, ctx, data.blocks),
    id: key,
    name: text.name(date),
    avatarUrl: null,
    subtitle: text.subtitle(data.appointments.filter((item) => item.barberId === barberId && isActive(item)).length),
    alert: undefined,
    date,
  }));
}

/** De una hora antes de que empiece la primera jornada (o cita) de la semana a una hora después de la última. */
export function weekHours(resources: readonly ScheduleResource[], appointments: readonly Appointment[], events: readonly ScheduleEvent[]): { startHour: number; endHour: number } {
  const ranges = resources.flatMap((resource) => resource.workingHours ?? []);
  const starts = [...ranges.map((range) => parseClock(range.start)), ...appointments.map((item) => minutesOfDay(appointmentStart(item)))];
  const ends = [...ranges.map((range) => parseClock(range.end)), ...appointments.map((item) => minutesOfDay(appointmentStart(item)) + item.durationMin)];
  if (starts.length === 0) return hoursWithBlocks(DEFAULT_START_HOUR, DEFAULT_END_HOUR, events);
  const first = Math.max(0, Math.floor(Math.min(...starts) / 60) - 1);
  const last = Math.min(24, Math.ceil(Math.max(...ends) / 60) + 1);
  return hoursWithBlocks(first, Math.min(24, Math.max(last, first + MIN_VISIBLE_HOURS)), events);
}
