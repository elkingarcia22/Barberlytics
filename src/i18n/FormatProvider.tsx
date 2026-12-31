import * as React from "react";
import { LocaleContext, useLocale, type LocaleContextValue, type WeekStartsOn } from "./localeContext";

/**
 * Cómo escribe las horas y por qué día empieza la semana el negocio, encima del idioma activo.
 *
 * La hora viaja en la propia etiqueta BCP 47 (`es-CO-u-hc-h23`): todo lo que ya le pasa `current.intl` a
 * `Intl.DateTimeFormat` pasa a 24 horas sin enterarse. Con `12h` queda la del idioma, que ya es de 12.
 */
export interface FormatProviderProps {
  children: React.ReactNode;
  timeFormat?: "12h" | "24h";
  weekStartsOn?: WeekStartsOn;
}

export function FormatProvider({ children, timeFormat = "12h", weekStartsOn }: FormatProviderProps) {
  const base = useLocale();
  const language = base.current;
  const value = React.useMemo<LocaleContextValue>(() => {
    const intl = timeFormat === "24h" ? `${language.intl}-u-hc-h23` : language.intl;
    return {
      ...base,
      current: { ...language, intl },
      formatDate: (date, options) => new Intl.DateTimeFormat(intl, options).format(date),
      weekStartsOn: weekStartsOn ?? base.weekStartsOn,
    };
  }, [base, language, timeFormat, weekStartsOn]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
