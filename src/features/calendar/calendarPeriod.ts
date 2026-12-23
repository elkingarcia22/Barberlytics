import { addDays, addMonths, format, type Locale } from "date-fns";
import { capitalize } from "@/lib/utils";
import type { AppMessageKey } from "@/app/i18n/types";
import { WEEK_DAYS, weekStartOf } from "./weekModel";
import type { CalendarView } from "./types";

/** Moverse por la agenda: cuánto salta cada vista y cómo se escribe lo que se mira. */

export function stepDate(date: Date, view: CalendarView, direction: 1 | -1): Date {
  if (view === "month") return addMonths(date, direction);
  return addDays(date, view === "week" ? direction * WEEK_DAYS : direction);
}

export function periodLabel(date: Date, view: CalendarView, locale: Locale): string {
  if (view === "month") return capitalize(format(date, "LLLL yyyy", { locale }));
  if (view === "week") {
    const start = weekStartOf(date);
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
