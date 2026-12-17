import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, detectBrowserLocale, isLocaleId, type LocaleId } from "./locales";

function readStored(): LocaleId | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocaleId(raw) ? raw : undefined;
  } catch {
    return undefined;
  }
}

/**
 * El idioma con que arranca la interfaz: el guardado, el pedido, el del navegador o el de siempre.
 * Lo usa `LocaleProvider` y el arranque de la app, que trae ese diccionario antes del primer render.
 */
export function initialLocale(defaultLocale?: LocaleId): LocaleId {
  return readStored() ?? defaultLocale ?? detectBrowserLocale() ?? DEFAULT_LOCALE;
}
