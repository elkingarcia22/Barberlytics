import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { minutesOfDay, parseClock } from "@/components/scheduling/scheduleUtils";
import { appointmentEnd, appointmentGroups, appointmentStart, blockToEvent, isActive, isWorkingOn, matchesFilters, STAGES, toEvent, toResource, workingHoursOn, type AppointmentStage, type ModelContext } from "@/features/calendar/calendarModel";
import { dayPulse, type DayPulse } from "@/features/calendar/pulseModel";
import type { AppMessageKey } from "@/app/i18n/types";
import type { Appointment, CalendarDay } from "@/features/calendar/types";
import { t } from "~/i18n";
import type { FilterTileItem } from "~/vaho/filters";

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

/** Quién atiende ese día, sus citas y sus bloqueos, y de qué hora a qué hora hay algo que ver. */
export function buildGrid(day: CalendarDay, ctx: ModelContext, date: Date, focus: AgendaFocus): AgendaGrid {
  // Quien no trabaja pero tiene una cita también sale: si no, esa cita no se vería en ninguna parte.
  const barbers = ctx.catalog.barbers.filter((barber) => isWorkingOn(barber, date) || day.appointments.some((item) => item.barberId === barber.id && (isActive(item) || focus === "closed")));
  const groups = appointmentGroups(day.appointments);
  const isFaded = (item: Appointment) => {
    if (focus === "all") return false;
    return focus === "closed" ? isActive(item) : !matchesFilters(item, { stages: [focus], serviceIds: [] }, ctx.now);
  };
  // Una cita anulada deja el hueco libre: aquí taparía a la que lo tomó.
  const live = day.appointments.filter((item) => isActive(item) || focus === "closed");
  const events = [
    ...live.map((item) => {
      const event = toEvent(item, ctx, { group: groups.get(item.id), faded: isFaded(item) });
      // El mismo candado que en la ficha: cuando el cliente llegó, el barbero por comisión ya no le cambia la hora.
      return ctx.access?.locksAfterCheckIn && item.status !== "scheduled" ? { ...event, locked: true } : event;
    }),
    ...day.blocks.map((block) => blockToEvent(block, date, ctx)),
  ];

  const minutes = [
    ...barbers.flatMap((barber) => workingHoursOn(barber, date).flatMap(({ start, end }) => [parseClock(start), parseClock(end)])),
    ...live.flatMap((item) => {
      const start = minutesOfDay(appointmentStart(item));
      return [start, start + (appointmentEnd(item).getTime() - appointmentStart(item).getTime()) / 60_000];
    }),
  ];
  const hours = minutes.length ? { startHour: Math.floor(Math.min(...minutes) / HOUR), endHour: Math.min(DAY_HOURS, Math.ceil(Math.max(...minutes) / HOUR)) } : DEFAULT_HOURS;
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
