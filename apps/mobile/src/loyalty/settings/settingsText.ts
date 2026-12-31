import type { AppMessageKey } from "@/app/i18n/types";
import { MESSAGE_FIELDS } from "@/features/customers/engine/index";
import type { LoyaltyMomentId } from "@/features/customers2/followUpMoments";
import type { FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import type { SurveySettings } from "@/features/customers2/satisfaction/satisfactionTypes";
import { googleLinkMissing } from "@/features/loyalty/surveySettingsModel";
import type { IconName } from "@/icons/iconTypes";
import { t } from "~/i18n";

export const SURVEY_PARTS = ["when", "questions", "low", "google"] as const;
export type SurveyPart = (typeof SURVEY_PARTS)[number];
export const surveyPartFrom = (value?: string): SurveyPart | null => SURVEY_PARTS.find((part) => part === value) ?? null;

export const SURVEY_PART_TITLE: Readonly<Record<SurveyPart, AppMessageKey>> = { when: "loyalty.survey.group.when", questions: "loyalty.survey.group.questions", low: "loyalty.survey.group.low", google: "loyalty.survey.group.google" };
export const SURVEY_PART_HINT: Readonly<Record<SurveyPart, AppMessageKey>> = { when: "loyalty.survey.group.whenHint", questions: "loyalty.survey.group.questionsHint", low: "loyalty.survey.group.lowHint", google: "loyalty.survey.group.googleHint" };

export const MOMENT_ICON: Readonly<Record<LoyaltyMomentId, IconName>> = { firstThanks: "thumbsUp", birthday: "calendar", anniversary: "loyalClients", visitMilestone: "award", expiring: "clock" };
export const SENDER_KEY = { barber: "book.fu.rules.sender.barber", shop: "book.fu.rules.sender.shop" } as const;

export const delayText = (hours: number): string => (hours === 24 ? t("loyalty.survey.delay.nextDay") : t("loyalty.survey.hours", { count: hours }));
export const reminderText = (days: number): string => (days === 0 ? t("loyalty.survey.reminder.none") : days === 1 ? t("loyalty.survey.oneDay") : t("loyalty.survey.days", { count: days }));
export const cooldownText = (days: number): string => (days === 0 ? t("loyalty.survey.cooldown.every") : t("loyalty.survey.days", { count: days }));

/** Lo que tiene puesto cada parte de la encuesta, en una línea. */
export function surveySummary(settings: SurveySettings, part: SurveyPart): string {
  if (part === "when") return [t(`loyalty.survey.channel.${settings.channel}`), delayText(settings.delayHours)].join(" · ");
  if (part === "questions") return ["Estrellas", settings.askNps ? "Si nos recomendaría" : null, settings.askComment ? t("loyalty.survey.comment") : null].filter(Boolean).join(" · ");
  if (part === "low") return [t("loyalty.survey.lowRating.option", { count: settings.lowRating }), `Atenderla en ${settings.respondHours} h`].join(" · ");
  if (!settings.googleInvite) return "Apagada";
  return googleLinkMissing(settings) ? t("loyalty.survey.warn.googleMissing") : "Se invita a todos";
}

export const hourText = (hour: number): string => `${String(hour).padStart(2, "0")}:00`;

export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const DAY_SHORT_KEY = { 0: "book.fu.rulesModal.quiet.short.0", 1: "book.fu.rulesModal.quiet.short.1", 2: "book.fu.rulesModal.quiet.short.2", 3: "book.fu.rulesModal.quiet.short.3", 4: "book.fu.rulesModal.quiet.short.4", 5: "book.fu.rulesModal.quiet.short.5", 6: "book.fu.rulesModal.quiet.short.6" } as const;

/** «Su barbero · L M X J V · 09:00 a 19:00». */
export function scheduleSummary({ sender, quiet }: FollowUpRulesInput["moments"]): string {
  const days = WEEK_ORDER.filter((day) => !quiet.offDays.includes(day)).map((day) => t(DAY_SHORT_KEY[day]));
  return [t(SENDER_KEY[sender]), days.join(" "), `${hourText(quiet.fromHour)} ${t("book.fu.rulesModal.quiet.until")} ${hourText(quiet.toHour)}`].join(" · ");
}

/** El campo entre llaves que no existe: le llegaría tal cual al cliente. */
export const unknownFieldIn = (message: string): string | null => [...message.matchAll(/\{([^{}]*)\}/g)].find(([, name]) => !(MESSAGE_FIELDS as readonly string[]).includes(name ?? ""))?.[0] ?? null;
