import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { REASON_KEYS } from "../bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "../followUpModel";
import { isMomentGoal, type MomentGoalId, type Touch } from "../touches";

/** Lo corto de un momento en la fila del historial: «Por su cumpleaños». */
const MOMENT_SHORT: Readonly<Record<MomentGoalId, AppMessageKey>> = {
  birthday: "book.brought.short.birthday",
  anniversary: "book.brought.short.anniversary",
  visitMilestone: "book.brought.short.visitMilestone",
  firstThanks: "book.brought.short.firstThanks",
  expiring: "book.brought.short.expiring",
  unreliable: "book.brought.short.unreliable",
};

export interface BroughtByText {
  /** Para la insignia de la fila: «Por campaña», «Por su cumpleaños». */
  short: string;
  /** Para el detalle: «La trajo la campaña «Te extrañamos» del 13 nov». */
  long: string;
  /** Lo que llevaba: el cupón o la acción. */
  detail: string | null;
}

/** Cómo se dice qué trajo una visita, en corto y en largo. */
export function useBroughtByText(): (touch: Touch) => BroughtByText {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (touch) => {
    const date = formatDate(new Date(touch.at), { day: "numeric", month: "short" });
    const action = touch.action ? t(FOLLOW_UP_ACTION_KEYS[touch.action]) : null;
    if (touch.kind === "campaign") {
      return { short: t("book.brought.short.campaign"), long: t("book.brought.campaign", { name: touch.campaignName ?? "—", date }), detail: touch.couponCode ? t("book.brought.coupon", { code: touch.couponCode }) : null };
    }
    const reason = touch.reason ? t(REASON_KEYS[touch.reason]) : "—";
    if (touch.kind === "moment" && isMomentGoal(touch.reason)) return { short: t(MOMENT_SHORT[touch.reason]), long: t("book.brought.moment", { reason: reason.toLowerCase(), date }), detail: action };
    return { short: t("book.brought.short.followUp"), long: t(touch.channel === "call" ? "book.brought.call" : "book.brought.followUp", { reason, date }), detail: action };
  };
}
