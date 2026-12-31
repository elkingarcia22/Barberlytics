import type { AppMessageKey } from "@/app/i18n/types";
import type { RelationshipHoldings } from "@/features/customers/relationshipHoldings";
import type { FollowUpReason } from "@/features/customers/engine";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { Touch, TouchLogRow } from "./touches";

/**
 * El lado de Fidelización de un cliente, para el panel de su momento (docs/FIDELIZACION.md): lo que tiene con la
 * barbería (membresía, saldo, paquetes, cupones, tarjetas de regalo) y lo que le dio Fidelización —momentos y
 * campañas— con lo que hizo después. El seguimiento por su ritmo es de Clientes y no entra aquí. Sin JSX.
 */

/** Con menos toques cerrados que esto no se dice qué le funciona. */
export const MIN_DECIDED = 2;

/** Lo que le llegó de Fidelización: momentos y campañas, sin los seguimientos por su ritmo. */
export function loyaltyRowsOf(rows: readonly TouchLogRow[]): TouchLogRow[] {
  return rows.filter((row) => row.touch.kind !== "followUp");
}

/** Una forma de llegarle: lo que llevaba (regalo, descuento…) o, sin acción, el momento o «una campaña». */
export interface LoyaltyWay {
  key: string;
  action: Touch["action"];
  reason: FollowUpReason | null;
  campaign: boolean;
  tries: number;
  brought: number;
}

const wayKeyOf = (touch: Touch) => (touch.action ? `action:${touch.action}` : touch.kind === "campaign" ? "campaign" : `reason:${touch.reason ?? "none"}`);

/** Cada forma con cuántas veces se probó y cuántas lo trajo, de la que más lo trae a la que menos; sin lo que aún está en plazo. */
export function loyaltyWaysOf(rows: readonly TouchLogRow[]): LoyaltyWay[] {
  const ways = new Map<string, LoyaltyWay>();
  for (const row of loyaltyRowsOf(rows)) {
    if (row.outcome === "pending") continue;
    const key = wayKeyOf(row.touch);
    const current = ways.get(key) ?? { key, action: row.touch.action, reason: row.touch.action ? null : row.touch.reason, campaign: !row.touch.action && row.touch.kind === "campaign", tries: 0, brought: 0 };
    ways.set(key, { ...current, tries: current.tries + 1, brought: current.brought + (row.outcome === "brought" ? 1 : 0) });
  }
  return [...ways.values()].sort((a, b) => b.brought - a.brought || b.brought / b.tries - a.brought / a.tries || b.tries - a.tries);
}

export type LoyaltyVerdict = "none" | "early" | "works" | "nothing";

export interface LoyaltyInsight {
  verdict: LoyaltyVerdict;
  /** Lo que le llegó en el último año. */
  total: number;
  /** De eso, lo ya cerrado (sin lo que aún está en plazo). */
  decided: number;
  brought: number;
  best: LoyaltyWay | null;
  ways: LoyaltyWay[];
}

/** Qué le funciona de lo que le da Fidelización: el veredicto, las cuentas y cada forma. */
export function loyaltyInsightOf(rows: readonly TouchLogRow[]): LoyaltyInsight {
  const mine = loyaltyRowsOf(rows);
  const decided = mine.filter((row) => row.outcome !== "pending").length;
  const brought = mine.filter((row) => row.outcome === "brought").length;
  const ways = loyaltyWaysOf(mine);
  const best = ways[0] && ways[0].brought > 0 ? ways[0] : null;
  const verdict: LoyaltyVerdict = mine.length === 0 ? "none" : decided < MIN_DECIDED ? "early" : best ? "works" : "nothing";
  return { verdict, total: mine.length, decided, brought, best, ways };
}

/** Cómo se llama en pantalla cada camino: la acción, la campaña o el motivo. */
export const loyaltyWayKey = (way: LoyaltyWay): AppMessageKey =>
  way.action ? FOLLOW_UP_ACTION_KEYS[way.action] : way.campaign ? "book.mcase.wayCampaign" : way.reason ? REASON_KEYS[way.reason] : "book.touches.kind.moment";

/** Lo que tiene con la barbería hoy: solo lo que todavía sirve (paquetes con sesiones, cupones y tarjetas vigentes). */
export type LoyaltyHoldings = RelationshipHoldings;

export function holdingsOf(relationship: RelationshipHoldings, now: Date): LoyaltyHoldings {
  const alive = (iso: string) => Date.parse(iso) >= now.getTime();
  return {
    membership: relationship.membership,
    credit: relationship.credit,
    packages: relationship.packages.filter((item) => item.remaining > 0 && alive(item.expiresAt)),
    coupons: relationship.coupons.filter((item) => alive(item.validTo)),
    giftCards: relationship.giftCards.filter((item) => item.balance > 0),
  };
}

export function hasHoldings(holdings: LoyaltyHoldings): boolean {
  return holdings.membership !== null || holdings.credit > 0 || holdings.packages.length > 0 || holdings.coupons.length > 0 || holdings.giftCards.length > 0;
}
