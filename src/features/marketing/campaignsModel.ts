import type { AppMessageKey } from "@/app/i18n/types";
import type { Campaign, CampaignDetail, CampaignPhase, CampaignRecipient, RateRow } from "./campaigns";

/**
 * La pestaña Campañas de Clientes, sin React: las vistas de la tabla, las cifras de arriba, el embudo de una campaña
 * y lo que pasó con cada persona.
 */

export const CAMPAIGN_VIEWS = ["all", "running", "scheduled", "finished", "cancelled"] as const;
export type CampaignView = (typeof CAMPAIGN_VIEWS)[number];

export const VIEW_KEYS: Readonly<Record<CampaignView, AppMessageKey>> = {
  all: "campaigns.view.all",
  running: "campaigns.view.running",
  scheduled: "campaigns.view.scheduled",
  finished: "campaigns.view.finished",
  cancelled: "campaigns.view.cancelled",
};

export const PHASE_KEYS: Readonly<Record<CampaignPhase, AppMessageKey>> = {
  scheduled: "campaigns.phase.scheduled",
  running: "campaigns.phase.running",
  finished: "campaigns.phase.finished",
  cancelled: "campaigns.phase.cancelled",
};

export const PHASE_VARIANT = { scheduled: "info", running: "warning", finished: "positive", cancelled: "outline" } as const satisfies Readonly<Record<CampaignPhase, string>>;

export const parseView = (value: string | null): CampaignView => (CAMPAIGN_VIEWS as readonly string[]).includes(value ?? "") ? (value as CampaignView) : "all";

export const inView = (campaign: Pick<Campaign, "phase">, view: CampaignView): boolean => view === "all" || campaign.phase === view;

/** Las más nuevas arriba: lo programado primero, luego lo que se está midiendo y al final lo cerrado. */
const PHASE_ORDER: Readonly<Record<CampaignPhase, number>> = { scheduled: 0, running: 1, finished: 2, cancelled: 3 };
export const sortCampaigns = (items: readonly Campaign[]): Campaign[] => [...items].sort((a, b) => PHASE_ORDER[a.phase] - PHASE_ORDER[b.phase] || Date.parse(b.sendAt) - Date.parse(a.sendAt));

/** Porcentaje entero de una parte, 0 sin base. */
export const pct = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Ya salió algún mensaje: hay resultados que contar. */
export const hasResults = (campaign: Pick<Campaign, "results">): boolean => campaign.results.sent > 0;

export interface CampaignsOverview {
  /** Las que ya salieron (midiendo o terminadas): de ellas salen las cifras. */
  counted: number;
  sent: number;
  booked: number;
  /** Reservaron sin que les tocara volver según su ritmo: lo que trajeron las campañas. */
  extra: number;
  paid: number;
  revenue: number;
  cost: number;
  /** Lo cobrado por cada dólar de mensajes; `null` sin costo. */
  roi: number | null;
  /** La que más reservas trajo por mensaje enviado, si alguna trajo. */
  best: { name: string; rate: number } | null;
}

export function overviewOf(items: readonly Campaign[]): CampaignsOverview {
  const out = items.filter((item) => item.phase === "running" || item.phase === "finished");
  const sum = (valueOf: (item: Campaign) => number) => out.reduce((total, item) => total + valueOf(item), 0);
  const revenue = sum((item) => item.results.revenue);
  const cost = sum((item) => item.results.cost);
  const ranked = out.filter((item) => item.results.sent > 0 && item.results.bookedClients > 0).sort((a, b) => b.results.bookedClients / b.results.sent - a.results.bookedClients / a.results.sent);
  return {
    counted: out.length,
    sent: sum((item) => item.results.sent),
    booked: sum((item) => item.results.bookedClients),
    extra: sum((item) => item.results.extraClients),
    paid: sum((item) => item.results.paidClients),
    revenue,
    cost,
    roi: cost > 0 ? Math.round((revenue / cost) * 10) / 10 : null,
    best: ranked[0] ? { name: ranked[0].name, rate: pct(ranked[0].results.bookedClients, ranked[0].results.sent) } : null,
  };
}

export interface FunnelStep {
  id: "chosen" | "delivered" | "replied" | "booked" | "paid";
  value: number;
  /** De cuántos del paso anterior; el primero, del total. */
  of: number;
}

/** Elegidos → les llegó → respondieron → reservaron → vinieron y pagaron. Los elegidos cuentan a quienes no podían recibirla. */
export function funnelOf(campaign: Pick<Campaign, "recipients" | "excluded" | "results">): FunnelStep[] {
  const chosen = campaign.recipients + Object.values(campaign.excluded).reduce((sum, value) => sum + value, 0);
  const { sent, replied, bookedClients, paidClients } = campaign.results;
  return [
    { id: "chosen", value: chosen, of: chosen },
    { id: "delivered", value: sent, of: chosen },
    { id: "replied", value: replied, of: sent },
    { id: "booked", value: bookedClients, of: sent },
    { id: "paid", value: paidClients, of: bookedClients },
  ];
}

/** Lo que pasó con una persona, del mejor resultado al peor. */
export const PERSON_RESULTS = ["paid", "booked", "replied", "noReply", "failed", "pending", "cancelled"] as const;
export type PersonResult = (typeof PERSON_RESULTS)[number];

export const PERSON_KEYS: Readonly<Record<PersonResult, AppMessageKey>> = {
  paid: "campaigns.person.paid",
  booked: "campaigns.person.booked",
  replied: "campaigns.person.replied",
  noReply: "campaigns.person.noReply",
  failed: "campaigns.person.failed",
  pending: "campaigns.person.pending",
  cancelled: "campaigns.person.cancelled",
};

export const PERSON_VARIANT = { paid: "positive", booked: "positive", replied: "info", noReply: "neutral", failed: "destructive", pending: "outline", cancelled: "outline" } as const satisfies Readonly<Record<PersonResult, string>>;

export function personResultOf(person: CampaignRecipient): PersonResult {
  if (person.paid) return "paid";
  if (person.bookedAt !== null) return "booked";
  if (person.message === "failed") return "failed";
  if (person.message === "scheduled") return "pending";
  if (person.message === "cancelled") return "cancelled";
  return person.repliedAt !== null ? "replied" : "noReply";
}

/** Cuántas personas hay en cada resultado, para los chips del panel. */
export function countByResult(people: readonly CampaignRecipient[]): ReadonlyMap<PersonResult, number> {
  const counts = new Map<PersonResult, number>();
  for (const person of people) {
    const result = personResultOf(person);
    counts.set(result, (counts.get(result) ?? 0) + 1);
  }
  return counts;
}

/** A quién volver a escribirle: les llegó y no reservaron (respondieran o no). */
export const notBookedOf = (detail: Pick<CampaignDetail, "people">): string[] => detail.people.filter((person) => person.message === "sent" && person.bookedAt === null).map((person) => person.clientId);

/* --- «De más» y lo que funcionó --- */

/** De los que les llegó: cuántos les tocaba volver y cuántos no, y cuántos de cada lado reservaron. */
export interface RhythmSplit {
  due: { delivered: number; booked: number };
  notDue: { delivered: number; booked: number };
}

export function rhythmSplitOf(people: readonly CampaignRecipient[]): RhythmSplit {
  const delivered = people.filter((person) => person.message === "sent");
  const side = (due: boolean) => {
    const group = delivered.filter((person) => person.due === due);
    return { delivered: group.length, booked: group.filter((person) => person.bookedAt !== null).length };
  };
  return { due: side(true), notDue: side(false) };
}

/** Porcentaje de reserva de una fila de «Lo que funcionó». */
export const bookedRate = (row: Pick<RateRow, "delivered" | "booked">): number => pct(row.booked, row.delivered);

/** Con pocas personas un porcentaje no dice nada: por debajo de esto se muestra, pero se avisa. */
export const MIN_SAMPLE = 15;

/** Cuántos puntos más reserva el primero que el segundo; `null` si alguno no llega a la muestra mínima. */
export function liftOf(a: Pick<RateRow, "delivered" | "booked">, b: Pick<RateRow, "delivered" | "booked">): number | null {
  if (a.delivered < MIN_SAMPLE || b.delivered < MIN_SAMPLE) return null;
  return bookedRate(a) - bookedRate(b);
}
