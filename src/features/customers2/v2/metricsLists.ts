import type { BookVisit } from "../types";
import { slotOf, weekdayOf, type DaySlot } from "../visitStats";

/**
 * De qué visitas sale cada cifra de Métricas, para abrirlas en su lista: las mismas cuentas que `profileStatsOf` y las
 * gráficas, así lo que se ve en la lista suma lo que dice la tarjeta.
 */

const DAY_MS = 86_400_000;
const time = (iso: string) => new Date(iso).getTime();

/** Las que ya pasaron (todo menos lo reservado por delante): sobre ellas se cuenta cómo cumple. */
export const pastOf = (visits: readonly BookVisit[]): BookVisit[] => visits.filter((visit) => visit.status !== "booked");

export const completedOf = (visits: readonly BookVisit[]): BookVisit[] => visits.filter((visit) => visit.status === "completed");

/** Las que reservó antes de venir (sin las de sin cita): de ellas sale con cuánta antelación reserva. */
export const reservedAheadOf = (visits: readonly BookVisit[]): BookVisit[] => visits.filter((visit) => !visit.walkIn && visit.status !== "booked");

export const leadDaysOf = (visit: BookVisit): number => Math.max(0, Math.round((time(visit.start) - time(visit.bookedAt)) / DAY_MS));

/** Las cobradas que tuvieron una siguiente, y si esa siguiente la reservó al salir (el mismo día). */
export function rebookOf(visits: readonly BookVisit[]): { visit: BookVisit; rebooked: boolean }[] {
  const sorted = [...visits].sort((a, b) => time(a.start) - time(b.start));
  return completedOf(visits)
    .map((visit) => ({ visit, next: sorted.find((item) => time(item.start) > time(visit.start)) }))
    .filter((row): row is { visit: BookVisit; next: BookVisit } => row.next !== undefined)
    .map(({ visit, next }) => ({ visit, rebooked: !next.walkIn && Math.abs(time(next.bookedAt) - time(visit.start)) < DAY_MS }));
}

/** El mes en hora local (`AAAA-MM`), como lo cuentan las barras mes a mes. */
const monthOf = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

export const inMonthOf = (visits: readonly BookVisit[], month: string): BookVisit[] => visits.filter((visit) => monthOf(visit.start) === month);

export const inSlotOf = (visits: readonly BookVisit[], weekday: number, slot: DaySlot): BookVisit[] =>
  visits.filter((visit) => {
    const date = new Date(visit.start);
    return weekdayOf(date) === weekday && slotOf(date.getHours()) === slot;
  });
