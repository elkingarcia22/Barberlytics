import type { AppMessageKey } from "@/app/i18n/types";
import { TREND_DELTA_KEYS, TREND_KEYS } from "@/features/customers2/satisfaction/clientLabels";
import type { ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { APOLOGY_KEYS, RECOVERY_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { mainComplaintOf } from "@/features/customers2/satisfaction/satisfactionModel";
import type { RecoveryStatus, SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { MomentGoalId } from "@/features/customers2/touches";
import { shortDay } from "~/customers/customerText";
import { t } from "~/i18n";
import { FORMAT_LOCALE } from "~/l10n/locale";
import type { StatusVocabulary } from "~/vaho/data-display";

/** «4,3». */
export const starsText = (value: number): string => new Intl.NumberFormat(FORMAT_LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);

export const RECOVERY_VOCABULARY: StatusVocabulary<RecoveryStatus> = {
  open: { variant: "caution", label: t(RECOVERY_KEYS.open) },
  contacted: { variant: "info", label: t(RECOVERY_KEYS.contacted) },
  resolved: { variant: "positive", label: t(RECOVERY_KEYS.resolved) },
};

/** «Empeora −1,2», «Se mantiene». */
export function trendText({ trend, delta }: Pick<ClientSatisfaction, "trend" | "delta">): string {
  return (trend === "up" || trend === "down") && delta !== null ? t(TREND_DELTA_KEYS[trend], { delta: starsText(Math.abs(delta)) }) : t(TREND_KEYS[trend]);
}

/** La disculpa ya escrita, por lo que más le molestó. */
export function draftFor(item: SatisfactionResponse, me: string): string {
  const complaint = mainComplaintOf(item);
  return t("book.sat.draft.body", { name: item.clientName.split(" ")[0] ?? item.clientName, date: shortDay(item.visitAt), apology: t(complaint ? APOLOGY_KEYS[complaint] : "book.sat.draft.generic"), me });
}

export const MOMENT_NAME: Readonly<Record<MomentGoalId, AppMessageKey>> = {
  birthday: "book.reason.birthday",
  firstThanks: "book.reason.firstThanks",
  anniversary: "book.reason.anniversary",
  visitMilestone: "book.reason.visitMilestone",
  expiring: "book.reason.expiring",
  unreliable: "book.reason.unreliable",
};
