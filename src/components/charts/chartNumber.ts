/**
 * Las cifras de los ejes y los globos, con los separadores del idioma activo (`<html lang>`). ECharts escribe «7,000»
 * en cualquier idioma, y en español eso se lee «siete».
 */
export function chartNumber(value: number, locale = typeof document === "undefined" ? "" : document.documentElement.lang): string {
  return new Intl.NumberFormat(locale || "es-CO", { maximumFractionDigits: 2, useGrouping: true }).format(value)
}
