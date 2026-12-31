import { addDays, addMonths, endOfMonth, format, startOfMonth, type Locale } from "date-fns";
import type { WeekStartsOn } from "@/i18n";
import { capitalize } from "@/lib/utils";
import type { AppMessageKey } from "@/app/i18n/types";
import { WEEK_DAYS, weekStartOf } from "./weekModel";
import type { CalendarView } from "./types";

/** Moverse por la agenda: cuánto salta cada vista y cómo se escribe lo que se mira. */

export function stepDate(date: Date, view: CalendarView, direction: 1 | -1): Date {
  if (view === "month") return addMonths(date, direction);
  return addDays(date, view === "week" ? direction * WEEK_DAYS : direction);
}

/** Del primer al último día de lo que se mira, como «AAAA-MM-DD». */
export function periodRange(date: Date, view: CalendarView, weekStartsOn?: WeekStartsOn): { from: string; to: string } {
  const start = view === "month" ? startOfMonth(date) : view === "week" ? weekStartOf(date, weekStartsOn) : date;
  const end = view === "month" ? endOfMonth(date) : view === "week" ? addDays(start, WEEK_DAYS - 1) : date;
  return { from: format(start, "yyyy-MM-dd"), to: format(end, "yyyy-MM-dd") };
}

export function periodLabel(date: Date, view: CalendarView, locale: Locale, weekStartsOn?: WeekStartsOn): string {
  if (view === "month") return capitalize(format(date, "LLLL yyyy", { locale }));
  if (view === "week") {
    const start = weekStartOf(date, weekStartsOn);
    return `${format(start, "d MMM", { locale })} – ${format(addDays(start, WEEK_DAYS - 1), "d MMM", { locale })}`;
  }
  return capitalize(format(date, "EEEE d MMM", { locale }));
}

export const STEP_LABELS: Record<"day" | "week" | "month", { previous: AppMessageKey; next: AppMessageKey }> = {
  day: { previous: "calendar.prevDay", next: "calendar.nextDay" },
  week: { previous: "calendar.prevWeek", next: "calendar.nextWeek" },
  month: { previous: "calendar.prevMonth", next: "calendar.nextMonth" },
};

export const stepLabels = (view: CalendarView) => STEP_LABELS[view === "agenda" ? "day" : view];
