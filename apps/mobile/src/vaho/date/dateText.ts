import { enUS, es } from "date-fns/locale";

import { APP_LOCALE, FORMAT_LOCALE } from "~/l10n/locale";

/** Cómo se escriben las fechas en la app. */
export const DATE_LOCALE = FORMAT_LOCALE;
const isEnglish = APP_LOCALE === "en";

/** Para `format` de date-fns: el idioma y el orden de cada uno («9 dic», «Dec 9»). */
export const DATE_FNS = { locale: isEnglish ? enUS : es };
export const DATE_PATTERNS = isEnglish
  ? { day: "MMM d", dayYear: "MMM d, yyyy", dayLong: "MMMM d", dayTime: "MMM d, h:mm a", weekdayTime: "EEE, MMM d, h:mm a" }
  : { day: "d MMM", dayYear: "d MMM yyyy", dayLong: "d 'de' MMMM", dayTime: "d MMM, h:mm aaaa", weekdayTime: "EEE d MMM, h:mm aaaa" };

const text = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(DATE_LOCALE, options).format(date);
const shortMonth = (date: Date) => text(date, { month: "short" }).replace(".", "");
const longMonth = (date: Date) => text(date, { month: "long" });
const sameYear = (a: Date, b: Date) => a.getFullYear() === b.getFullYear();
const sameMonth = (a: Date, b: Date) => sameYear(a, b) && a.getMonth() === b.getMonth();

/** «9 dic»; con año si no es el de `today`. */
export function shortDate(date: Date, today = new Date()): string {
  if (isEnglish) return `${shortMonth(date)} ${date.getDate()}${sameYear(date, today) ? "" : `, ${date.getFullYear()}`}`;
  return `${date.getDate()} ${shortMonth(date)}${sameYear(date, today) ? "" : ` ${date.getFullYear()}`}`;
}

/** «miércoles, 9 de diciembre»: lo que dice el lector. */
export const longDate = (date: Date): string => text(date, { weekday: "long", day: "numeric", month: "long" });

/** «mié». */
export const shortWeekday = (date: Date): string => text(date, { weekday: "short" }).replace(".", "");

/** «2 – 9 dic», «28 nov – 4 dic». Con un solo lado, «Desde 2 dic». */
export function shortRange(from: Date | undefined, to: Date | undefined, today = new Date()): string | undefined {
  // Un solo día no es un rango: «24 dic», no «24 – 24 dic».
  if (from && to && from.toDateString() === to.toDateString()) return shortDate(from, today);
  if (from && to && isEnglish) return `${shortDate(from, to)} – ${sameMonth(from, to) && sameYear(to, today) ? to.getDate() : shortDate(to, today)}`;
  if (from && to) return `${sameMonth(from, to) ? from.getDate() : shortDate(from, to)} – ${shortDate(to, today)}`;
  if (from) return `Desde ${shortDate(from, today)}`;
  return to ? `Hasta ${shortDate(to, today)}` : undefined;
}

/** «del 2 al 9 de diciembre», para el lector. */
export function spokenRange(from: Date | undefined, to: Date | undefined): string | undefined {
  if (from && to && from.toDateString() === to.toDateString()) return longDate(from);
  if (from && to && isEnglish) return [longMonth(from), from.getDate(), "to", sameMonth(from, to) ? "" : longMonth(to), to.getDate()].filter(Boolean).join(" ");
  if (from && to) return `del ${from.getDate()}${sameMonth(from, to) ? "" : ` de ${longMonth(from)}`} al ${to.getDate()} de ${longMonth(to)}`;
  if (from) return `desde el ${from.getDate()} de ${longMonth(from)}`;
  return to ? `hasta el ${to.getDate()} de ${longMonth(to)}` : undefined;
}
