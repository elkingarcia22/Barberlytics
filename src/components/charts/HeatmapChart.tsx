import * as React from "react"
import { useT } from "@/i18n"
import { useCompactViewport } from "@/lib/viewport"
import { ChartCard } from "./ChartCard"
import { brandScale } from "./theme"
import type { EChartsOption, EChartsInstance } from "./types"
import { useThemeKey } from "./useThemeKey"

export interface HeatmapDatum {
  /** X-axis label */
  x: string
  /** Y-axis label */
  y: string
  /** Numeric value for intensity */
  value: number
}

export interface HeatmapChartProps {
  /** Chart title — required for accessible header */
  title: string
  /** Optional subtitle */
  description?: string
  /** X-axis labels */
  xLabels: string[]
  /** Y-axis labels */
  yLabels: string[]
  /** Data array: { x, y, value } */
  data: HeatmapDatum[]
  /** Series name for the chart */
  seriesName?: string
  /** Minimum value for the scale. Auto-detected if omitted. */
  min?: number
  /** Maximum value for the scale. Auto-detected if omitted. */
  max?: number
  /** Chart height in px or CSS string. Defaults to 300. */
  height?: number | string
  /** Loading state */
  loading?: boolean
  /** Empty state */
  empty?: boolean
  /** Error message string */
  error?: string | null
  /** Accessible label for the chart region */
  ariaLabel?: string
  /** Screen-reader-only data summary */
  summary?: React.ReactNode
  /** Right-aligned header actions */
  actions?: React.ReactNode
  /** Filter controls slot */
  filters?: React.ReactNode
  /** Footer content */
  footer?: React.ReactNode
  /** Optional CSS classes */
  className?: string
  /** Callback when chart instance is ready */
  onChartReady?: (instance: EChartsInstance) => void
}

/** Lo que ocupa una letra del eje y lo que queda para la rejilla en un teléfono de 375, en px. */
const LETTER_WIDTH = 6
const COMPACT_PLOT_WIDTH = 190

/**
 * HeatmapChart
 *
 * Preset for Apache ECharts heatmap visualizations.
 * Used for density analysis, pattern detection, and two-dimensional correlations.
 *
 * Renders a heatmap with discrete color scale (5 intensity levels).
 * Uses ChartCard for structural layout (header, meta, actions, filters).
 * Delegates ECharts rendering to the ChartCard → ChartShell → EChart pipeline.
 *
 * Color scale is automatically resolved from Thema theme tokens at runtime,
 * ensuring proper light/dark mode support without hardcoded HEX values.
 *
 * @example
 * <HeatmapChart
 *   title="Actividad por Zona Horaria"
 *   xLabels={["Lunes", "Martes", "Miércoles"]}
 *   yLabels={["00:00-06:00", "06:00-12:00", "12:00-18:00", "18:00-24:00"]}
 *   data={[
 *     { x: "Lunes", y: "00:00-06:00", value: 23 },
 *     { x: "Lunes", y: "06:00-12:00", value: 45 },
 *     ...
 *   ]}
 *   min={0}
 *   max={100}
 *   height={300}
 * />
 */
export function HeatmapChart({
  title,
  description,
  xLabels,
  yLabels,
  data,
  seriesName: seriesNameProp,
  min,
  max,
  height = 300,
  loading = false,
  empty = false,
  error = null,
  ariaLabel,
  summary,
  actions,
  filters,
  footer,
  className,
  onChartReady,
}: HeatmapChartProps) {
  const t = useT()
  const seriesName = seriesNameProp ?? t("chart.value")
  const isCompact = useCompactViewport()
  // En el teléfono, unos nombres de columna largos se montaban unos sobre otros: se inclinan y se leen todos.
  const isTight = isCompact && xLabels.some((label) => label.length * LETTER_WIDTH > COMPACT_PLOT_WIDTH / xLabels.length)

  // Build ECharts option
  const themeKey = useThemeKey()
  const option: EChartsOption = React.useMemo(() => {
    if (!data || data.length === 0) {
      return {}
    }

    // Auto-detect min/max if not provided
    const values = data.map((d) => d.value)
    const calculatedMin = min ?? Math.min(...values)
    const calculatedMax = max ?? Math.max(...values)

    // Transform data to ECharts heatmap format: [x, y, value]
    const heatmapData = data.map((d) => {
      const xIndex = xLabels.indexOf(d.x)
      const yIndex = yLabels.indexOf(d.y)
      return [xIndex, yIndex, d.value]
    })

    // Resolve semantic status colors from theme for 5-level intensity scale
    // Uses dynamic getComputedStyle to avoid HEX hardcoding
    const getThemeColor = (cssVar: string): string => {
      try {
        const computed = getComputedStyle(document.documentElement)
        const value = computed.getPropertyValue(cssVar).trim()
        return value || "rgba(100, 100, 100, 0.5)"
      } catch {
        return "rgba(100, 100, 100, 0.5)"
      }
    }

    const textSecondary = getThemeColor("--color-text-secondary")
    const textPrimary = getThemeColor("--color-text-primary")
    const borderColor = getThemeColor("--color-border")
    const surfaceColor = getThemeColor("--color-surface")

    // De poco a mucho en un solo matiz: la marca mezclada con la superficie en cinco niveles (sin verde ni rojo,
    // que dirían «bien» o «mal» donde solo hay «más» o «menos»).
    const colorScale = brandScale()

    return {
      tooltip: {
        trigger: "item",
        confine: true,
        textStyle: {
          color: textPrimary,
          fontSize: 12,
        },
        backgroundColor: surfaceColor,
        borderColor: borderColor,
        borderWidth: 1,
        formatter: (params: { value?: [number, number, number] }) => {
          if (params.value === undefined) return ""
          const [xIdx, yIdx, value] = params.value
          const xLabel = xLabels[xIdx] || ""
          const yLabel = yLabels[yIdx] || ""
          return `${xLabel} × ${yLabel}<br/>${seriesName}: <strong>${value}</strong>`
        },
      },
      grid: {
        top: 8,
        right: 8,
        bottom: 8,
        left: 8,
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: xLabels,
        boundaryGap: true,
        axisLabel: {
          interval: 0,
          rotate: isTight ? 45 : 0,
          color: textSecondary,
          fontSize: 12,
        },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis: {
        type: "category",
        data: yLabels,
        boundaryGap: true,
        axisLabel: {
          interval: 0,
          color: textSecondary,
          fontSize: 12,
        },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      visualMap: {
        // La escala se lee en el tooltip y en la leyenda de quien la use: sin la barra lateral que se comía el ancho.
        show: false,
        min: calculatedMin,
        max: calculatedMax,
        inRange: {
          color: colorScale,
        },
        text: ["Alto", "Bajo"],
        textStyle: {
          color: textSecondary,
          fontSize: 12,
        },
        dimension: 2,
        seriesIndex: 0,
        orient: "vertical",
        right: 10,
        top: "center",
      },
      series: [
        {
          name: seriesName,
          type: "heatmap",
          data: heatmapData,
          label: {
            show: false,
          },
          // Celdas redondeadas separadas por el color de la tarjeta: se leen como fichas, no como una cuadrícula.
          itemStyle: {
            borderColor: surfaceColor,
            borderWidth: 3,
            borderRadius: 6,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.2)",
              borderWidth: 1,
              borderColor: textPrimary,
            },
          },
        },
      ],
    }
    // `themeKey`: la escala sale del color del tema, que se vuelve a leer al cambiar de tema.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, xLabels, yLabels, seriesName, min, max, themeKey, isTight])

  return (
    <ChartCard
      title={title}
      description={description}
      option={option}
      height={height}
      loading={loading}
      loadingShape="grid"
      empty={empty}
      error={error}
      ariaLabel={ariaLabel ?? title}
      summary={summary}
      actions={actions}
      filters={filters}
      footer={footer}
      className={className}
      onChartReady={onChartReady}
    />
  )
}
