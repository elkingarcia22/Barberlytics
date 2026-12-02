import type { ReturnedToId } from "@/features/customers2/retentionTypes";
import type { Portfolio } from "./portfolioTypes";

/**
 * Las cuentas de «Mi cartera», sin JSX: el camino de sus clientes por etapas (con la etapa donde más se le pierden) y
 * el scorecard de fidelidad contra la barbería.
 */

export const RETURNED_ORDER: readonly ReturnedToId[] = ["sameRequested", "sameUnrequested", "other", "none"];

const percent = (part: number, total: number): number | null => (total === 0 ? null : Math.round((part / total) * 1000) / 10);

export interface PathStep {
  stage: Portfolio["funnel"][number]["stage"];
  reached: number;
  stuck: string[];
  /** Qué parte pasa a la siguiente, entre los que ya se definieron (pasaron o se quedaron); `null` en la última. */
  conversion: number | null;
}

export function pathOf(funnel: Portfolio["funnel"]): { steps: PathStep[]; leak: PathStep["stage"] | null } {
  const steps = funnel.map((step, index): PathStep => {
    const next = funnel[index + 1];
    return { stage: step.stage, reached: step.reached, stuck: step.stuck, conversion: next ? percent(next.reached, next.reached + step.stuck.length) : null };
  });
  const leak = steps.filter((step) => step.conversion !== null && step.stuck.length > 0).sort((a, b) => (a.conversion ?? 0) - (b.conversion ?? 0))[0]?.stage ?? null;
  return { steps, leak };
}

export interface ScoreRow {
  id: ReturnedToId;
  ids: string[];
  /** Su parte, y la de la barbería, 0–100; `null` sin nuevos maduros. */
  share: number | null;
  shopShare: number | null;
}

export function scorecardOf(scorecard: Portfolio["scorecard"]): { rows: ScoreRow[]; total: number; shopTotal: number } {
  const total = RETURNED_ORDER.reduce((sum, id) => sum + (scorecard.own[id]?.length ?? 0), 0);
  const shopTotal = RETURNED_ORDER.reduce((sum, id) => sum + (scorecard.shop[id] ?? 0), 0);
  return {
    total,
    shopTotal,
    rows: RETURNED_ORDER.map((id) => ({ id, ids: scorecard.own[id] ?? [], share: percent(scorecard.own[id]?.length ?? 0, total), shopShare: percent(scorecard.shop[id] ?? 0, shopTotal) })),
  };
}

/** De sus clientes con visitas, qué parte va a su ritmo, le toca o aún aprende su ritmo. */
export function activeShareOf(portfolio: Portfolio): number | null {
  const { conditions } = portfolio.book;
  const active = conditions.onRhythm.length + conditions.due.length + conditions.learning.length;
  return percent(active, active + conditions.late.length + conditions.slipping.length + conditions.lost.length);
}
