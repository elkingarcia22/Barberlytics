import * as React from "react"
import echarts from "./registerECharts"
import type { EChartsInstance, EChartProps } from "./types"
import { getChartTheme } from "./theme"
import { useThemeKey } from "./useThemeKey"
import { chartMotion } from "./motion"
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"
import { SkeletonChartArea, type SkeletonChartShape } from "@/components/feedback/Skeletons"

/** ECharts anima barras, líneas y porciones, pero pinta las celdas de un mapa de golpe: ese entra con un fundido. */
const isHeatmap = (option: EChartProps["option"]): boolean =>
  Array.isArray(option.series) && option.series.some((series: { type?: string }) => series.type === "heatmap")

/**
 * EChart
 *
 * Core Thema wrapper for Apache ECharts.
 * Handles lifecycle (init, dispose), responsiveness (resize), and theming.
 *
 * The chart container div is always present in the DOM so that ECharts
 * initializes exactly once on mount regardless of the initial loading or
 * empty state. Loading and empty states are rendered as absolute overlays,
 * avoiding the lifecycle bug where chartRef.current would be null on init.
 *
 * La gráfica entra animada y vuelve a hacerlo al cambiar los datos; con «reducir movimiento» sale quieta.
 *
 * @example
 * <EChart option={{ ... }} height={400} />
 */
export function EChart({
  option,
  height = 300,
  loading = false,
  loadingShape = "bar",
  empty = false,
  className,
  style,
  onChartReady,
}: EChartProps & { loadingShape?: SkeletonChartShape }) {
  const t = useT()
  const chartRef = React.useRef<HTMLDivElement>(null)
  const instanceRef = React.useRef<EChartsInstance | null>(null)

  /** La opción vigente, para rehacer la gráfica con ella cuando cambia el tema sin depender de cada cambio de opción. */
  const optionRef = React.useRef(option)
  React.useEffect(() => {
    optionRef.current = option
  }, [option])

  // Lo último de `onChartReady`, para volver a conectarlo cuando la gráfica se rehace con otro tema.
  const readyRef = React.useRef(onChartReady)
  React.useEffect(() => {
    readyRef.current = onChartReady
  }, [onChartReady])

  /**
   * Crea la gráfica con los colores del tema y la rehace cada vez que el tema cambia (preset, colores propios o
   * claro/oscuro). Las series sin color propio toman el del tema al crearse; actualizarlo encima no siempre las
   * repinta, así que se rehace entera con la opción vigente.
   * chartRef.current siempre existe: el lienzo está en el DOM aunque se muestre la carga o el vacío.
   */
  const themeKey = useThemeKey()
  React.useEffect(() => {
    if (!chartRef.current) return

    echarts.getInstanceByDom(chartRef.current)?.dispose()
    const instance = echarts.init(chartRef.current, getChartTheme())
    instanceRef.current = instance

    instance.setOption({ ...chartMotion(), ...optionRef.current })
    readyRef.current?.(instance)

    return () => {
      instance.dispose()
      instanceRef.current = null
    }
  }, [themeKey])

  /**
   * Sync options when they change.
   * Skipped during loading/empty to avoid rendering while the chart is hidden.
   * Also runs when loading/empty change to false, refreshing the chart with
   * the current option as soon as the canvas becomes visible.
   */
  React.useEffect(() => {
    if (instanceRef.current && !loading && !empty) {
      instanceRef.current.setOption({ ...chartMotion(), ...option }, true)
    }
  }, [option, loading, empty])

  /**
   * Responsive resize.
   * ResizeObserver watches the chart container; window resize is a fallback.
   * Both are cleaned up on unmount to prevent memory leaks.
   */
  React.useEffect(() => {
    const handleResize = () => {
      instanceRef.current?.resize()
    }

    const resizeObserver = new ResizeObserver(handleResize)
    if (chartRef.current) {
      resizeObserver.observe(chartRef.current)
    }

    window.addEventListener("resize", handleResize)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  const isShown = !loading && !empty

  return (
    <div
      className={cn("relative w-full", className)}
      style={{ ...style, height }}
    >
      {/**
       * Chart canvas — always in the DOM.
       * Hidden via visibility (not display:none) so the container retains
       * its dimensions and ResizeObserver continues to work correctly.
       */}
      <div
        ref={chartRef}
        className={cn("w-full h-full", isShown && isHeatmap(option) && "animate-in fade-in-0 duration-slow motion-reduce:animate-none")}
        style={{ visibility: loading || empty ? 'hidden' : 'visible' }}
      />

      {loading && (
        <div className="absolute inset-0" role="status" aria-busy="true">
          <SkeletonChartArea shape={loadingShape} height="100%" />
        </div>
      )}

      {/*
        Vacío en línea, no el `EmptyState` de tarjeta: el gráfico ya vive
        dentro de una card y anidar otra obliga a anular su padding (`p-0`),
        con lo que el texto acaba pegado al borde en alturas pequeñas. Esta
        versión tiene sus propias márgenes y comparte forma con el estado de
        error de ChartShell.
      */}
      {empty && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-card text-center">
          <span className="text-sm font-semibold text-text-primary">{t("chart.noData")}</span>
          <span className="max-w-[38ch] text-xs text-text-secondary">
            {t("chart.noDataHint")}
          </span>
        </div>
      )}
    </div>
  )
}
