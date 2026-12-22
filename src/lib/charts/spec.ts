/**
 * Lo que dice una gráfica, sin cómo se dibuja (ola F, decisión 3). La app la pinta en SVG; en la web la leerá ECharts
 * cuando un módulo llegue al teléfono. Una sola escala a propósito: dos medidas distintas son dos gráficas.
 */
export type ChartTone = "brand" | "positive" | "warning" | "negative" | "neutral"

export interface ChartSeries {
  id: string
  /** «Ventas», «Citas». */
  label: string
  kind: "bar" | "line" | "area"
  /** Uno por categoría. `null` es sin dato (cerrado), no cero. */
  values: readonly (number | null)[]
  /** Solo si el color significa algo; sin él, un paso de la escala dorada. */
  tone?: ChartTone
}

export interface ChartSpec {
  /** Cortas: «Lun», «Sem 1», «Ene». */
  categories: readonly string[]
  /** Dos como máximo en el teléfono. */
  series: readonly ChartSeries[]
  /** Las barras, una sobre otra en vez de lado a lado. */
  stacked?: boolean
  /** La frase que dice qué pasó: «Las ventas subieron 12 %». Se ve y la lee el lector. */
  summary: string
  /** Cómo se escribe cada valor; por defecto, con punto de miles. */
  formatValue?: (value: number) => string
}
