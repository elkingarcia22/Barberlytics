import type { ScheduleEvent } from "@/components/scheduling/scheduleTypes";
import { durationLabel, type Translate } from "./calendarModel";
import { dayGaps, type DayGapsOptions } from "./gapsModel";

/** Un hueco más corto no se ofrece: no cabe ningún servicio. */
const FREE_SLOT_MIN_MINUTES = 15;
export const FREE_SLOT_PREFIX = "free-";

/** Los ratos libres de un día como tarjetas que se tocan para agendar: la vista Día y la semana de una persona. */
export function freeSlotEvents(options: Omit<DayGapsOptions, "minMinutes" | "waitlist">, t: Translate): ScheduleEvent[] {
  return dayGaps({ ...options, minMinutes: FREE_SLOT_MIN_MINUTES }).map((gap) => ({
    id: `${FREE_SLOT_PREFIX}${gap.id}`,
    resourceId: gap.barber.id,
    start: gap.start,
    end: gap.end,
    kind: "appointment",
    title: t("calendar.free.title"),
    note: gap.fits[0] ? (gap.fits.length > 1 ? t("calendar.gaps.fitsMore", { name: gap.fits[0].name, count: gap.fits.length - 1 }) : t("calendar.gaps.fits", { name: gap.fits[0].name })) : undefined,
    badge: { label: durationLabel(gap.minutes), tone: "primary" },
    ghost: true,
    locked: true,
  }));
}
