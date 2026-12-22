import * as React from "react"
import { cn } from "@/lib/utils"

export interface ChartLegendItem {
  id: string
  label: string
  /** El mismo color de su parte en la gráfica. */
  color: string
  /** La cifra ya escrita: «72 %», «14». */
  value?: React.ReactNode
  /** Lo que la completa: de cuántos, qué parte es. */
  hint?: React.ReactNode
  /** Sin nada detrás: se lee, pero no se toca. */
  disabled?: boolean
}

export interface ChartLegendProps {
  items: readonly ChartLegendItem[]
  /** `inline`: en una línea, debajo de la gráfica. `stacked`: en columna al lado, con la cifra debajo del nombre. */
  layout?: "inline" | "stacked"
  align?: "start" | "center" | "end"
  /** La parte destacada, la misma que se le pasa a la gráfica. */
  focusId?: string | null
  onFocusChange?: (id: string | null) => void
  /** Al tocar una parte: abrir su detalle o filtrar. Sin esto, la leyenda solo se lee. */
  onSelect?: (id: string) => void
  /** La parte por la que se está filtrando. Pasarlo, aunque sea `null`, hace de cada parte un botón de encendido. */
  selectedId?: string | null
  "aria-label"?: string
  /** Cada parte lleva `{testId}-{id}`. */
  testId?: string
  className?: string
}

const ALIGN = { start: "justify-start", center: "justify-center", end: "justify-end" } as const

/**
 * CHART LEGEND
 *
 * La leyenda que también es el control: cada parte con su color, su nombre y su cifra, en un botón que
 * destaca esa parte en la gráfica y, al tocarlo, abre su detalle o filtra por ella. La gráfica va
 * `aria-hidden`; esto es lo que se lee y se recorre con el teclado.
 */
export function ChartLegend({ items, layout = "inline", align = "start", focusId, onFocusChange, onSelect, selectedId, testId, className, "aria-label": ariaLabel }: ChartLegendProps) {
  const stacked = layout === "stacked"
  const toggles = selectedId !== undefined
  const box = cn("flex rounded-lg px-2 text-left text-xs text-text-secondary", stacked ? "w-full flex-col gap-0.5 py-1.5" : "min-h-8 items-center gap-1.5 py-1")
  return (
    <ul data-slot="chart-legend" aria-label={ariaLabel} className={cn("flex min-w-0", stacked ? "flex-col gap-1" : cn("flex-wrap gap-1", ALIGN[align]), className)}>
      {items.map((item) => {
        const figures = (item.value !== undefined || item.hint !== undefined) && (
          <span className={cn("flex items-baseline gap-1.5 tabular-nums", stacked && "pl-3.5")}>
            {item.value !== undefined && <span className={cn("font-semibold text-text-primary", stacked ? "text-lg" : "text-sm")}>{item.value}</span>}
            {item.hint !== undefined && <span className="text-text-muted">{item.hint}</span>}
          </span>
        )
        const content = (
          <>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
            {figures}
          </>
        )
        if (!onSelect || item.disabled) {
          return (
            <li key={item.id} className={box}>
              {content}
            </li>
          )
        }
        return (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={toggles ? selectedId === item.id : undefined}
              onClick={() => onSelect(item.id)}
              onMouseEnter={() => onFocusChange?.(item.id)}
              onMouseLeave={() => onFocusChange?.(null)}
              onFocus={() => onFocusChange?.(item.id)}
              onBlur={() => onFocusChange?.(null)}
              data-testid={testId && `${testId}-${item.id}`}
              className={cn(
                box,
                // Van pegadas: con dedo crecen de verdad en vez de llevar una zona invisible.
                "pointer-coarse:min-h-11 transition-colors duration-fast hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                focusId === item.id && "bg-muted/60",
                selectedId === item.id && "bg-muted",
              )}
            >
              {content}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
