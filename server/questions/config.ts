/** Lo que la hoja de preguntas lee del entorno. Nada de esto llega al navegador. */
export interface QuestionsConfig {
  /** La misma cuenta de servicio del feedback y los comentarios. */
  googleServiceAccount: string;
  /** La hoja la crea una persona y se la comparte a la cuenta de servicio como Editor. */
  sheetId: string;
}

/** `null` si falta algo. El secreto del cron también cuenta: sin él nadie borraría las filas viejas, y entonces no se guarda nada. */
export function readQuestionsConfig(env: Record<string, string | undefined> = process.env): QuestionsConfig | null {
  const googleServiceAccount = env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  const sheetId = env.SEARCH_QUESTIONS_SHEET_ID?.trim();
  return googleServiceAccount && sheetId && env.CRON_SECRET?.trim() ? { googleServiceAccount, sheetId } : null;
}
