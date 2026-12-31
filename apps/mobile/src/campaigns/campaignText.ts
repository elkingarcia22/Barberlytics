import { bookedRate, PERSON_KEYS, PHASE_KEYS, type PersonResult } from "@/features/marketing/campaignsModel";
import { RESULT_WINDOW_DAYS, type Campaign, type CampaignPhase, type CampaignRecipient, type ExcludedCounts } from "@/features/marketing/campaignTypes";
import { shortDay } from "~/customers/customerText";
import { t } from "~/i18n";
import type { StatusStyle } from "~/vaho/data-display";
import { DATE_LOCALE } from "~/vaho/date/dateText";

/** Cómo se dicen y se pintan las campañas en la app: los mismos nombres que en la web. */
export const PHASE_VOCABULARY: Readonly<Record<CampaignPhase, StatusStyle>> = {
  scheduled: { variant: "info", icon: "calendar", label: t(PHASE_KEYS.scheduled) },
  running: { variant: "warning", icon: "clock", label: t(PHASE_KEYS.running) },
  finished: { variant: "positive", icon: "success", label: t(PHASE_KEYS.finished) },
  cancelled: { variant: "outline", icon: "close", label: t(PHASE_KEYS.cancelled) },
};

export const PERSON_VOCABULARY: Readonly<Record<PersonResult, StatusStyle>> = {
  paid: { variant: "positive", label: t(PERSON_KEYS.paid) },
  booked: { variant: "positive", label: t(PERSON_KEYS.booked) },
  replied: { variant: "info", label: t(PERSON_KEYS.replied) },
  noReply: { variant: "neutral", label: t(PERSON_KEYS.noReply) },
  failed: { variant: "negative", label: t(PERSON_KEYS.failed) },
  pending: { variant: "outline", label: t(PERSON_KEYS.pending) },
  cancelled: { variant: "outline", label: t(PERSON_KEYS.cancelled) },
};

export function phaseDetail({ phase, sendAt, windowDay }: Pick<Campaign, "phase" | "sendAt" | "windowDay">): string {
  if (phase === "running") return t("campaigns.phaseDetail.running", { day: windowDay, total: RESULT_WINDOW_DAYS });
  return t(`campaigns.phaseDetail.${phase}`, { date: shortDay(sendAt) });
}

/** Lo que cobra Meta va en dólares y con centavos: un mensaje cuesta menos de uno. */
export const costText = (amount: number, currency = "USD"): string => new Intl.NumberFormat(DATE_LOCALE, { style: "currency", currency, minimumFractionDigits: 2 }).format(amount);

export const rateText = (row: { delivered: number; booked: number }): string => t("campaigns.ins.rate", { pct: bookedRate(row), booked: row.booked, delivered: row.delivered });

const EXCLUDED_KEYS = {
  noConsent: "campaigns.excluded.noConsent",
  noPhone: "campaigns.excluded.noPhone",
  promoCap: "campaigns.excluded.promoCap",
  blocked: "campaigns.excluded.blocked",
  complaint: "campaigns.excluded.complaint",
  followUp: "campaigns.excluded.followUp",
} as const satisfies Readonly<Record<keyof ExcludedCounts, string>>;

/** A quiénes no les llega y por qué; lo que está en cero no sale. */
export const excludedLines = (excluded: ExcludedCounts): { id: string; label: string; count: number }[] =>
  (Object.keys(EXCLUDED_KEYS) as (keyof ExcludedCounts)[]).filter((id) => excluded[id] > 0).map((id) => ({ id, label: t(EXCLUDED_KEYS[id]), count: excluded[id] }));

/** Lo que dijo o hizo: su respuesta, el día que reservó o por qué no le llegó. */
export function personText(person: CampaignRecipient): string {
  const parts = [
    person.bookedAt ? t("campaigns.person.bookedOn", { date: shortDay(person.bookedAt) }) : null,
    person.couponUsed ? t("campaigns.person.coupon") : null,
    person.reply ? `«${person.reply}»` : null,
    person.message === "failed" ? person.failReason : null,
  ].filter(Boolean);
  if (parts.length > 0) return parts.join(" · ");
  return person.sentAt ? `Le llegó el ${shortDay(person.sentAt)}` : "Aún no sale";
}
