import type { AppMessageKey } from "@/app/i18n/types";
import type { CampaignDetail, CampaignRecipient } from "./campaignTypes";
import { pct, personResultOf, type FunnelStep, type PersonResult } from "./campaignsModel";

/**
 * La página de una campaña, sin React: sus dos pestañas (los datos con sus gráficas y el seguimiento de cada persona) y,
 * para cada gráfica, quién está detrás de cada parte, que es lo que abre su cajón.
 */

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export const FUNNEL_KEYS: Readonly<Record<FunnelStep["id"], AppMessageKey>> = { chosen: "campaigns.funnel.chosen", delivered: "campaigns.funnel.delivered", replied: "campaigns.funnel.replied", booked: "campaigns.funnel.booked", paid: "campaigns.funnel.paid" };

/** Cuánto dorado lleva cada resultado, de pagó (entero) a lo que aún no sale: un solo matiz que se apaga, igual en claro y oscuro. */
const RESULT_STRENGTH: Readonly<Record<Exclude<PersonResult, "failed">, number>> = { paid: 100, booked: 72, replied: 50, noReply: 28, pending: 16, cancelled: 16 };

/** El color de cada resultado: el dorado de la marca, más suave cuanto peor; rojo solo si no le llegó. */
export function resultColor(result: PersonResult): string {
  if (result === "failed") return "var(--color-negative)";
  return `color-mix(in oklab, var(--color-brand) ${RESULT_STRENGTH[result]}%, transparent)`;
}

/** La opacidad de cada paso del embudo: el dorado entero arriba y cada vez más suave hacia abajo. */
export const funnelOpacity = (index: number): number => Math.max(0.35, 1 - index * 0.16);

/** Un color HEX de seis cifras con transparencia (HEX de ocho, que el canvas entiende): se apaga el tramo y no su etiqueta. Otro formato, tal cual. */
export function withAlpha(color: string, alpha: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  return `${color}${Math.round(Math.min(1, Math.max(0, alpha)) * 255).toString(16).padStart(2, "0")}`;
}

/* --- Pestañas --- */

export const CAMPAIGN_TABS = ["data", "followUp"] as const;
export type CampaignTab = (typeof CAMPAIGN_TABS)[number];

/** En la URL: `?vista=seguimiento` (sin nada, los datos) y `&resultado=booked` para abrir la tabla en una vista. */
export const CAMPAIGN_PARAM = { tab: "vista", result: "resultado" } as const;
const TAB_SLUG: Readonly<Record<CampaignTab, string>> = { data: "datos", followUp: "seguimiento" };

export const tabSlugOf = (tab: CampaignTab): string => TAB_SLUG[tab];
export const parseCampaignTab = (value: string | null): CampaignTab => (value === TAB_SLUG.followUp ? "followUp" : "data");

/* --- Quién está detrás de cada parte --- */

const delivered = (people: readonly CampaignRecipient[]) => people.filter((person) => person.message === "sent");

/** Las personas de un paso del embudo. «Elegidos» son todas las de la lista: las que no podían recibirla no están en ella. */
export function peopleInStep(people: readonly CampaignRecipient[], step: FunnelStep["id"]): CampaignRecipient[] {
  switch (step) {
    case "chosen":
      return [...people];
    case "delivered":
      return delivered(people);
    case "replied":
      return people.filter((person) => person.repliedAt !== null);
    case "booked":
      return people.filter((person) => person.bookedAt !== null);
    case "paid":
      return people.filter((person) => person.paid);
  }
}

/** El día de la ventana en que reservó (1 = el del envío), o `null` si no reservó. */
export function bookingDayOf(person: Pick<CampaignRecipient, "bookedAt">, sendAt: string): number | null {
  if (person.bookedAt === null) return null;
  return Math.floor((Date.parse(person.bookedAt) - Date.parse(sendAt)) / DAY_MS) + 1;
}

export const peopleOnDay = (detail: Pick<CampaignDetail, "people" | "sendAt">, day: number): CampaignRecipient[] => detail.people.filter((person) => bookingDayOf(person, detail.sendAt) === day);

export const peopleWithResult = (people: readonly CampaignRecipient[], result: PersonResult): CampaignRecipient[] => people.filter((person) => personResultOf(person) === result);

/** Las reservas sumadas día tras día: la línea que acompaña a las barras. */
export function cumulativeOf(days: readonly { booked: number }[]): number[] {
  return days.reduce<number[]>((sums, day) => [...sums, (sums.at(-1) ?? 0) + day.booked], []);
}

/* --- Por etapa --- */

export type RecipientStage = CampaignRecipient["stage"];
/** De la más cercana a la más nueva, como en Clientes. */
export const STAGE_ORDER: readonly RecipientStage[] = ["vip", "repeat", "retained", "new", "none"];

export interface StageRow {
  stage: RecipientStage;
  delivered: number;
  booked: number;
  rate: number;
}

/** A quién le funcionó: de a los que les llegó en cada etapa, cuántos reservaron. Las etapas sin nadie no salen. */
export function stagesOf(people: readonly CampaignRecipient[]): StageRow[] {
  const sent = delivered(people);
  return STAGE_ORDER.map((stage) => {
    const group = sent.filter((person) => person.stage === stage);
    const booked = group.filter((person) => person.bookedAt !== null).length;
    return { stage, delivered: group.length, booked, rate: pct(booked, group.length) };
  }).filter((row) => row.delivered > 0);
}

export const peopleInStage = (people: readonly CampaignRecipient[], stage: RecipientStage): CampaignRecipient[] => delivered(people).filter((person) => person.stage === stage);

/* --- Les tocaba o no --- */

export type RhythmSide = "due" | "notDue";
export const peopleOnSide = (people: readonly CampaignRecipient[], side: RhythmSide): CampaignRecipient[] => delivered(people).filter((person) => person.due === (side === "due"));

/* --- Qué tan rápido respondieron --- */

export const REPLY_SPEEDS = ["hour", "sixHours", "day", "later"] as const;
export type ReplySpeed = (typeof REPLY_SPEEDS)[number];
export const SPEED_KEYS: Readonly<Record<ReplySpeed, AppMessageKey>> = { hour: "campaigns.speed.hour", sixHours: "campaigns.speed.sixHours", day: "campaigns.speed.day", later: "campaigns.speed.later" };

/** En qué tramo cae una respuesta: la primera hora, hasta seis horas, el mismo día o después. */
export function replySpeedOf(person: Pick<CampaignRecipient, "sentAt" | "repliedAt">): ReplySpeed | null {
  if (person.sentAt === null || person.repliedAt === null) return null;
  const hours = (Date.parse(person.repliedAt) - Date.parse(person.sentAt)) / HOUR_MS;
  if (hours <= 1) return "hour";
  if (hours <= 6) return "sixHours";
  if (hours <= 24) return "day";
  return "later";
}

export function replySpeedsOf(people: readonly CampaignRecipient[]): Readonly<Record<ReplySpeed, number>> {
  const counts: Record<ReplySpeed, number> = { hour: 0, sixHours: 0, day: 0, later: 0 };
  for (const person of people) {
    const speed = replySpeedOf(person);
    if (speed) counts[speed] += 1;
  }
  return counts;
}

export const peopleWithSpeed = (people: readonly CampaignRecipient[], speed: ReplySpeed): CampaignRecipient[] => people.filter((person) => replySpeedOf(person) === speed);

/* --- El cupón --- */

export interface CouponUse {
  booked: number;
  used: number;
  rate: number;
  /** Lo que dejó en promedio quien pagó con cupón y quien sin él; `null` si nadie de ese lado pagó. */
  ticketWith: number | null;
  ticketWithout: number | null;
}

const average = (values: readonly number[]): number | null => (values.length > 0 ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);

/** De los que reservaron, cuántos usaron el cupón, y lo que dejó cada lado. */
export function couponUseOf(people: readonly CampaignRecipient[]): CouponUse {
  const booked = people.filter((person) => person.bookedAt !== null);
  const used = booked.filter((person) => person.couponUsed).length;
  const paid = people.filter((person) => person.paid);
  return {
    booked: booked.length,
    used,
    rate: pct(used, booked.length),
    ticketWith: average(paid.filter((person) => person.couponUsed).map((person) => person.revenue)),
    ticketWithout: average(paid.filter((person) => !person.couponUsed).map((person) => person.revenue)),
  };
}

export type CouponSide = "with" | "without";
export const peopleWithCoupon = (people: readonly CampaignRecipient[], side: CouponSide): CampaignRecipient[] => people.filter((person) => person.bookedAt !== null && person.couponUsed === (side === "with"));

/* --- Lo que abre cada gráfica --- */

/** El cajón de una gráfica: `tab`, la parte que se tocó (sin ella, la primera con gente). */
export type CampaignChartDetail =
  | { kind: "step"; tab?: FunnelStep["id"] }
  | { kind: "day"; tab?: string }
  | { kind: "result"; tab?: PersonResult }
  | { kind: "stage"; tab?: RecipientStage }
  | { kind: "rhythm"; tab?: RhythmSide }
  | { kind: "speed"; tab?: ReplySpeed }
  | { kind: "coupon"; tab?: CouponSide };
