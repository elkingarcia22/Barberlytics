import { z } from "zod";
import type { Locale } from "date-fns";
import { atMinutes, formatClockRange, parseClock } from "@/components/scheduling/scheduleUtils";
import { weekdayLabel } from "@/features/team/teamUtils";

/**
 * Las franjas en que un servicio o combo no se reserva en línea: un día de la semana y dos horas en punto.
 * Son de cada sucursal y solo cierran la reserva; el equipo puede agendarlo igual desde el Calendario.
 */

const HOUR = /^([01]\d|2[0-3]):00$/;
const DAYS_IN_WEEK = 7;

export const bookingRestrictionSchema = z
  .object({
    /** 0 domingo … 6 sábado. */
    day: z.number().int().min(0).max(6),
    /** «HH:00», de 24 horas. */
    start: z.string().regex(HOUR, "services.form.error.restrictionHour"),
    end: z.string().regex(HOUR, "services.form.error.restrictionHour"),
  })
  .refine((value) => value.start < value.end, { path: ["end"], message: "services.form.error.restrictionOrder" });
export type BookingRestriction = z.infer<typeof bookingRestrictionSchema>;

const FIRST_RESTRICTION: BookingRestriction = { day: 1, start: "09:00", end: "12:00" };

/** La que se propone al añadir: las mismas horas de la última, al día siguiente. */
export const nextRestriction = (current: readonly BookingRestriction[]): BookingRestriction => {
  const last = current.at(-1);
  return last ? { ...last, day: (last.day + 1) % DAYS_IN_WEEK } : FIRST_RESTRICTION;
};

/** De lunes a domingo y por hora, sin repetidas. */
export function sortRestrictions(list: readonly BookingRestriction[]): BookingRestriction[] {
  const place = ({ day }: BookingRestriction) => (day + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
  const unique = [...new Map(list.map((item) => [`${item.day}|${item.start}|${item.end}`, item])).values()];
  return unique.sort((a, b) => place(a) - place(b) || a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
}

/** ¿El tramo pisa alguna franja de ese día de la semana? Terminar justo al empezar la franja no la pisa. */
export const hitsRestriction = (list: readonly BookingRestriction[], weekday: number, startMinute: number, durationMin: number): boolean =>
  list.some((item) => item.day === weekday && startMinute < parseClock(item.end) && parseClock(item.start) < startMinute + durationMin);

/** Las horas de la franja como las escribe el idioma: «9:00 a. m. – 12:00 p. m.». */
export const restrictionHours = (item: Pick<BookingRestriction, "start" | "end">, intl: string): string => {
  const today = new Date();
  return formatClockRange(atMinutes(today, parseClock(item.start)), atMinutes(today, parseClock(item.end)), intl);
};

/** Las franjas juntadas por día: `[{ day, label: "Lunes", items }]`. */
export function restrictionsByDay(list: readonly BookingRestriction[], locale: Locale): { day: number; label: string; items: BookingRestriction[] }[] {
  const sorted = sortRestrictions(list);
  return [...new Set(sorted.map((item) => item.day))].map((day) => ({ day, label: weekdayLabel(String(day), locale), items: sorted.filter((item) => item.day === day) }));
}
