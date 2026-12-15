import type { AppMessageKey } from "@/app/i18n/types";
import { surveySettingsSchema, type SurveySettings } from "@/features/customers2/satisfaction/satisfactionTypes";

/** Los campos que se pueden poner en el mensaje de la encuesta. */
export const SURVEY_FIELDS = ["{nombre}", "{barbero}", "{barberia}", "{enlace}"] as const;

export interface SurveyIssues {
  message?: AppMessageKey;
  googleUrl?: AppMessageKey;
}

/** Con la invitación prendida pero sin enlace, la invitación no sale: se avisa, pero se puede guardar. */
export const googleLinkMissing = (settings: SurveySettings): boolean => settings.googleInvite && settings.googleUrl === "";

/** Lo que impide guardar la encuesta, campo por campo (el servidor revisa lo mismo). */
export function surveyIssuesOf(settings: SurveySettings): SurveyIssues {
  const issues: SurveyIssues = {};
  if (settings.message.trim().length === 0) issues.message = "loyalty.survey.error.messageEmpty";
  else if (!settings.message.includes("{enlace}")) issues.message = "loyalty.survey.error.messageLink";
  if (settings.googleUrl !== "" && !surveySettingsSchema.shape.googleUrl.safeParse(settings.googleUrl).success) issues.googleUrl = "loyalty.survey.error.googleUrl";
  return issues;
}

export const surveyValid = (settings: SurveySettings): boolean => Object.keys(surveyIssuesOf(settings)).length === 0;

/** El mensaje como le llega a un cliente de ejemplo. */
export function surveyPreviewOf(message: string, sample: { name: string; barber: string; shop: string; link: string }): string {
  return message.replaceAll("{nombre}", sample.name).replaceAll("{barbero}", sample.barber).replaceAll("{barberia}", sample.shop).replaceAll("{enlace}", sample.link);
}
