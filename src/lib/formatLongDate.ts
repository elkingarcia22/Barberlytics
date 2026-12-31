import { format, type Locale } from "date-fns";

/**
 * `format` de date-fns para una fecha dicha entera («martes 15 de septiembre»). El «de» es del español: en otro
 * idioma se quita, y queda «Tuesday 15 September» en vez de «Tuesday 15 de September».
 */
export function formatLongDate(date: Date | number, pattern: string, { locale }: { locale?: Locale }): string {
  const isSpanish = !locale || locale.code.startsWith("es");
  return format(date, isSpanish ? pattern : pattern.replaceAll(" 'de' ", " "), { locale });
}
