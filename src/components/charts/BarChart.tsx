import * as React from "react"
import { useT } from "@/i18n"
import { useCompactViewport } from "@/lib/viewport"
import { ChartCard } from "./ChartCard"
import type { EChartsOption, EChartsInstance } from "./types"

export interface BarChartData {
  /** Category label */
  label: string
  /** Numeric value */
  value: number
}

export interface BarChartProps {
  /** Chart title — required for accessible header */
  title: string
  /** Optional subtitle */
  description?: string
  /** Data array: { label, value } */
  data: BarChartData[]
  /** Series name for the chart */
  seriesName?: string
  /** Chart height in px or CSS string. Defaults to 300. */
  height?: number | string
  /** Whether to show horizontal bars. Defaults to false (vertical). */
  horizontal?: boolean
  /** Whether to stack multiple series. Defaults to false. */
  stacked?: boolean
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

/** Desde cuántas letras un nombre ya no cabe bajo su columna en un teléfono. */
const LONG_LABEL = 9
/** Lo que se reserva para los nombres de una barra tumbada en pantalla chica; más largo, salta de línea. */
const COMPACT_LABEL_WIDTH = 110

/**
 * BarChart
 *
 * Preset for Apache ECharts bar visualizations.
 * Supports vertical and horizontal bars, stacking, and all standard chart states.
 *
 * Uses ChartCard for structural layout (header, meta, actions, filters).
 * Delegates ECharts rendering to the ChartCard → ChartShell → EChart pipeline.
 *
 * @example
 * <BarChart
 *   title="Sales by Region"
 *   data={[
 *     { label: "North", value: 420 },
 *     { label: "South", value: 310 },
 *     { label: "East", value: 250 },
 *   ]}
 *   seriesName="Revenue"
 *   height={300}
 * />
 */
export function BarChart({
  title,
  description,
  data,
  seriesName: seriesNameProp,
  height = 300,
  horizontal = false,
  stacked = false,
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
}: BarChartProps) {
  const t = useT()
  const seriesName = seriesNameProp ?? t("chart.value")
  const isCompact = useCompactViewport()
  // En el teléfono, unas columnas con nombres largos se quedan sin la mitad de los nombres: se tumban y se leen todos.
  const isLying = horizontal || (isCompact && (data?.some((d) => d.label.length > LONG_LABEL) ?? false))

  // Build ECharts option
  const option: EChartsOption = React.useMemo(() => {
    if (!data || data.length === 0) {
      return {}
    }

    const labels = data.map((d) => d.label)
    const values = data.map((d) => d.value)

    if (isLying) {
      // Horizontal bar: swap axes
      return {
        xAxis: { type: "value", ...(isCompact && { splitNumber: 3, axisLabel: { hideOverlap: true } }) },
        yAxis: {
          type: "category",
          data: labels,
          // Tumbadas por nosotros, en el orden en que venían: de arriba abajo.
          inverse: !horizontal,
          ...(isCompact && { axisLabel: { interval: 0, width: COMPACT_LABEL_WIDTH, overflow: "break" as const } }),
        },
        series: [
          {
            data: values,
            type: "bar",
            name: seriesName,
            stack: stacked ? "total" : undefined,
          },
        ],
      }
    } else {
      // Vertical bar (default)
      return {
        xAxis: { type: "category", data: labels },
        yAxis: { type: "value" },
        series: [
          {
            data: values,
            type: "bar",
            name: seriesName,
            stack: stacked ? "total" : undefined,
          },
        ],
      }
    }
  }, [data, seriesName, horizontal, isLying, isCompact, stacked])

  return (
    <ChartCard
      title={title}
      description={description}
      option={option}
      height={height}
      loading={loading}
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
