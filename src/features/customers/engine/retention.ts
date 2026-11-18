import { completedOf } from "./engine";
import type { ClientRelationship, EngineVisit } from "./types";

/**
 * Retención y resultados (docs/CLIENTES_REDISENO.md §4.3 y §4.2): la cohorte fija de clientes nuevos, a quién
 * volvieron, cómo le va a cada barbero con los que llegan, y si quien recibió un mensaje volvió. Sin React:
 * lo usa el servidor de prueba.
 */

/** La cohorte: primera visita completada entre hace 180 y hace 90 días; cada uno tuvo 90 días para volver. */
export const COHORT_ENTRY_FROM_DAYS = 180;
export const COHORT_ENTRY_TO_DAYS = 90;
export const OBSERVE_DAYS = 90;
/** Días tras un mensaje para contar que volvió (o reservó) por él. */
export const RESULTS_WINDOW_DAYS = 14;

const DAY_MS = 86_400_000;
const time = (iso: string) => new Date(iso).getTime();

export function cohortWindowOf(now: Date): { from: string; to: string } {
  return { from: new Date(now.getTime() - COHORT_ENTRY_FROM_DAYS * DAY_MS).toISOString(), to: new Date(now.getTime() - COHORT_ENTRY_TO_DAYS * DAY_MS).toISOString() };
}

export function inCohort(firstVisitAt: string | null, now: Date): boolean {
  if (firstVisitAt === null) return false;
  const { from, to } = cohortWindowOf(now);
  const at = time(firstVisitAt);
  return at >= time(from) && at <= time(to);
}

/** A quién volvió un cliente nuevo en sus 90 días: al mismo barbero pidiéndolo, sin pedirlo, a otro, o no volvió. */
export type ReturnedTo = "sameRequested" | "sameUnrequested" | "other" | "none";
export const RETURNED_TO: readonly ReturnedTo[] = ["sameRequested", "sameUnrequested", "other", "none"];

export function returnedToOf(visits: readonly EngineVisit[]): ReturnedTo {
  const [first, second] = completedOf(visits);
  if (!first || !second || time(second.start) - time(first.start) > OBSERVE_DAYS * DAY_MS) return "none";
  if (second.barberId !== first.barberId) return "other";
  return second.preference === "requested" && second.requestedBarberId === first.barberId ? "sameRequested" : "sameUnrequested";
}

/** Volvió tras el mensaje: una visita completada en la ventana, o una cita reservada para después de él. */
export function returnedAfter(visits: readonly EngineVisit[], at: string, windowDays: number = RESULTS_WINDOW_DAYS): boolean {
  const from = time(at);
  const until = from + windowDays * DAY_MS;
  return visits.some((visit) => (visit.status === "completed" && time(visit.start) > from && time(visit.start) <= until) || (visit.status === "booked" && time(visit.start) > from));
}

export interface BarberStats {
  /** Clientes que se ganó (la relación es suya). */
  earned: number;
  /** Los que tuvieron su primera visita en la barbería con él, hace al menos 90 días. */
  firstTimers: number;
  /** De esos, cuántos volvieron con él en sus 90 días. */
  keptFirstTimers: number;
  /** Clientes de la barbería (sin dueño) que atendió en los últimos 90 días. */
  shopServed: number;
}

export function barberStatsOf(clients: readonly { visits: readonly EngineVisit[]; relationship: Pick<ClientRelationship, "kind" | "barberId"> }[], barberId: string, now: Date): BarberStats {
  const matureBefore = now.getTime() - OBSERVE_DAYS * DAY_MS;
  const recentAfter = now.getTime() - OBSERVE_DAYS * DAY_MS;
  let earned = 0;
  let firstTimers = 0;
  let keptFirstTimers = 0;
  let shopServed = 0;
  for (const client of clients) {
    const done = completedOf(client.visits);
    if (client.relationship.kind === "barber" && client.relationship.barberId === barberId) earned += 1;
    const [first, second] = done;
    if (first && first.barberId === barberId && time(first.start) <= matureBefore) {
      firstTimers += 1;
      if (second && second.barberId === barberId && time(second.start) - time(first.start) <= OBSERVE_DAYS * DAY_MS) keptFirstTimers += 1;
    }
    if (client.relationship.kind === "shop" && done.some((visit) => visit.barberId === barberId && time(visit.start) >= recentAfter)) shopServed += 1;
  }
  return { earned, firstTimers, keptFirstTimers, shopServed };
}
