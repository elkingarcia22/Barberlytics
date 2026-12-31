import * as React from "react";
import type { LocaleId, LocaleOption } from "./locales";
import type { MessageParams, TranslationKey } from "./translate";
// Sin ciclo en tiempo de ejecución: `createLocaleValue` solo importa tipos de
// este archivo, y los tipos se borran al compilar.
import { DEFAULT_LOCALE_VALUE } from "./createLocaleValue";

export type { AppMessages, MessageParams, TranslationKey } from "./translate";

/**
 * Diccionarios que se traen cuando hacen falta, en vez de viajar todos con la app: el de un idioma
 * pesa cientos de KB y casi nadie usa más de uno. `peek` dice si ya está (sin pedirlo); `load` lo trae.
 */
export interface MessageLoader {
  peek: (locale: LocaleId) => Readonly<Record<string, string>> | undefined;
  load: (locale: LocaleId) => Promise<unknown>;
}

/** 0, domingo; 1, lunes. */
export type WeekStartsOn = 0 | 1;

export interface LocaleContextValue {
  /** Idioma activo. */
  locale: LocaleId;
  setLocale: (locale: LocaleId) => void;
  /** Los idiomas que el sistema ofrece. */
  locales: readonly LocaleOption[];
  /** La ficha del idioma activo (nombre, etiqueta BCP 47). */
  current: LocaleOption;
  /**
   * Traduce una clave. Si el idioma activo no la tiene, cae al inglés y luego
   * al español, así que siempre devuelve texto legible, nunca la clave cruda.
   */
  t: (key: TranslationKey, params?: MessageParams) => string;
  /** Números con la convención del idioma activo (1.284 en español, 1,284 en inglés). */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** Fechas con la convención del idioma activo. */
  formatDate: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  /** "hace 3 días" / "3 days ago", sin tabla de traducciones propia. */
  formatRelativeTime: (value: number, unit: Intl.RelativeTimeFormatUnit) => string;
  /** Por qué día empieza la semana, si el negocio lo eligió (`FormatProvider`). Sin él, cada pieza usa el suyo. */
  weekStartsOn?: WeekStartsOn;
}

export const LocaleContext = React.createContext<LocaleContextValue | null>(null);

/**
 * El idioma activo. Sin `LocaleProvider` arriba devuelve el idioma fuente en
 * vez de lanzar: una pieza del sistema montada suelta tiene que seguir
 * pintándose (ver `DEFAULT_LOCALE_VALUE`).
 */
export function useLocale(): LocaleContextValue {
  return React.useContext(LocaleContext) ?? DEFAULT_LOCALE_VALUE;
}

/**
 * Atajo para el caso normal: solo traducir.
 *
 * ```tsx
 * const t = useT();
 * <Button>{t("common.cancel")}</Button>
 * ```
 */
export function useT(): LocaleContextValue["t"] {
  return useLocale().t;
}
