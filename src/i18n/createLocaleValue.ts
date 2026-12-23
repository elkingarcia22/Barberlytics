import { SOURCE_LOCALE, LOCALES, findLocale, type LocaleId } from "./locales";
import type { LocaleContextValue } from "./localeContext";
import { translate, type AppMessages } from "./translate";

/**
 * El valor del contexto para un idioma, con sus traducciones y sus formatos.
 * `app` es el diccionario propio de la aplicación, si lo trae.
 */
export function createLocaleValue(
  locale: LocaleId,
  setLocale: (locale: LocaleId) => void,
  app?: AppMessages
): LocaleContextValue {
  const current = findLocale(locale);
  const tag = current.intl;
  return {
    locale,
    setLocale,
    locales: LOCALES,
    current,
    t: (key, params) => translate(locale, key, app, params),
    formatNumber: (value, options) => new Intl.NumberFormat(tag, options).format(value),
    formatDate: (value, options) => new Intl.DateTimeFormat(tag, options).format(value),
    formatRelativeTime: (value, unit) =>
      new Intl.RelativeTimeFormat(tag, { numeric: "auto" }).format(value, unit),
  };
}

/**
 * El idioma que se usa cuando nadie montó un `LocaleProvider`.
 *
 * A diferencia de `useTheme`, esto **no** lanza: un componente del sistema
 * suelto —en una prueba, en un playground, en una app que todavía no montó el
 * proveedor— tiene que seguir pintándose. Sin tokens de color un componente no
 * se ve; sin idioma sí, y en la lengua fuente. Cambiar de idioma es lo único
 * que no hace nada sin proveedor, porque no hay dónde guardarlo.
 */
export const DEFAULT_LOCALE_VALUE: LocaleContextValue = createLocaleValue(SOURCE_LOCALE, () => {
  /* sin proveedor no hay estado que mover */
});
