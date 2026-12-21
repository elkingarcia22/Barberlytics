import { getLocales } from "expo-localization";

import { resolveLocalized, type Localized } from "@/i18n/localized";
import { DEFAULT_LOCALE, isLocaleId, type LocaleId } from "@/i18n/locales";

/** El idioma del teléfono, si Vaho lo tiene; si no, el de la plataforma. */
export function deviceLocale(): LocaleId {
  const code = getLocales()[0]?.languageCode;
  return isLocaleId(code) ? code : DEFAULT_LOCALE;
}

// Hasta que la app lea los mensajes de la web (fase 5), todo va en español, la lengua fuente: si las
// pestañas siguieran al teléfono, saldrían en inglés junto a pantallas en español.
const LOCALE: LocaleId = DEFAULT_LOCALE;

/** Resuelve un texto con dos idiomas (`{ es, en }`) al del teléfono. */
export const tr = <T,>(value: Localized<T>): T => resolveLocalized(value, LOCALE);
