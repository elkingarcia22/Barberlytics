import { format } from "date-fns";

import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes, hoursWithBlocks, minutesOfDay, parseClock } from "@/components/scheduling/scheduleUtils";
import { appointmentEnd, appointmentGroups, appointmentStart, blockToEvent, isActive, isWorkingOn, matchesFilters, STAGES, toEvent, toResource, workingHoursOn, type AppointmentStage, type ModelContext } from "@/features/calendar/calendarModel";
import { ABSENCE_BLOCK_PREFIX } from "@/features/calendar/timeOff/timeOffModel";
import { dayPulse, type DayPulse } from "@/features/calendar/pulseModel";
import type { AppMessageKey } from "@/app/i18n/types";
import type { Appointment, CalendarDay, TeamFilter } from "@/features/calendar/types";
import type { Absence } from "@/features/team/absenceTypes";
import { t } from "~/i18n";
import type { FilterTileItem } from "~/vaho/filters";

import type { TimeOffFocus } from "./agendaPicks";
import { ABSENCE_KIND } from "./timeOffText";

/** De los datos del día a lo que pinta la rejilla del teléfono. */

/** `closed`: canceladas y a las que no vino. No ocupan sitio en la agenda: solo se ven al pedirlas. */
export type AgendaFocus = AppointmentStage | "all" | "closed";

const HOUR = 60;
const DAY_HOURS = 24;
/** Las horas de un día sin nadie trabajando ni citas de dónde sacarlas. */
const DEFAULT_HOURS = { startHour: 8, endHour: 20 };

const FOCUS_KEYS: Readonly<Record<AppointmentStage, AppMessageKey>> = {
  late: "calendar.pulse.late",
  toCollect: "calendar.pulse.toCollect",
  waiting: "calendar.pulse.waiting",
  seated: "calendar.pulse.seated",
  upcoming: "calendar.pulse.upcoming",
  paid: "calendar.pulse.paid",
};

export interface AgendaGrid {
  resources: readonly ScheduleResource[];
  events: readonly ScheduleEvent[];
  startHour: number;
  endHour: number;
  pulse: DayPulse;
  /** Cuántas se cancelaron o no vinieron. */
  closed: number;
}

/** Lo elegido en los filtros, además del momento. */
export interface GridPicks {
  matches?: (appointment: Appointment) => boolean;
  /** Rodea cada grupo de citas enlazadas con su color. */
  highlightLinked?: boolean;
  /** Una ausencia o un bloqueo: los demás no se pintan y las citas se apagan. */
  timeOff?: TimeOffFocus | null;
  /** Para la que espera aprobación: todavía no está en la agenda y se pinta como propuesta. */
  absences?: readonly Absence[];
  /** A quién se mira: con «Todo el equipo» salen también los que no trabajan, y una persona elegida sale siempre. */
  scope?: TeamFilter;
}

/** Una ausencia por aprobar, en la jornada de quien la pide. */
export const ABSENCE_GHOST_PREFIX = "absence-";

function absenceGhost(absence: Absence, date: Date, ctx: ModelContext): ScheduleEvent[] {
  const barber = ctx.catalog.barbers.find(({ id }) => id === absence.memberId);
  const hours = barber ? workingHoursOn(barber, date) : [];
  const day = format(date, "yyyy-MM-dd");
  if (!barber || hours.length === 0 || absence.status !== "pending" || day < absence.startDate || day > absence.endDate) return [];
  return [
    {
      id: `${ABSENCE_GHOST_PREFIX}${absence.id}`,
      resourceId: barber.id,
      start: atMinutes(date, parseClock(hours[0].start)),
      end: atMinutes(date, parseClock(hours[hours.length - 1].end)),
      kind: "block",
      title: t("calendar.timeOff.ghost", { kind: ABSENCE_KIND[absence.kind].label }),
      subtitle: absence.note || undefined,
      tone: "warning",
      ghost: true,
      locked: true,
    },
  ];
}

/** Lo que se pinta de lo que no son citas: todos los bloqueos, o solo el que se pidió ver. */
function timeOffEvents(day: CalendarDay, date: Date, ctx: ModelContext, focus: TimeOffFocus | null, absences: readonly Absence[]): ScheduleEvent[] {
  const blockId = focus?.type === "absence" ? `${ABSENCE_BLOCK_PREFIX}${focus.id}` : focus?.id;
  const blocks = day.blocks.filter(({ id }) => !focus || id === blockId).map((block) => blockToEvent(block, date, ctx));
  const absence = focus?.type === "absence" ? absences.find(({ id }) => id === focus.id) : undefined;
  return [...blocks, ...(absence ? absenceGhost(absence, date, ctx) : [])];
}

/** Quién atiende ese día, sus citas y sus bloqueos, y de qué hora a qué hora hay algo que ver. */
export function buildGrid(day: CalendarDay, ctx: ModelContext, date: Date, focus: AgendaFocus, { matches = () => true, highlightLinked = false, timeOff = null, absences = [], scope = "working" }: GridPicks = {}): AgendaGrid {
  // Quien no trabaja pero tiene una cita también sale: si no, esa cita no se vería en ninguna parte.
  const barbers = ctx.catalog.barbers.filter((barber) => scope === "all" || scope === barber.id || isWorkingOn(barber, date) || day.appointments.some((item) => item.barberId === barber.id && (isActive(item) || focus === "closed")));
  const groups = appointmentGroups(day.appointments);
  const groupOf = (id: string) => {
    const group = groups.get(id);
    return group && highlightLinked ? { ...group, highlight: true } : group;
  };
  const isFaded = (item: Appointment) => {
    if (!matches(item)) return true;
    if (focus === "all") return false;
    return focus === "closed" ? isActive(item) : !matchesFilters(item, { stages: [focus], serviceIds: [] }, ctx.now);
  };
  // Una cita anulada deja el hueco libre: aquí taparía a la que lo tomó.
  const live = day.appointments.filter((item) => isActive(item) || focus === "closed");
  const events = [
    ...live.map((item) => {
      const event = toEvent(item, ctx, { group: groupOf(item.id), faded: isFaded(item) });
      // El mismo candado que en la ficha: cuando el cliente llegó, el barbero por comisión ya no le cambia la hora.
      return ctx.access?.locksAfterCheckIn && item.status !== "scheduled" ? { ...event, locked: true } : event;
    }),
    ...timeOffEvents(day, date, ctx, timeOff, absences),
  ];

  const minutes = [
    ...barbers.flatMap((barber) => workingHoursOn(barber, date).flatMap(({ start, end }) => [parseClock(start), parseClock(end)])),
    ...live.flatMap((item) => {
      const start = minutesOfDay(appointmentStart(item));
      return [start, start + (appointmentEnd(item).getTime() - appointmentStart(item).getTime()) / 60_000];
    }),
  ];
  const shown = new Set(barbers.map(({ id }) => id));
  const base = minutes.length ? { startHour: Math.floor(Math.min(...minutes) / HOUR), endHour: Math.min(DAY_HOURS, Math.ceil(Math.max(...minutes) / HOUR)) } : DEFAULT_HOURS;
  const hours = hoursWithBlocks(base.startHour, base.endHour, events.filter((event) => shown.has(event.resourceId)));
  return { resources: barbers.map((barber) => toResource(barber, date, day.appointments, ctx, day.blocks)), events, ...hours, pulse: dayPulse(day.appointments, ctx.catalog, ctx.now), closed: day.appointments.filter((item) => !isActive(item)).length };
}

/** Los momentos que hoy tienen alguna cita, y el elegido aunque se haya quedado en cero. */
export function focusTiles({ pulse, closed }: Pick<AgendaGrid, "pulse" | "closed">, focus: AgendaFocus): readonly FilterTileItem<AgendaFocus>[] {
  return [
    { value: "all", label: "Todas", count: pulse.total },
    ...STAGES.filter((stage) => pulse.counts[stage] > 0 || stage === focus).map((stage) => ({ value: stage, label: t(FOCUS_KEYS[stage]), count: pulse.counts[stage] })),
    ...(closed > 0 || focus === "closed" ? [{ value: "closed" as const, label: "Anuladas", count: closed }] : []),
  ];
}
