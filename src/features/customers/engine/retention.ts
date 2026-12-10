import { clientStateOf, completedOf } from "./engine";
import { DEFAULT_ESCALATION, type EscalationRules } from "./rules";
import type { ClientRelationship, ClientState, ConditionKind, EngineVisit } from "./types";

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

/**
 * Cambios de barbero (reunión con Gilbert del 2026-12-01: «¿vamos a poder ver si se van a otro barbero?»). Un cliente
 * cambió de A a B si antes se cortaba con A (al menos 2 de sus últimas visitas con A) y ahora se corta con B: lo pidió
 * por nombre en su última visita, o sus dos últimas fueron con B. Una sola visita con otro sin pedirlo es que lo
 * cubrió, no un cambio. Solo cuenta si la última fue en los últimos 90 días.
 */
export const SWITCH_RECENT_DAYS = OBSERVE_DAYS;
/** Cuántas visitas de antes del cambio se miran para saber con quién se cortaba. */
const SWITCH_LOOKBACK = 4;
/** Visitas con el mismo barbero, de esas, para decir que era su barbero. */
const SWITCH_MIN_WITH = 2;
/**
 * Por encima de esta parte de su cartera yéndose con otros, el cambio deja de ser lo normal (nadie es un robot,
 * algunos rotan) y se marca para mirarlo.
 */
export const SWITCH_WARN_SHARE = 20;
/**
 * Lo normal es lo de la barbería: se marca a quien pierde al menos estos puntos más que el promedio (nunca por debajo
 * de `SWITCH_WARN_SHARE`). Con un 20 % fijo, cuando a toda la barbería se le cambia un 25 %, salía la mitad del equipo.
 */
export const SWITCH_WARN_MARGIN = 10;
/** Menos de estos que se fueron no dice nada: uno de cuatro ya es un 25 %. */
export const SWITCH_WARN_MIN = 3;

export interface BarberSwitch {
  from: string;
  to: string;
  /** La primera visita con el barbero nuevo. */
  at: string;
}

export function barberSwitchOf(visits: readonly EngineVisit[], now: Date): BarberSwitch | null {
  const done = completedOf(visits).filter((visit) => visit.barberId !== null);
  const last = done.at(-1);
  if (!last || !last.barberId || now.getTime() - time(last.start) > SWITCH_RECENT_DAYS * DAY_MS) return null;
  const to = last.barberId;
  // Las visitas del final con el barbero nuevo, y lo de antes.
  let start = done.length - 1;
  while (start > 0 && done[start - 1].barberId === to) start -= 1;
  const run = done.slice(start);
  const settled = run.length >= 2 || (last.preference === "requested" && last.requestedBarberId === to);
  if (!settled) return null;
  const before = done.slice(Math.max(0, start - SWITCH_LOOKBACK), start);
  const counts = new Map<string, number>();
  for (const visit of before) if (visit.barberId) counts.set(visit.barberId, (counts.get(visit.barberId) ?? 0) + 1);
  const [from, times] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  if (!from || from === to || times < SWITCH_MIN_WITH) return null;
  return { from, to, at: run[0].start };
}

/* ── El informe de Retención (docs/CLIENTES_REDISENO.md §4.3, rediseño del 2026-11-27) ─────────────────────── */

/** Las ventanas de la cohorte mensual: si la segunda visita llegó en 30, 60 o 90 días desde la primera. */
export const COHORT_RETURN_DAYS = [30, 60, 90] as const;
export type CohortReturnDays = (typeof COHORT_RETURN_DAYS)[number];
/** Cuántos meses de cohortes y de tendencia se pueden pedir: el último mes, dos, el trimestre, seis o un año. */
export const RETENTION_MONTHS = [1, 2, 3, 6, 12] as const;
/** Los seis meses son el informe de siempre. */
export const DEFAULT_RETENTION_MONTHS = 6;
export type RetentionMonths = (typeof RETENTION_MONTHS)[number];
/** Lo que deja un cliente se mide sobre el último año: es lo que se va con él si no vuelve. */
export const YEAR_VALUE_DAYS = 365;
/** Una fila de la cohorte con menos clientes que esto se lee como señal, no como conclusión. */
export const SMALL_SAMPLE = 5;

/**
 * Si un cliente volvió a tiempo: su segunda visita completada llegó a los `days` días o antes de la primera.
 * `null` si todavía no pasaron esos días desde la primera (no se le puede juzgar) o si nunca vino.
 */
export function returnedWithin(visits: readonly EngineVisit[], days: number, now: Date): boolean | null {
  const [first, second] = completedOf(visits);
  if (!first) return null;
  const limit = time(first.start) + days * DAY_MS;
  if (second && time(second.start) <= limit) return true;
  return now.getTime() >= limit ? false : null;
}

/** El estado de un cliente tal como estaba un día: con las visitas que tenía hasta entonces, sin lo que vino después. */
export function stateAt(visits: readonly EngineVisit[], at: Date, rules: EscalationRules = DEFAULT_ESCALATION): ClientState {
  return clientStateOf(
    visits.filter((visit) => time(visit.start) <= at.getTime()),
    at,
    rules
  );
}

/**
 * La salud de la clientela en tres: activo (va a su ritmo, le toca o aún aprende su ritmo), en riesgo (tarde o se
 * está yendo) y perdido. Quien no tiene visitas no cuenta.
 */
export type BookHealth = "active" | "atRisk" | "lost";
export function healthOf(kind: ConditionKind | null | undefined): BookHealth | null {
  if (!kind) return null;
  if (kind === "lost") return "lost";
  return kind === "late" || kind === "slipping" ? "atRisk" : "active";
}

/** Lo que dejó en el último año: lo que la barbería deja de recibir si no vuelve. */
export function yearValueOf(visits: readonly { start: string; status: EngineVisit["status"]; total: number }[], now: Date): number {
  const from = now.getTime() - YEAR_VALUE_DAYS * DAY_MS;
  return visits.filter((visit) => visit.status === "completed" && time(visit.start) > from && time(visit.start) <= now.getTime()).reduce((sum, visit) => sum + visit.total, 0);
}

/** Se quedó en su etapa: ya no viene (se está yendo o se perdió) sin haber pasado a la siguiente. */
export const isStuck = (state: Pick<ClientState, "condition">): boolean => state.condition?.kind === "slipping" || state.condition?.kind === "lost";

export interface MonthWindow {
  /** `AAAA-MM`, en hora local. */
  key: string;
  /** Primer instante del mes. */
  from: string;
  /** Último instante del mes, o `now` si es el mes en curso. */
  to: string;
}

/** Los últimos `count` meses, del más viejo al más nuevo; el último es el mes en curso, cortado en `now`. */
export function monthsBack(now: Date, count: number): MonthWindow[] {
  return Array.from({ length: count }, (_, index) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1, 0, 0, 0, -1);
    const to = end.getTime() > now.getTime() ? now : end;
    const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
    return { key, from: start.toISOString(), to: to.toISOString() };
  });
}

/**
 * Los meses entre dos fechas (las dos incluidas), para un rango elegido a mano: el primero empieza en `from` y el último
 * termina en `to` (o ahora, si es antes). Nunca más de 24 meses: un informe más largo deja de leerse.
 */
export const MAX_RANGE_MONTHS = 24;
export function monthsBetween(from: Date, to: Date, now: Date): MonthWindow[] {
  const end = to.getTime() > now.getTime() ? now : to;
  const windows: MonthWindow[] = [];
  let cursor = new Date(from.getFullYear(), from.getMonth(), 1);
  while (cursor.getTime() <= end.getTime() && windows.length < MAX_RANGE_MONTHS) {
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1, 0, 0, 0, -1);
    const start = cursor.getTime() < from.getTime() ? from : cursor;
    const close = monthEnd.getTime() > end.getTime() ? end : monthEnd;
    windows.push({ key: `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`, from: start.toISOString(), to: close.toISOString() });
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }
  return windows;
}

/** El mes `AAAA-MM` (hora local) en que cae una fecha. */
export function monthKeyOf(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
