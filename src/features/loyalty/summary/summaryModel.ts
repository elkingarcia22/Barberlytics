import { summaryOf, type SatisfactionSummary } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { ClientSatisfaction, ClientTrend } from "@/features/customers2/satisfaction/clientSatisfaction";
import { promoAnswerOf, type LoyaltyTouchKind, type PromoAnswer, type TouchSummary, type TouchedClient } from "@/features/customers2/touches";

/** Cuántos meses mira la encuesta en el tablero: lo que guarda el servidor (180 días). */
export const OPINION_MONTHS = 6;
/** Contra cuántos meses se compara lo que trajo cada cosa: los últimos tres frente a los tres de antes. */
export const BROUGHT_COMPARE_MONTHS = 3;
/**
 * Lo que cuenta Fidelización: los momentos y las campañas. El seguimiento (recuperar clientes) es de Clientes y su
 * servidor no lo manda aquí.
 */
export const TOUCH_KINDS: readonly LoyaltyTouchKind[] = ["moment", "campaign"];

/** `AAAA-MM` de una fecha, en la hora de quien mira. */
export const monthKeyOf = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** Los últimos `count` meses, del más viejo al de ahora. */
export function lastMonths(now: Date, count: number): string[] {
  return Array.from({ length: count }, (_, index) => monthKeyOf(new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1)));
}

/** El primer día del mes `AAAA-MM`, para escribir su nombre. */
export function monthDate(key: string): Date {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

export interface OpinionMonth {
  month: string;
  summary: SatisfactionSummary;
  items: SatisfactionResponse[];
}

/** La encuesta mes a mes (por el día en que contestaron): las cifras de cada mes y sus respuestas. */
export function opinionMonthsOf(items: readonly SatisfactionResponse[], now: Date, count = OPINION_MONTHS): OpinionMonth[] {
  return opinionMonthsIn(items, lastMonths(now, count));
}

/** Lo mismo, para los meses dados (los de un periodo elegido). */
export function opinionMonthsIn(items: readonly SatisfactionResponse[], months: readonly string[]): OpinionMonth[] {
  const byMonth = new Map<string, SatisfactionResponse[]>();
  for (const item of items) {
    const key = monthKeyOf(new Date(item.answeredAt));
    byMonth.set(key, [...(byMonth.get(key) ?? []), item]);
  }
  return months.map((month) => {
    const monthItems = byMonth.get(month) ?? [];
    return { month, summary: summaryOf(monthItems, 0), items: monthItems };
  });
}

export interface RecoverySplit {
  open: number;
  contacted: number;
  resolved: number;
  total: number;
}

/** Qué se hizo con las malas: sin contactar, contactadas y resueltas. */
export function recoveryOf(items: readonly SatisfactionResponse[]): RecoverySplit {
  const split = { open: 0, contacted: 0, resolved: 0 };
  for (const item of items) {
    if (item.recovery) split[item.recovery.status] += 1;
  }
  return { ...split, total: split.open + split.contacted + split.resolved };
}

export type BroughtMonth = TouchSummary["monthly"][number];

/** Cuántas visitas trajo un mes, sumando momentos y campañas. */
export const broughtIn = (row: Pick<BroughtMonth, LoyaltyTouchKind>): number => row.moment + row.campaign;

export interface BroughtTotals {
  brought: number;
  revenue: number;
  touches: number;
  /** Visitas traídas en los últimos tres meses frente a los tres anteriores; `null` sin meses para comparar. */
  delta: number | null;
}

export function broughtTotalsOf(summary: TouchSummary): BroughtTotals {
  const months = summary.monthly;
  const recent = months.slice(-BROUGHT_COMPARE_MONTHS).reduce((total, row) => total + broughtIn(row), 0);
  const before = months.slice(-BROUGHT_COMPARE_MONTHS * 2, -BROUGHT_COMPARE_MONTHS);
  const previous = before.reduce((total, row) => total + broughtIn(row), 0);
  return {
    brought: summary.kinds.reduce((total, row) => total + row.brought, 0),
    revenue: summary.kinds.reduce((total, row) => total + row.revenue, 0),
    touches: summary.kinds.reduce((total, row) => total + row.touches, 0),
    delta: before.length < BROUGHT_COMPARE_MONTHS ? null : recent - previous,
  };
}

/** Lo que trajo cada cosa en un mes o, sin mes, en todo el año. */
export function broughtByKindOf(summary: TouchSummary, month: string | null): { kind: LoyaltyTouchKind; brought: number; touches: number | null; revenue: number | null }[] {
  if (month === null) return summary.kinds.map((row) => ({ kind: row.kind, brought: row.brought, touches: row.touches, revenue: row.revenue }));
  const row = summary.monthly.find((item) => item.month === month);
  return TOUCH_KINDS.map((kind) => ({ kind, brought: row?.[kind] ?? 0, touches: null, revenue: null }));
}

export interface ClientPoint {
  /** Cuánto cambió lo último contra lo anterior, en estrellas. */
  delta: number;
  weighted: number;
  trend: Exclude<ClientTrend, "single">;
  clients: { id: string; name: string }[];
}

/** Los clientes con rumbo (dos calificaciones o más) como puntos; los que caen en el mismo sitio comparten uno. */
export function clientPointsOf(rows: readonly ClientSatisfaction[]): ClientPoint[] {
  const points = new Map<string, ClientPoint>();
  for (const row of rows) {
    if (row.trend === "single" || row.delta === null) continue;
    const key = `${row.delta}|${row.weighted}`;
    const client = { id: row.clientId, name: row.clientName };
    const point = points.get(key);
    points.set(key, point ? { ...point, clients: [...point.clients, client] } : { delta: row.delta, weighted: row.weighted, trend: row.trend, clients: [client] });
  }
  return [...points.values()];
}

/** Una visita que trajimos, con quién vino. */
export type BroughtVisit = TouchedClient["visits"][number] & Pick<TouchedClient, "clientId" | "name" | "avatarUrl">;

/** Las visitas que trajimos en un mes o, sin mes, en todo el plazo; la más reciente primero. */
export function broughtVisitsOf(summary: TouchSummary, month: string | null): BroughtVisit[] {
  return summary.people
    .flatMap((person) => person.visits.map((visit) => ({ ...visit, clientId: person.clientId, name: person.name, avatarUrl: person.avatarUrl })))
    .filter((visit) => month === null || monthKeyOf(new Date(visit.start)) === month)
    .sort((a, b) => Date.parse(b.start) - Date.parse(a.start));
}

/** Los clientes de una etapa a los que les llegó algo: primero los que no vinieron. */
export function stagePeopleOf(summary: TouchSummary, stage: TouchedClient["stage"]): TouchedClient[] {
  return summary.people.filter((person) => person.stage === stage).sort((a, b) => a.visits.length - b.visits.length || a.name.localeCompare(b.name));
}

/** Los que responden (el que más vino, primero) o los que no (a quien más se le mandó, primero). */
export function promoPeopleOf(summary: TouchSummary, answer: PromoAnswer): TouchedClient[] {
  const of = (person: TouchedClient) => (answer === "responds" ? person.promo?.brought : person.promo?.sent) ?? 0;
  return summary.people.filter((person) => promoAnswerOf(person.promo) === answer).sort((a, b) => of(b) - of(a) || a.name.localeCompare(b.name));
}
