import { DATE_LOCALE } from "./dateText";

/** Las cuentas de `MonthGrid`: semanas de lunes a domingo, como en la web. */

export const WEEKDAY_INITIALS = ["L", "M", "X", "J", "V", "S", "D"] as const;

const DAYS_IN_WEEK = 7;

export const sameDay = (a: Date, b: Date): boolean => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** El primer día del mes, `steps` meses más adelante. */
export const shiftMonth = (date: Date, steps: number): Date => new Date(date.getFullYear(), date.getMonth() + steps, 1);

/** «Diciembre de 2026». */
export function monthTitle(month: Date): string {
  const title = new Intl.DateTimeFormat(DATE_LOCALE, { month: "long", year: "numeric" }).format(month);
  return title.charAt(0).toLocaleUpperCase(DATE_LOCALE) + title.slice(1);
}

/** Las semanas que toca el mes, con los días vecinos que las completan. */
export function monthWeeks(month: Date): Date[][] {
  const year = month.getFullYear();
  const index = month.getMonth();
  const lead = (new Date(year, index, 1).getDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
  const days = new Date(year, index + 1, 0).getDate();
  return Array.from({ length: Math.ceil((lead + days) / DAYS_IN_WEEK) }, (_, week) =>
    Array.from({ length: DAYS_IN_WEEK }, (_, day) => new Date(year, index, week * DAYS_IN_WEEK + day - lead + 1)),
  );
}
