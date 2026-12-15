import type { AppMessageKey } from "@/app/i18n/types";
import type { CommentFilter, NpsGroup, Sentiment, SatisfactionStatus, SatisfactionView } from "./satisfactionModel";
import type { RecoveryStatus, SatisfactionResponse, SatisfactionTheme } from "./satisfactionTypes";

export const THEME_KEYS: Readonly<Record<SatisfactionTheme, AppMessageKey>> = {
  result: "book.sat.theme.result",
  treatment: "book.sat.theme.treatment",
  punctuality: "book.sat.theme.punctuality",
  wait: "book.sat.theme.wait",
  price: "book.sat.theme.price",
  cleanliness: "book.sat.theme.cleanliness",
  ambience: "book.sat.theme.ambience",
};

export const SENTIMENT_KEYS: Readonly<Record<Sentiment, AppMessageKey>> = { positive: "book.sat.sentiment.positive", mixed: "book.sat.sentiment.mixed", negative: "book.sat.sentiment.negative" };

/** La disculpa del borrador según lo que le molestó. */
export const APOLOGY_KEYS: Readonly<Record<SatisfactionTheme, AppMessageKey>> = {
  result: "book.sat.draft.result",
  treatment: "book.sat.draft.treatment",
  punctuality: "book.sat.draft.punctuality",
  wait: "book.sat.draft.wait",
  price: "book.sat.draft.price",
  cleanliness: "book.sat.draft.cleanliness",
  ambience: "book.sat.draft.ambience",
};

export const VIEW_KEYS: Readonly<Record<SatisfactionView, AppMessageKey>> = {
  all: "book.sat.view.all",
  attention: "book.sat.view.attention",
  promoters: "book.sat.view.promoters",
  passives: "book.sat.view.passives",
  detractors: "book.sat.view.detractors",
};

export const NPS_GROUP_KEYS: Readonly<Record<NpsGroup, AppMessageKey>> = {
  promoter: "book.sat.group.promoter",
  passive: "book.sat.group.passive",
  detractor: "book.sat.group.detractor",
};
export const NPS_GROUP_VARIANT: Readonly<Record<NpsGroup, "positive" | "neutral" | "negative">> = { promoter: "positive", passive: "neutral", detractor: "negative" };

export const RECOVERY_KEYS: Readonly<Record<RecoveryStatus, AppMessageKey>> = {
  open: "book.sat.recovery.open",
  contacted: "book.sat.recovery.contacted",
  resolved: "book.sat.recovery.resolved",
};
export const RECOVERY_VARIANT: Readonly<Record<RecoveryStatus, "warning" | "info" | "positive">> = { open: "warning", contacted: "info", resolved: "positive" };

export const CHANNEL_KEYS: Readonly<Record<SatisfactionResponse["channel"], AppMessageKey>> = {
  whatsapp: "book.sat.channel.whatsapp",
  email: "book.sat.channel.email",
  booking: "book.sat.channel.booking",
};

/** En qué va, como se lee en el filtro de la columna «Seguimiento». */
export const STATUS_KEYS: Readonly<Record<SatisfactionStatus, AppMessageKey>> = {
  none: "book.sat.status.none",
  overdue: "book.sat.recovery.overdue",
  open: "book.sat.recovery.open",
  contacted: "book.sat.recovery.contacted",
  resolved: "book.sat.recovery.resolved",
};

export const COMMENT_KEYS: Readonly<Record<CommentFilter, AppMessageKey>> = {
  with: "book.sat.comment.with",
  without: "book.sat.comment.without",
};
