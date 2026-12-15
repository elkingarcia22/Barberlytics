import { isOpen, npsGroupOf, type NpsGroup } from "./satisfactionModel";
import type { SatisfactionResponse } from "./satisfactionTypes";

/**
 * Satisfacción por cliente: un cliente califica cada visita, así que tiene varias respuestas —con distintos barberos y
 * servicios—. Aquí se juntan: su promedio ponderado (lo reciente pesa más), hacia dónde va (tendencia), cómo califica a
 * cada barbero y cada servicio, y lo que tiene pendiente. Todo puro; la pantalla solo lo pinta.
 */

const DAY_MS = 86_400_000;
/** Cada cuántos días una calificación pesa la mitad: la de hace tres meses vale la mitad que la de hoy. */
export const HALF_LIFE_DAYS = 90;
/** Desde cuánta diferencia (en estrellas) entre lo último y lo de antes se dice que mejora o empeora. */
export const TREND_STEP = 0.5;
/** Cuántas de las últimas se comparan contra las anteriores (como mucho; con pocas, la mitad). */
const RECENT_MAX = 3;

export type ClientTrend = "up" | "down" | "steady" | "single";
export const CLIENT_TRENDS: readonly ClientTrend[] = ["down", "steady", "up", "single"];

const round1 = (value: number): number => Math.round(value * 10) / 10;
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;

/** El peso de una calificación según su edad: 1 hoy, ½ a los `HALF_LIFE_DAYS`, ¼ al doble. */
export const weightOf = (answeredAt: string, now: Date): number => 0.5 ** (Math.max(0, now.getTime() - Date.parse(answeredAt)) / DAY_MS / HALF_LIFE_DAYS);

/** El promedio de estrellas con lo reciente pesando más; `null` sin respuestas. */
export function weightedAverageOf(responses: readonly Pick<SatisfactionResponse, "rating" | "answeredAt">[], now: Date): number | null {
  if (responses.length === 0) return null;
  let total = 0;
  let weights = 0;
  for (const item of responses) {
    const weight = weightOf(item.answeredAt, now);
    total += item.rating * weight;
    weights += weight;
  }
  return round1(total / weights);
}

/**
 * Hacia dónde va: el promedio de sus últimas calificaciones contra el de las anteriores. Con una sola no hay hacia
 * dónde; con menos de medio punto de diferencia, se mantiene.
 */
export function trendOf(responses: readonly Pick<SatisfactionResponse, "rating" | "answeredAt">[]): { trend: ClientTrend; delta: number | null } {
  if (responses.length < 2) return { trend: "single", delta: null };
  const ordered = [...responses].sort((a, b) => a.answeredAt.localeCompare(b.answeredAt)).map((item) => item.rating);
  const recentCount = Math.min(RECENT_MAX, Math.ceil(ordered.length / 2));
  const delta = round1(mean(ordered.slice(-recentCount)) - mean(ordered.slice(0, ordered.length - recentCount)));
  if (delta >= TREND_STEP) return { trend: "up", delta };
  if (delta <= -TREND_STEP) return { trend: "down", delta };
  return { trend: "steady", delta };
}

/** Con muchas respuestas el promedio se mueve menos: desde dos décimas ya es un cambio. */
export const GROUP_TREND_STEP = 0.2;
/** Con menos de estas en alguna mitad no se dice hacia dónde va. */
const GROUP_TREND_MIN = 3;

/**
 * Hacia dónde va un grupo grande de respuestas (toda la barbería, un barbero): el promedio de la segunda mitad del tiempo
 * que cubren contra el de la primera. `single` si no alcanza para decirlo.
 */
export function groupTrendOf(responses: readonly Pick<SatisfactionResponse, "rating" | "answeredAt">[]): { trend: ClientTrend; delta: number | null } {
  const dated = responses.map((item) => ({ rating: item.rating, at: Date.parse(item.answeredAt) }));
  const times = dated.map((item) => item.at);
  const middle = (Math.min(...times) + Math.max(...times)) / 2;
  const before = dated.filter((item) => item.at < middle).map((item) => item.rating);
  const after = dated.filter((item) => item.at >= middle).map((item) => item.rating);
  if (before.length < GROUP_TREND_MIN || after.length < GROUP_TREND_MIN) return { trend: "single", delta: null };
  const delta = round1(mean(after) - mean(before));
  return { trend: delta >= GROUP_TREND_STEP ? "up" : delta <= -GROUP_TREND_STEP ? "down" : "steady", delta };
}

/** Los que recomendaban más y ahora menos: su última respuesta al NPS cayó de grupo frente a la anterior. */
export function npsDroppedOf(rows: readonly ClientSatisfaction[]): ClientSatisfaction[] {
  const rank: Readonly<Record<NpsGroup, number>> = { detractor: 0, passive: 1, promoter: 2 };
  return rows.filter((row) => {
    const [last, previous] = row.responses.map((item) => npsGroupOf(item.nps)).filter((group): group is NpsGroup => group !== null);
    return last !== undefined && previous !== undefined && rank[last] < rank[previous];
  });
}

export interface RatingBreakdown {
  id: string;
  label: string;
  count: number;
  average: number;
}

/** Cómo califica cada barbero o cada servicio: del que más veces al que menos. */
export function breakdownOf(responses: readonly SatisfactionResponse[], keyOf: (item: SatisfactionResponse) => { id: string; label: string } | null): RatingBreakdown[] {
  const groups = new Map<string, { label: string; ratings: number[] }>();
  for (const item of responses) {
    const key = keyOf(item);
    if (!key) continue;
    const group = groups.get(key.id) ?? { label: key.label, ratings: [] };
    group.ratings.push(item.rating);
    groups.set(key.id, group);
  }
  return [...groups.entries()]
    .map(([id, group]) => ({ id, label: group.label, count: group.ratings.length, average: round1(mean(group.ratings)) }))
    .sort((a, b) => b.count - a.count || a.average - b.average || a.label.localeCompare(b.label, "es"));
}

export const byBarber = (item: SatisfactionResponse) => (item.barberId ? { id: item.barberId, label: item.barberName } : null);
export const byService = (item: SatisfactionResponse) => ({ id: item.service, label: item.service });

export interface ClientSatisfaction {
  clientId: string;
  clientName: string;
  avatarUrl: string | null;
  /** Sus respuestas, de la más nueva a la más vieja. */
  responses: SatisfactionResponse[];
  count: number;
  /** El promedio simple de estrellas. */
  average: number;
  /** El promedio con lo reciente pesando más: el que ordena y el que se mira primero. */
  weighted: number;
  trend: ClientTrend;
  /** Cuánto cambió lo último contra lo anterior, en estrellas; `null` con una sola. */
  delta: number | null;
  last: SatisfactionResponse;
  /** El grupo del NPS de su última respuesta que contestó la pregunta. */
  lastNps: NpsGroup | null;
  /** Malas que nadie ha atendido. */
  open: number;
  /** Cuántas fueron malas (pidieron atención). */
  low: number;
  /** Con cuántos barberos distintos calificó. */
  barbers: number;
}

/** Junta las respuestas por cliente. El orden lo pone la pantalla (por defecto, del peor ponderado al mejor). */
export function clientRowsOf(items: readonly SatisfactionResponse[], now: Date): ClientSatisfaction[] {
  const groups = new Map<string, SatisfactionResponse[]>();
  for (const item of items) groups.set(item.clientId, [...(groups.get(item.clientId) ?? []), item]);
  return [...groups.values()].map((list) => {
    const responses = [...list].sort((a, b) => b.answeredAt.localeCompare(a.answeredAt));
    const [last] = responses;
    const { trend, delta } = trendOf(responses);
    const withNps = responses.find((item) => item.nps !== null);
    return {
      clientId: last.clientId,
      clientName: last.clientName,
      avatarUrl: last.avatarUrl,
      responses,
      count: responses.length,
      average: round1(mean(responses.map((item) => item.rating))),
      weighted: weightedAverageOf(responses, now) ?? last.rating,
      trend,
      delta,
      last,
      lastNps: withNps ? npsGroupOf(withNps.nps) : null,
      open: responses.filter(isOpen).length,
      low: responses.filter((item) => item.recovery !== null).length,
      barbers: new Set(responses.map((item) => item.barberId).filter(Boolean)).size,
    };
  });
}

/** Las vistas de la tabla por cliente. */
/** Los grupos del NPS van por su última respuesta que contestó la pregunta: así llegan los enlaces del Resumen. */
export const CLIENT_VIEWS = ["all", "attention", "declining", "improving", "repeat", "promoters", "passives", "detractors"] as const;
export type ClientView = (typeof CLIENT_VIEWS)[number];
export const parseClientView = (raw: string | null): ClientView => ((CLIENT_VIEWS as readonly string[]).includes(raw ?? "") ? (raw as ClientView) : "all");

export function matchesClientView(row: ClientSatisfaction, view: ClientView): boolean {
  if (view === "attention") return row.open > 0;
  if (view === "declining") return row.trend === "down";
  if (view === "improving") return row.trend === "up";
  if (view === "repeat") return row.count > 1;
  if (view === "promoters") return row.lastNps === "promoter";
  if (view === "passives") return row.lastNps === "passive";
  if (view === "detractors") return row.lastNps === "detractor";
  return true;
}

export const CLIENT_SORT_KEYS = ["client", "count", "weighted", "trend", "last"] as const;
export type ClientSortKey = (typeof CLIENT_SORT_KEYS)[number];
export interface ClientSort {
  key: ClientSortKey;
  dir: "asc" | "desc";
}
/** Por defecto, del peor ponderado al mejor: lo que hay que mirar primero. */
export const DEFAULT_CLIENT_SORT: ClientSort = { key: "weighted", dir: "asc" };

const TREND_RANK: Readonly<Record<ClientTrend, number>> = { down: 0, steady: 1, up: 2, single: 3 };

export function sortClientRows(rows: readonly ClientSatisfaction[], sort: ClientSort): ClientSatisfaction[] {
  const sign = sort.dir === "asc" ? 1 : -1;
  const compare: Readonly<Record<ClientSortKey, (a: ClientSatisfaction, b: ClientSatisfaction) => number>> = {
    client: (a, b) => a.clientName.localeCompare(b.clientName, "es"),
    count: (a, b) => a.count - b.count,
    weighted: (a, b) => a.weighted - b.weighted,
    trend: (a, b) => TREND_RANK[a.trend] - TREND_RANK[b.trend] || (a.delta ?? 0) - (b.delta ?? 0),
    last: (a, b) => a.last.answeredAt.localeCompare(b.last.answeredAt),
  };
  return [...rows].sort((a, b) => sign * compare[sort.key](a, b) || b.count - a.count || a.clientName.localeCompare(b.clientName, "es"));
}

export function parseClientSort(key: string | null, dir: string | null): ClientSort {
  if (!(CLIENT_SORT_KEYS as readonly string[]).includes(key ?? "")) return DEFAULT_CLIENT_SORT;
  return { key: key as ClientSortKey, dir: dir === "desc" ? "desc" : "asc" };
}

export const nextClientSort = (current: ClientSort, key: ClientSortKey): ClientSort =>
  current.key === key ? { key, dir: current.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "client" || key === "weighted" || key === "trend" ? "asc" : "desc" };
