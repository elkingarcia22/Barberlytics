/** Las horas del selector de hora: siempre «HH:mm» de 24 horas por dentro; cómo se leen depende del idioma. */

const DAY_MINUTES = 24 * 60;
const CLOCK = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const isTimeValue = (value: string | null | undefined): value is string => CLOCK.test(value ?? "");

/** Los minutos desde las 00:00, o `null` si no es una hora. */
export function timeToMinutes(value: string | null | undefined): number | null {
  const match = CLOCK.exec(value ?? "");
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export const minutesToTime = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** «9:30 a. m.» o «21:30», como la escribe el idioma. */
export function formatTime(value: string, intlLocale: string): string {
  const minutes = timeToMinutes(value);
  if (minutes === null) return "";
  return new Intl.DateTimeFormat(intlLocale, { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
}

/**
 * Lo escrito como hora: «9», «930», «9:30», «9.30 pm», «21h15», «9:30 p. m.». Devuelve «HH:mm», o `null` si no se
 * entiende. Sin «a. m.» ni «p. m.» se lee como hora de 24.
 */
export function parseTimeText(text: string): string | null {
  const clean = text.toLowerCase().trim();
  const half = /([ap])[\s.]*(?:m[\s.]*)?$/.exec(clean)?.[1];
  const match = /^(\d{1,4})(?:\s?[:.h]\s?(\d{2})?)?$/.exec(clean.replace(/[\s.]*[ap][\s.]*(?:m[\s.]*)?$/, ""));
  if (!match) return null;
  const [, digits, after] = match;
  // Con separador, las cifras de delante son solo la hora; sin él, las dos últimas de «930» son los minutos.
  if (after !== undefined && digits.length > 2) return null;
  const compact = after === undefined && digits.length > 2;
  const hour = Number(compact ? digits.slice(0, -2) : digits);
  const minute = Number(compact ? digits.slice(-2) : (after ?? 0));
  if (minute > 59) return null;
  if (!half) return hour < 24 ? minutesToTime(hour * 60 + minute) : null;
  if (hour > 12) return half === "p" && hour < 24 ? minutesToTime(hour * 60 + minute) : null;
  if (hour === 0) return null;
  return minutesToTime(((hour % 12) + (half === "p" ? 12 : 0)) * 60 + minute);
}

export interface TimeLimits {
  /** La primera hora que se puede elegir (incluida). */
  min?: string;
  /** La última hora que se puede elegir (incluida). */
  max?: string;
  isTimeDisabled?: (value: string) => boolean;
}

export function isTimeAllowed(value: string, { min, max, isTimeDisabled }: TimeLimits): boolean {
  const minutes = timeToMinutes(value);
  if (minutes === null) return false;
  return minutes >= (timeToMinutes(min) ?? 0) && minutes <= (timeToMinutes(max) ?? DAY_MINUTES) && !isTimeDisabled?.(value);
}

/** Las horas de la lista, de `min` a `max` cada `step` minutos. */
export function timeOptions(step: number, min?: string, max?: string): string[] {
  const from = timeToMinutes(min) ?? 0;
  const to = timeToMinutes(max) ?? DAY_MINUTES - 1;
  const every = Math.max(1, Math.round(step));
  return Array.from({ length: Math.max(0, Math.floor((to - from) / every) + 1) }, (_, index) => minutesToTime(from + index * every));
}
