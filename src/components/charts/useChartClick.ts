import * as React from "react"
import type { EChartsInstance } from "./types"

/** Lo que trae un clic sobre una parte de la gráfica: su posición en la serie y su nombre. */
export interface ChartClick {
  dataIndex: number
  name: string
  /** En el mapa de calor, `[x, y, valor]`. */
  value: unknown
}

/**
 * Escuchar el clic sobre las partes de una gráfica (una barra, una porción, una celda) sin volver a montarla: devuelve
 * el `onChartReady` que se le pasa a la gráfica y siempre llama a la última versión de `onClick` (ECharts ya pone la mano
 * sobre las partes de una serie).
 */
export function useChartClick(onClick: ((click: ChartClick) => void) | undefined): ((instance: EChartsInstance) => void) | undefined {
  const ref = React.useRef(onClick)
  React.useEffect(() => {
    ref.current = onClick
  }, [onClick])
  const enabled = onClick !== undefined
  return React.useMemo(
    () =>
      enabled
        ? (instance: EChartsInstance) => {
            instance.off("click")
            instance.on("click", (params: unknown) => {
              const { dataIndex, name, value } = params as { dataIndex: number; name: string; value: unknown }
              ref.current?.({ dataIndex, name, value })
            })
          }
        : undefined,
    [enabled]
  )
}
