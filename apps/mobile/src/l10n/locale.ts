import { getLocales } from "expo-localization";

import { isEmbedded } from "~/embed/embed";

export type AppLocale = "es" | "en";

/**
 * El idioma de la app, fijo desde que abre: inglés si el teléfono está en inglés; si no, español. Las piezas vivas de la
 * doc van siempre en español, como la doc. Al cambiar el idioma del teléfono, iOS y Android vuelven a abrir la app.
 */
export function appLocaleFor(languageCode: string | null | undefined, embedded = isEmbedded): AppLocale {
  return languageCode === "en" && !embedded ? "en" : "es";
}

export const APP_LOCALE: AppLocale = appLocaleFor(getLocales()[0]?.languageCode);

/** Cómo se escriben fechas, horas y números. */
export const FORMAT_LOCALE = APP_LOCALE === "en" ? "en-US" : "es-CO";
