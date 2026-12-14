import * as React from "react"
import { getChartTheme } from "./theme"
import { useThemeKey } from "./useThemeKey"
import type { Tone } from "@/lib/tone"

/** Los tonos que un gráfico puede pintar; `ai` queda fuera, como en `MetricCard`. */
export type ChartTone = Exclude<Tone, "ai">

export interface ChartPalette extends Readonly<Record<ChartTone, string>> {
  /** La escala del dorado de la marca, del más fuerte al más suave: para series que no significan nada por color. */
  gold: readonly string[]
  /** El color de un tono, o el paso de la escala dorada cuando la serie no tiene tono propio. */
  forTone: (tone: ChartTone | undefined, index: number) => string
}

/**
 * Los colores de serie del tema, resueltos al montar y cada vez que cambia el tema, y nombrados por
 * tono, más la escala dorada para lo que no significa nada por color (así las
 * métricas no se llenan de colores sueltos: un solo matiz y el rojo, aparte,
 * para lo que está mal). ECharts pinta en canvas y no entiende `var(--token)`, así que un
 * gráfico que quiera «el verde del sistema» lo pide de aquí.
 */
export function useChartPalette(): ChartPalette {
  const themeKey = useThemeKey()
  return React.useMemo(() => {
    const theme = getChartTheme()
    const palette = theme.tones
    // El ciclo sin el gris del final: solo los pasos del dorado.
    const gold = theme.color.slice(0, -1)
    return {
      ...palette,
      gold,
      forTone: (tone, index) => (tone ? palette[tone] : gold[index % gold.length]),
    }
    // `themeKey` no se lee: solo obliga a resolver los colores de nuevo al cambiar de tema.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeKey])
}
