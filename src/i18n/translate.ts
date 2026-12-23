import { FALLBACK_LOCALE, SOURCE_LOCALE, type LocaleId } from "./locales";
import { MESSAGES, type MessageKey } from "./messages";

/** Valores que se meten en una cadena: `t("table.selected", { count: 3 })`. */
export type MessageParams = Readonly<Record<string, string | number>>;

/**
 * Lo que acepta `t()`: las claves del sistema —con autocompletado— más las
 * que traiga la aplicación en su propio diccionario. El `string & {}` es el
 * truco que mantiene las sugerencias del editor sin cerrar el tipo.
 */
export type TranslationKey = MessageKey | (string & {});

/**
 * El diccionario propio de una aplicación, por idioma. Se pasa a
 * `<LocaleProvider messages={…}>` y se consulta antes que el del sistema, así
 * que una app puede sumar sus cadenas y pisar las que necesite.
 */
export type AppMessages = Partial<Record<LocaleId, Readonly<Record<string, string>>>>;

/**
 * Mete los parámetros en la cadena: `"{count} seleccionados"` + `{ count: 3 }`.
 * Un parámetro que no venga se deja tal cual en vez de imprimir "undefined":
 * un hueco visible se corrige; un "undefined" en pantalla se explica.
 */
function interpolate(message: string, params?: MessageParams): string {
  if (!params) return message;
  return message.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

/**
 * Busca la clave en el idioma pedido, luego en el recambio y por último en la
 * fuente. Con `count` distinto de 1 prueba antes la variante `_plural`.
 *
 * En cada idioma mira primero el diccionario de la aplicación y después el del
 * sistema: así una app puede traer sus propias cadenas —y, si le hace falta,
 * pisar una del sistema— sin tocar este paquete.
 */
function resolveMessage(
  locale: LocaleId,
  key: TranslationKey,
  app: AppMessages | undefined,
  params?: MessageParams
): string {
  const chain: LocaleId[] = [locale, FALLBACK_LOCALE, SOURCE_LOCALE];
  const count = params?.count;
  const wantsPlural = typeof count === "number" && count !== 1;

  for (const candidate of chain) {
    const catalogs = [app?.[candidate], MESSAGES[candidate]];
    for (const catalog of catalogs) {
      if (!catalog) continue;
      if (wantsPlural) {
        const plural = (catalog as Record<string, string>)[`${key}_plural`];
        if (plural) return plural;
      }
      const message = (catalog as Record<string, string>)[key];
      if (message) return message;
    }
  }
  // Ni en la fuente: la clave misma es mejor pista que una cadena vacía.
  return key;
}

/** El texto de una clave en un idioma, con su plural y sus parámetros. Sin React: lo usa también la app móvil. */
export function translate(locale: LocaleId, key: TranslationKey, app?: AppMessages, params?: MessageParams): string {
  return interpolate(resolveMessage(locale, key, app, params), params);
}
