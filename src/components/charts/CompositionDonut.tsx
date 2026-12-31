import * as React from "react"
import { useT } from "@/i18n"
import { Card } from "@/components/ui/card"
import { useCompactViewport } from "@/lib/viewport"
import { cn } from "@/lib/utils"
import { EChart } from "./EChart"
import { useChartClick } from "./useChartClick"
import { PanelHeading } from "./PanelHeading"
import { useChartPalette, type ChartTone } from "./useChartPalette"
import type { EChartsOption } from "./types"

export interface CompositionSlice {
  id: string
  label: string
  value: number
  /** El tono de la porción. Sin él, sale por posición del ciclo del tema. */
  tone?: ChartTone
}

export interface CompositionDonutProps {
  title: string
  description?: string
  slices: readonly CompositionSlice[]
  /**
   * Lo que va escrito en el centro del anillo. Por defecto es la suma de las
   * porciones formateada; se pasa cuando el total tiene otra unidad o nombre
   * («75 clientes» sobre un reparto de citas).
   */
  center?: { value: React.ReactNode; label?: string }
  /** Cómo se escribe cada valor de la leyenda; por defecto en es-ES. */
  formatValue?: (value: number) => string
  /** Añade el porcentaje sobre el total a cada fila de la leyenda. */
  showShare?: boolean
  /** Diámetro del anillo en píxeles. */
  size?: number
  /** Controles a la derecha del título. */
  actions?: React.ReactNode
  /** Qué decir cuando no hay porciones o todas valen cero. */
  emptyLabel?: string
  ariaLabel?: string
  /**
   * `card` (por defecto) es su propia tarjeta. `inset` quita la tarjeta para poner varios repartos dentro de un
   * mismo panel («Cómo reserva» y «Cómo paga» juntos), sin caja dentro de caja.
   */
  variant?: "card" | "inset"
  /**
   * Dónde va la leyenda. `auto` (por defecto): al lado del anillo y, si la tarjeta es más alta que eso (la estira
   * una gráfica vecina), debajo, para no dejar vacío el resto del alto. `side`: siempre al lado. `stacked`: siempre
   * debajo; el anillo arriba, centrado, y una fila por parte (nombre a la izquierda, valor y porcentaje a la
   * derecha) pegada al fondo de la tarjeta. En el teléfono, con más de cuatro partes va siempre debajo y en una columna.
   */
  layout?: "auto" | "side" | "stacked"
  /**
   * Tocar una porción —en el anillo o en la leyenda— para ver qué hay detrás: con él, cada fila de la leyenda es un
   * botón y la porción del anillo también responde.
   */
  onSliceClick?: (id: string) => void
  className?: string
}

/** Hasta cuántas partes la leyenda va en una columna; con más, en dos. */
const LEGEND_ONE_COLUMN_MAX = 4

const COMPACT_ROW = "-mx-1.5 flex w-full items-start gap-inline rounded-md px-1.5 py-0.5 text-left transition-colors duration-fast hover:bg-muted/60"

const defaultFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 })

/**
 * CompositionDonut
 *
 * El reparto de un total en pocas partes —cómo se pagó, en qué acabaron las
 * citas, por dónde entraron— como un anillo con el total escrito en el centro
 * y una leyenda al lado con cada parte, su valor y su porcentaje.
 *
 * Se diferencia de `DonutChart` en para qué sirve: aquel es un gráfico con
 * etiquetas sobre las porciones, para analizar; este es un panel de tablero
 * donde el dato es la leyenda y el anillo es contexto. Por eso el anillo va
 * mudo (sin etiquetas ni leyenda propia) y el texto lo pone el DOM, que sigue
 * al tema y a la densidad sin pasar por el canvas.
 *
 * @example
 * <CompositionDonut
 *   title="Citas"
 *   center={{ value: 75, label: "clientes" }}
 *   slices={[
 *     { id: "completed", label: "Completadas", value: 50, tone: "positive" },
 *     { id: "cancelled", label: "Canceladas", value: 19, tone: "negative" },
 *   ]}
 *   showShare
 * />
 */
/** El alto de cada fila de la leyenda debajo y el aire entre el anillo y ella, en píxeles: con eso se sabe si cabe. */
const STACKED_ROW = 37
const STACKED_GAP = 20
/** Hasta cuántas partes la leyenda de abajo va en filas a lo ancho; con más, en dos columnas (cada una, dos líneas). */
const STACKED_LIST_MAX = 3
const STACKED_GRID_ROW = 46

/** El alto que pide la forma con los datos abajo: el anillo, el aire y las filas (o las filas de la cuadrícula). */
const stackedHeight = (size: number, parts: number) =>
  size + STACKED_GAP + (parts <= STACKED_LIST_MAX ? parts * STACKED_ROW : Math.ceil(parts / 2) * STACKED_GRID_ROW)

/**
 * Con `auto`: si el alto libre del cuerpo de la tarjeta alcanza para el anillo y una fila por parte debajo. Mide con
 * `ResizeObserver`; una vez debajo, se queda mientras quepa (con la leyenda abajo el alto ya es el que pide).
 */
function useStackedFits(enabled: boolean, needed: number): [React.RefObject<HTMLDivElement | null>, boolean] {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [fits, setFits] = React.useState(false)
  React.useEffect(() => {
    const element = ref.current
    if (!enabled || !element || typeof ResizeObserver === "undefined") return
    const check = () => setFits(element.clientHeight >= needed)
    check()
    const observer = new ResizeObserver(check)
    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, needed])
  return [ref, enabled && fits]
}

/** Cuánto crece hacia afuera la porción bajo el ratón, en píxeles; el anillo deja ese aire libre. */
const EMPHASIS_GROW = 4

export function CompositionDonut({
  title,
  description,
  slices,
  center,
  formatValue = (value) => defaultFormatter.format(value),
  showShare = false,
  size = 136,
  actions,
  emptyLabel: emptyLabelProp,
  ariaLabel,
  variant = "card",
  layout = "auto",
  onSliceClick,
  className,
}: CompositionDonutProps) {
  const t = useT()
  const emptyLabel = emptyLabelProp ?? t("chart.noPeriodData")
  const palette = useChartPalette()
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const isEmpty = total <= 0
  const onChartReady = useChartClick(onSliceClick && !isEmpty ? (click) => slices[click.dataIndex] && onSliceClick(slices[click.dataIndex].id) : undefined)

  const option: EChartsOption = React.useMemo(
    () => ({
      /* El mismo tooltip que el resto de gráficas del tablero: pasar por una
         porción dice qué es, cuánto vale y qué parte del total. */
      tooltip: {
        trigger: "item",
        confine: true,
        formatter: (params: { name: string; value: number; percent: number; marker: string }) =>
          `${params.marker} ${params.name}<br/><b>${formatValue(params.value)}</b> · ${Math.round(params.percent)}%`,
      },
      series: [
        {
          type: "pie",
          // En píxeles y con margen: al pasar el ratón la porción crece `EMPHASIS_GROW` hacia afuera y, con el anillo
          // pegado al borde (100 %), se cortaba contra el lienzo.
          radius: [Math.round((size / 2 - EMPHASIS_GROW) * 0.89), size / 2 - EMPHASIS_GROW],
          center: ["50%", "50%"],
          silent: isEmpty,
          label: { show: false },
          labelLine: { show: false },
          // Los tramos van pegados: un anillo continuo se lee como un todo; con huecos parecía cortado.
          padAngle: 0,
          emphasis: { scale: true, scaleSize: EMPHASIS_GROW },
          data: isEmpty
            ? [{ value: 1, itemStyle: { color: palette.neutral, opacity: 0.12 } }]
            : slices
                .filter((slice) => slice.value > 0)
                .map((slice, index) => ({
                  name: slice.label,
                  value: slice.value,
                  itemStyle: { color: palette.forTone(slice.tone, index), borderRadius: 0 },
                })),
        },
      ],
    }),
    [slices, isEmpty, palette, formatValue, size]
  )

  const Root = variant === "card" ? Card : "section"
  const [bodyRef, autoStacked] = useStackedFits(layout === "auto" && !isEmpty, stackedHeight(size, slices.length))
  // En el teléfono, más de cuatro partes al lado del anillo cortaban los nombres: van debajo, una por fila.
  const phoneList = useCompactViewport() && slices.length > LEGEND_ONE_COLUMN_MAX
  const stacked = layout === "stacked" || autoStacked || phoneList
  const shareOf = (slice: CompositionSlice) => Math.round((slice.value / total) * 100)
  /** Una parte en dos líneas —nombre arriba, valor y porcentaje abajo—: la leyenda al lado y la cuadrícula de abajo. */
  const compactItem = (slice: CompositionSlice, index: number) => (
    <>
      <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: palette.forTone(slice.tone, index) }} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-xs text-text-secondary">{slice.label}</span>
        <span className="text-sm">
          <span className="font-semibold tabular-nums text-text-primary">{formatValue(slice.value)}</span>
          {showShare && <span className="text-xs tabular-nums text-text-muted"> · {shareOf(slice)}%</span>}
        </span>
      </span>
    </>
  )
  /** Una fila de la leyenda: botón si se puede tocar la porción, si no un bloque con el mismo aspecto. */
  const legendRow = (slice: CompositionSlice, rowClass: string, content: React.ReactNode) => {
    const share = `${slice.label}: ${formatValue(slice.value)} · ${shareOf(slice)}%`
    return onSliceClick ? (
      <button type="button" title={share} className={cn(rowClass, "pointer-coarse:min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50")} onClick={() => onSliceClick(slice.id)}>
        {content}
      </button>
    ) : (
      <div title={share} className={rowClass}>
        {content}
      </div>
    )
  }
  const summary = slices.map((slice) => `${slice.label}: ${formatValue(slice.value)}`).join(", ")
  const centerValue = center?.value ?? formatValue(total)
  // Una cifra larga («US$ 14.641») no cabe al tamaño de un «75»: baja un paso.
  const centerIsLong = typeof centerValue === "string" && centerValue.length > 6

  return (
    <Root className={cn("flex flex-col gap-stack", variant === "card" && "p-card", className)}>
      <PanelHeading title={title} description={description} actions={actions} />

      <div ref={bodyRef} className={cn("flex-1", stacked ? "flex flex-col items-center gap-stack" : "flex flex-wrap content-start items-center gap-stack")}>
        <div
          role="img"
          aria-label={ariaLabel ?? `${title}: ${isEmpty ? emptyLabel : summary}`}
          className="relative shrink-0"
          style={{ width: size, height: size }}
        >
          <EChart option={option} height={size} onChartReady={onChartReady} />
          {/* El centro no captura el ratón: el hueco del anillo deja pasar el
              hover a las porciones que quedan debajo. */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
            <span
              className={cn(
                "max-w-full truncate font-extrabold leading-none tracking-tight tabular-nums text-text-primary",
                centerIsLong ? "text-sm" : stacked ? "text-3xl" : "text-xl"
              )}
            >
              {centerValue}
            </span>
            {center?.label && <span className="mt-1 text-caption font-medium text-text-muted">{center.label}</span>}
          </div>
        </div>

        {isEmpty ? (
          <p className="text-sm text-text-muted">{emptyLabel}</p>
        ) : stacked && !phoneList && slices.length > STACKED_LIST_MAX ? (
          /* Con muchas partes, debajo en dos columnas: en filas a lo ancho no cabían en el alto de la tarjeta. */
          <ul className="mt-auto grid w-full grid-cols-2 gap-x-3 gap-y-2" aria-hidden={onSliceClick ? undefined : true}>
            {slices.map((slice, index) => (
              <li key={slice.id}>{legendRow(slice, COMPACT_ROW, compactItem(slice, index))}</li>
            ))}
          </ul>
        ) : stacked ? (
          /* Debajo, una fila por parte que ocupa el ancho: el nombre a la izquierda y la cifra a la derecha, con una
             línea entre filas. Va al fondo de la tarjeta para que el alto no quede vacío. */
          <ul className="mt-auto flex w-full flex-col divide-y divide-border/60" aria-hidden={onSliceClick ? undefined : true}>
            {slices.map((slice, index) => (
              <li key={slice.id}>
                {legendRow(
                  slice,
                  "flex w-full items-center gap-inline rounded-md px-1.5 py-2 text-left transition-colors duration-fast hover:bg-muted/60",
                  <>
                    <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: palette.forTone(slice.tone, index) }} />
                    <span className="min-w-0 flex-1 truncate text-sm text-text-secondary">{slice.label}</span>
                    <span className="text-sm font-semibold tabular-nums text-text-primary">{formatValue(slice.value)}</span>
                    {showShare && <span className="w-10 text-right text-xs tabular-nums text-text-muted">{shareOf(slice)}%</span>}
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          /* Dos líneas por porción —nombre arriba, valor y porcentaje abajo—
             para que la leyenda quepa al lado del anillo en una tarjeta de
             tercio de fila sin truncar las cifras. */
          /* Con más de cuatro partes la leyenda va en dos columnas: en una sola estiraba la tarjeta. */
          <ul className={cn("min-w-[7rem] flex-1", slices.length > LEGEND_ONE_COLUMN_MAX ? "grid grid-cols-2 gap-x-3 gap-y-2" : "flex flex-col gap-2")} aria-hidden={onSliceClick ? undefined : true}>
            {slices.map((slice, index) => (
              <li key={slice.id}>
                {legendRow(
                  slice,
                  COMPACT_ROW,
                  compactItem(slice, index)
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Root>
  )
}
