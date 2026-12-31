import type { AppMessageKey } from "@/app/i18n/types";
import { minutesOfDay } from "@/components/scheduling/scheduleUtils";
import type { Appointment, WaitlistEntry, WaitlistWindow } from "./types";

/** Las cuentas de la lista de espera, sin interfaz: las leen la web y la app. */

export const WAITLIST_WINDOWS: readonly WaitlistWindow[] = ["any", "morning", "afternoon", "evening"];

export const WINDOW_KEYS: Record<WaitlistWindow, AppMessageKey> = {
  any: "calendar.waitlist.when.any",
  morning: "calendar.waitlist.when.morning",
  afternoon: "calendar.waitlist.when.afternoon",
  evening: "calendar.waitlist.when.evening",
};

/** De qué minuto a qué minuto va cada franja: mañana hasta las 12 y tarde hasta las 6, como en la reserva. */
const WINDOW_RANGE: Record<WaitlistWindow, readonly [number, number]> = {
  any: [0, 24 * 60],
  morning: [0, 12 * 60],
  afternoon: [12 * 60, 18 * 60],
  evening: [18 * 60, 24 * 60],
};

/** Solo vuelve a esperar quien tiene nombre, no ha pasado a la silla y no ha pagado nada. */
export const canReturnToWaitlist = (appointment: Appointment, hasName: boolean): boolean => hasName && (appointment.status === "scheduled" || appointment.status === "arrived") && !appointment.payment && (appointment.online?.paid ?? 0) === 0;

/** La zona donde la rejilla puede soltar una cita: el panel de la espera y el botón que lo abre. */
export const WAITLIST_ZONE = "waitlist";
const EVENT_PREFIX = "waitlist-";
/** Alguien de la espera, mientras se lleva por la rejilla, no es una cita: su id lo dice. */
export const waitlistEventId = (entry: Pick<WaitlistEntry, "id">): string => `${EVENT_PREFIX}${entry.id}`;
export const waitlistIdOf = (eventId: string): string => eventId.slice(EVENT_PREFIX.length);

export const dayKeyOf = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Las franjas que le sirven ese día, como tramos de minutos y en orden. */
export function waitlistRanges(entry: Pick<WaitlistEntry, "slots">, dateKey: string): (readonly [number, number])[] {
  return entry.slots
    .filter((slot) => slot.date === dateKey)
    .map((slot) => WINDOW_RANGE[slot.window])
    .sort((a, b) => a[0] - b[0]);
}

export const waitsOn = (entry: Pick<WaitlistEntry, "slots">, dateKey: string): boolean => entry.slots.some((slot) => slot.date === dateKey);

/** Si empezar a esa hora cae en una franja que pidió. */
export const fitsWindow = (entry: Pick<WaitlistEntry, "slots">, start: Date): boolean => waitlistRanges(entry, dayKeyOf(start)).some(([from, to]) => minutesOfDay(start) >= from && minutesOfDay(start) < to);

/** Si en un hueco (minutos del día) cabe su servicio empezando dentro de una de sus franjas. */
export const fitsGap = (entry: Pick<WaitlistEntry, "slots">, dateKey: string, gapStart: number, gapEnd: number, minutes: number): boolean =>
  waitlistRanges(entry, dateKey).some(([from, to]) => {
    const start = Math.max(from, gapStart);
    return start < to && start + minutes <= gapEnd;
  });

/** Quién espera para ese día y quién para otro, cada grupo por orden de llegada. Lo que ya pasó no cuenta. */
export function groupWaitlist(entries: readonly WaitlistEntry[], dateKey: string, todayKey: string): { today: WaitlistEntry[]; later: WaitlistEntry[] } {
  const byArrival = [...entries].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const today = byArrival.filter((entry) => waitsOn(entry, dateKey));
  const later = byArrival.filter((entry) => !waitsOn(entry, dateKey) && entry.slots.some((slot) => slot.date >= todayKey));
  return { today, later };
}

/** Cuándo puede, en palabras: «25 sep, mañana o tarde · 26 sep, cualquier hora». */
export function waitlistWhen(slots: WaitlistEntry["slots"], formatDay: (dateKey: string) => string, windowName: (window: WaitlistWindow) => string, or: string): string {
  const days = [...new Set(slots.map((slot) => slot.date))].sort();
  return days
    .map((day) => {
      const windows = WAITLIST_WINDOWS.filter((window) => slots.some((slot) => slot.date === day && slot.window === window));
      return `${formatDay(day)}, ${(windows.includes("any") ? (["any"] as const) : windows).map(windowName).join(` ${or} `)}`;
    })
    .join(" · ");
}
