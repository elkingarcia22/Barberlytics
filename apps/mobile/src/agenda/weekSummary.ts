import { isActive, servicesOf, servicesPrice, type ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment, CalendarDay } from "@/features/calendar/types";
import { weekCell } from "@/features/calendar/weekModel";

export interface WeekDaySummary {
  count: number;
  /** Cuántas cumplen el filtro puesto; sin filtro, todas. */
  matched: number;
  /** 0–1 de la jornada reservada; `null` si nadie trabaja. */
  load: number | null;
  /** Lo que suman las que cumplen. */
  expected: number;
}

/** Un día de la semana en tres cifras, las mismas que la web. `team`, solo un barbero; `null`, todos. */
export function summarizeDay(date: Date, day: CalendarDay, ctx: ModelContext, team: string | null, matches: (appointment: Appointment) => boolean = isActive): WeekDaySummary {
  const barbers = ctx.catalog.barbers.filter(({ id }) => !team || id === team);
  const shown = new Set(barbers.map(({ id }) => id));
  const own = day.appointments.filter((item) => shown.has(item.barberId));
  const matched = own.filter(matches);
  const loads = barbers.map((barber) => weekCell(barber, date, day).load).filter((load): load is number => load !== null);
  return {
    count: own.filter(isActive).length,
    matched: matched.length,
    load: loads.length ? loads.reduce((sum, load) => sum + load, 0) / loads.length : null,
    expected: matched.reduce((sum, item) => sum + (item.payment?.total ?? servicesPrice(servicesOf(ctx.catalog, item))), 0),
  };
}
