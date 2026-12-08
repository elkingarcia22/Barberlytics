import type { FollowUpReasonId, ResultCase } from "./followUpTypes";

/**
 * «Qué funciona» (reunión con Gilbert del 2026-12-01): de los casos que ya se cerraron, qué acción trae de vuelta a
 * más clientes en cada motivo, contra los que se apartaron para medir (a esos no se les escribió). Sin JSX.
 */

export type WorkAction = NonNullable<ResultCase["action"]>;

/** Con menos casos cerrados que estos, el porcentaje no dice nada: se muestra, pero no se recomienda. */
export const MIN_SAMPLE = 4;

const REASON_ORDER: readonly FollowUpReasonId[] = ["late", "noSecond", "slipping", "lost"];

export interface WorkRow {
  action: WorkAction;
  /** Casos cerrados (volvió o no volvió) con esta acción. */
  closed: number;
  returned: number;
  /** Porcentaje que volvió, 0–100. */
  rate: number;
  /** Lo que dejaron los que volvieron; `null` si quien mira no ve dinero. */
  revenue: number | null;
}

export interface WorkGroup {
  reason: FollowUpReasonId;
  rows: WorkRow[];
  /** Los apartados para medir de este motivo, si hay suficientes: cuántos volvieron sin mensaje. */
  baseline: { closed: number; rate: number } | null;
  /** La mejor acción y con qué se compara, si hay casos suficientes para decirlo. */
  advice: { best: WorkRow; against: { label: "action"; row: WorkRow } | { label: "baseline"; rate: number } } | null;
}

const rateOf = (returned: number, closed: number): number => (closed === 0 ? 0 : Math.round((returned / closed) * 100));
const isClosed = (item: ResultCase) => item.status !== "waiting";

export function whatWorksOf(cases: readonly ResultCase[]): WorkGroup[] {
  const closed = cases.filter(isClosed);
  return REASON_ORDER.flatMap((reason): WorkGroup[] => {
    const own = closed.filter((item) => item.reason === reason);
    const byAction = new Map<WorkAction, ResultCase[]>();
    for (const item of own) if (!item.heldOut && item.action) byAction.set(item.action, [...(byAction.get(item.action) ?? []), item]);
    if (byAction.size === 0) return [];
    const rows = [...byAction.entries()]
      .map(([action, items]): WorkRow => {
        const returned = items.filter((item) => item.status === "returned");
        const money = returned.map((item) => item.revenue);
        return { action, closed: items.length, returned: returned.length, rate: rateOf(returned.length, items.length), revenue: money.some((value) => value === null) ? null : money.reduce<number>((sum, value) => sum + (value ?? 0), 0) };
      })
      .sort((a, b) => b.rate - a.rate || b.closed - a.closed);
    const held = own.filter((item) => item.heldOut);
    const baseline = held.length >= MIN_SAMPLE ? { closed: held.length, rate: rateOf(held.filter((item) => item.status === "returned").length, held.length) } : null;
    const solid = rows.filter((row) => row.closed >= MIN_SAMPLE);
    const [best, second] = solid;
    const advice = !best ? null : second && second.rate < best.rate ? { best, against: { label: "action" as const, row: second } } : baseline && baseline.rate < best.rate ? { best, against: { label: "baseline" as const, rate: baseline.rate } } : null;
    return [{ reason, rows, baseline, advice }];
  });
}

/* --- Métricas del seguimiento --- */

export interface RateRow {
  id: string;
  closed: number;
  returned: number;
  rate: number;
}

export interface FollowUpMetrics {
  /** Contactados (sin los apartados), cerrados de ellos y cuántos volvieron. */
  contacted: number;
  waiting: number;
  closed: number;
  returned: number;
  rate: number;
  /** Los apartados para medir ya cerrados: cuántos volvieron sin mensaje. `null` si no hay ninguno. */
  baseline: { closed: number; rate: number } | null;
  /** Lo que dejaron los que volvieron; `null` si quien mira no ve dinero. */
  revenue: number | null;
  /** Volvieron por canal (mensaje o llamada) y por responsable (su barbero o recepción). */
  byChannel: RateRow[];
  byOwner: RateRow[];
}

/** Agrupa los cerrados por una clave y cuenta cuántos volvieron. */
function ratesBy(closed: readonly ResultCase[], keyOf: (item: ResultCase) => string | null): RateRow[] {
  const groups = new Map<string, ResultCase[]>();
  for (const item of closed) {
    const key = keyOf(item);
    if (key !== null) groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()].map(([id, items]) => {
    const returned = items.filter((item) => item.status === "returned").length;
    return { id, closed: items.length, returned, rate: rateOf(returned, items.length) };
  });
}

/** Las cifras de la pestaña «Métricas» de Seguimiento, sobre los casos que llegan (ya filtrados por sede y periodo). */
export function followUpMetricsOf(cases: readonly ResultCase[]): FollowUpMetrics {
  const contacted = cases.filter((item) => !item.heldOut);
  const closed = contacted.filter(isClosed);
  const returned = closed.filter((item) => item.status === "returned");
  const held = cases.filter((item) => item.heldOut && isClosed(item));
  const money = returned.map((item) => item.revenue);
  return {
    contacted: contacted.length,
    waiting: contacted.length - closed.length,
    closed: closed.length,
    returned: returned.length,
    rate: rateOf(returned.length, closed.length),
    baseline: held.length === 0 ? null : { closed: held.length, rate: rateOf(held.filter((item) => item.status === "returned").length, held.length) },
    revenue: cases.some((item) => item.revenue === null) || money.some((value) => value === null) ? null : money.reduce<number>((sum, value) => sum + (value ?? 0), 0),
    byChannel: ratesBy(closed, (item) => item.channel),
    byOwner: ratesBy(closed, (item) => item.assignee.barberId ?? "desk"),
  };
}
