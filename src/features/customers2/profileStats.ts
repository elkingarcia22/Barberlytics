import type { BookVisit } from "./types";

/**
 * Las cifras de la ficha de Clientes 2, todas de las mismas visitas que la línea de tiempo (no del historial de la
 * ficha vieja): cómo cumple, cuánto deja por visita, con cuánta anticipación reserva y si agenda al salir.
 */
export interface ProfileStats {
  /** Citas que ya pasaron: cobradas, canceladas o a las que no vino. */
  booked: number;
  completedRate: number;
  cancelledRate: number;
  noShowRate: number;
  /** Promedio de lo cobrado por visita, o `null` sin visitas cobradas. */
  avgTicket: number | null;
  /** Días promedio entre reservar y venir, sin contar las de sin cita. */
  leadTimeDays: number | null;
  /** De las visitas cobradas que tuvieron otra después, qué parte reservó la siguiente al salir (mismo día). */
  rebookRate: number | null;
}

const DAY_MS = 86_400_000;
const percent = (part: number, total: number): number => (total === 0 ? 0 : Math.round((part / total) * 100));
const sameDay = (a: string, b: string): boolean => Math.abs(new Date(a).getTime() - new Date(b).getTime()) < DAY_MS;

export function profileStatsOf(visits: readonly BookVisit[]): ProfileStats {
  const past = visits.filter((visit) => visit.status !== "booked");
  const completed = past.filter((visit) => visit.status === "completed");
  const count = (status: BookVisit["status"]) => past.filter((visit) => visit.status === status).length;

  const ahead = visits.filter((visit) => !visit.walkIn && visit.status !== "booked");
  const leadTimeDays = ahead.length === 0 ? null : Math.round(ahead.reduce((sum, visit) => sum + Math.max(0, (new Date(visit.start).getTime() - new Date(visit.bookedAt).getTime()) / DAY_MS), 0) / ahead.length);

  const sorted = [...visits].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  const followed = completed.filter((visit) => sorted.some((next) => new Date(next.start).getTime() > new Date(visit.start).getTime()));
  const rebooked = followed.filter((visit) => {
    const next = sorted.find((item) => new Date(item.start).getTime() > new Date(visit.start).getTime());
    return next !== undefined && !next.walkIn && sameDay(next.bookedAt, visit.start);
  });

  return {
    booked: past.length,
    completedRate: percent(completed.length, past.length),
    cancelledRate: percent(count("cancelled"), past.length),
    noShowRate: percent(count("noShow"), past.length),
    avgTicket: completed.length === 0 ? null : Math.round(completed.reduce((sum, visit) => sum + visit.total, 0) / completed.length),
    leadTimeDays,
    rebookRate: followed.length === 0 ? null : percent(rebooked.length, followed.length),
  };
}
