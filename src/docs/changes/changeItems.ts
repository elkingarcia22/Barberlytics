import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns";
import type { ChangeDay, ChangeKind, SystemChange } from "./changes";

/** Los cambios como los necesita la página: uno por fila, y los días en semanas para el calendario. */

export interface ChangeItem extends SystemChange {
  id: string;
  iso: string;
}

export function changeItems(days: readonly ChangeDay[]): ChangeItem[] {
  return days.flatMap((day) => day.changes.map((change, index) => ({ ...change, iso: day.iso, id: `${day.iso}-${index}` })));
}

export interface CalendarCell {
  iso: string;
  /** Cuántos cambios hubo; 0 si ninguno. */
  count: number;
  hasBreaking: boolean;
  /** Fuera del primer y el último día con cambios. */
  isOutside: boolean;
}

const DAYS_IN_WEEK = 7;

/** Semanas de lunes a domingo, de la primera a la última con cambios. */
export function changeWeeks(items: readonly { iso: string; kind: ChangeKind }[]): CalendarCell[][] {
  if (items.length === 0) return [];
  const dates = items.map((item) => item.iso).sort();
  const first = dates[0];
  const last = dates[dates.length - 1];
  const start = startOfWeek(parseISO(first), { weekStartsOn: 1 });
  const weeks = Math.floor(differenceInCalendarDays(parseISO(last), start) / DAYS_IN_WEEK) + 1;
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: DAYS_IN_WEEK }, (_, day) => {
      const iso = format(addDays(start, week * DAYS_IN_WEEK + day), "yyyy-MM-dd");
      const own = items.filter((item) => item.iso === iso);
      return { iso, count: own.length, hasBreaking: own.some((item) => item.kind === "breaking"), isOutside: iso < first || iso > last };
    })
  );
}
