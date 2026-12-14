import * as React from "react"
import * as echarts from "echarts/core"
import { GaugeChart } from "echarts/charts"
import { EChart } from "./EChart"
import { getChartTheme } from "./theme"
import { useThemeKey } from "./useThemeKey"
import type { EChartsOption } from "./types"

/**
 * Los dos gráficos diminutos que acompañan a una `MetricCard`.
 *
 * Son el `DonutChart` y un medidor reducidos a su serie: sin cabecera, sin
 * leyenda y sin etiquetas, porque el número ya está escrito al lado en la
 * tarjeta. Viven en el sistema y no en la ficha de la documentación porque
 * cualquier pantalla con una fila de indicadores los necesita igual, y dos
 * copias del mismo `option` se separan al primer ajuste.
 *
 * `registerECharts` solo registra lo que el sistema usa de serie; el medidor
 * se registra aquí, al importarse, porque el registro de `echarts/core` es
 * global y así no carga para quien nunca pinta uno.
 */
echarts.use([GaugeChart])

/** Los cinco colores de serie del tema, resueltos al montar y otra vez al cambiar de tema. */
function usePalette() {
  const themeKey = useThemeKey()
  return React.useMemo(() => {
    return getChartTheme().tones
    // `themeKey` no se lee: solo obliga a resolver los colores de nuevo al cambiar de tema.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeKey])
}

export interface MetricRingProps {
  /** De 0 a 100: cuánto del círculo se llena. */
  value: number
  /** El color del tramo lleno (por defecto, el de la marca del tema); el resto queda en neutro al 16 %. */
  color?: string
  /** Qué representa el anillo, para quien no lo ve. */
  ariaLabel: string
  /** El valor escrito en el centro («69 %»): sin él el anillo queda vacío y no se lee de un vistazo. */
  label?: string
}

/** Un reparto sobre el total, dibujado como cuánto del círculo llena, con su cifra en el centro. */
export function MetricRing({ value, color: colorProp, ariaLabel, label }: MetricRingProps) {
  const palette = usePalette()
  const color = colorProp ?? palette.brand
  const option: EChartsOption = React.useMemo(
    () => ({
      series: [
        {
          type: "pie",
          // Un trazo fino (≈3 px a 48 px) con extremos redondos: se lee como un indicador, no como una rosca.
          radius: ["88%", "100%"],
          center: ["50%", "50%"],
          silent: true,
          label: { show: false },
          labelLine: { show: false },
          data: [
            { value, itemStyle: { color, borderRadius: 999 } },
            { value: Math.max(0, 100 - value), itemStyle: { color: palette.neutral, opacity: 0.12 } },
          ],
        },
      ],
    }),
    [value, color, palette.neutral]
  )

  return (
    <div role="img" aria-label={ariaLabel} className="relative size-12">
      <EChart option={option} height={48} />
      {label && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums text-text-primary">
          {label}
        </span>
      )}
    </div>
  )
}

export interface MetricDialProps {
  /** De 0 a 100. Bajo 50 es riesgo, hasta 80 en camino, por encima en meta. */
  value: number
  ariaLabel: string
}

/**
 * Un 0–100 por zonas: riesgo, en camino y en meta. La aguja toma el color de
 * la banda en la que cae, así que el tono lo decide el propio dato.
 */
export function MetricDial({ value, ariaLabel }: MetricDialProps) {
  const palette = usePalette()
  const option: EChartsOption = React.useMemo(
    () => ({
      series: [
        {
          type: "gauge",
          min: 0,
          max: 100,
          startAngle: 200,
          endAngle: -20,
          radius: "100%",
          center: ["50%", "78%"],
          axisLine: {
            roundCap: true,
            lineStyle: {
              width: 3.5,
              color: [
                [0.5, palette.negative],
                [0.8, palette.warning],
                [1, palette.positive],
              ],
            },
          },
          pointer: { show: true, length: "56%", width: 2, itemStyle: { color: "auto" } },
          anchor: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: { show: false },
          detail: { show: false },
          data: [{ value }],
        },
      ],
    }),
    [value, palette.negative, palette.positive, palette.warning]
  )

  return (
    <div role="img" aria-label={ariaLabel} className="h-14 w-20">
      <EChart option={option} height={56} />
    </div>
  )
}
