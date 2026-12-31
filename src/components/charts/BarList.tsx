import * as React from "react"
import { useT } from "@/i18n"
import { Card } from "@/components/ui/card"
import { toneBar, type Tone } from "@/lib/tone"
import { cn } from "@/lib/utils"
import { PanelHeading } from "./PanelHeading"

export interface BarListItem {
  id: string
  label: string
  value: number
  /** Un tono propio para esta barra; por defecto el de la lista. */
  tone?: Exclude<Tone, "ai">
  /** Un segundo dato a la derecha del valor, apagado: «$1.240», «12 %». */
  meta?: string
}

export interface BarListProps {
  /** Sin título el componente es solo la lista, para meterlo en otra tarjeta. */
  title?: string
  description?: string
  /** Una cifra junto al título: cuántos elementos suman las filas. */
  count?: React.ReactNode
  items: readonly BarListItem[]
  /** Cómo se escribe el valor de cada fila; por defecto en es-ES. */
  formatValue?: (value: number) => string
  /** El tono de las barras. */
  tone?: Exclude<Tone, "ai">
  /** Ordena de mayor a menor antes de pintar. Activo por defecto. */
  sorted?: boolean
  /** Deja fuera las filas a partir de esta posición. */
  limit?: number
  /** Controles a la derecha del título. */
  actions?: React.ReactNode
  /** Con él cada fila es un botón: abre el detalle de esa fila. */
  onItemClick?: (id: string) => void
  /** Qué decir cuando no hay filas. */
  emptyLabel?: string
  className?: string
}

const defaultFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 })

/**
 * BarList
 *
 * Un ranking: qué se vendió más, de dónde salió el ingreso, qué servicio se
 * pidió. Cada fila lleva su nombre, una barra proporcional al máximo y su
 * valor escrito; la barra compara, el número informa.
 *
 * En el teléfono el nombre va entero encima de su barra; en una fila de tres
 * columnas se quedaba en «Corte de mante…».
 *
 * La barra se dibuja con `transform: scaleX`, no con `width`, para que la
 * entrada anime en el compositor y una lista de veinte filas no relaye. Con
 * título se envuelve en su `Card`; sin él es solo la lista, para meterla
 * dentro de otro panel sin caja dentro de caja.
 *
 * @example
 * <BarList
 *   title="Ventas por servicio"
 *   count={61}
 *   items={[
 *     { id: "cut", label: "Corte de mantenimiento", value: 34 },
 *     { id: "beard", label: "Corte + barba", value: 19 },
 *   ]}
 * />
 */
export function BarList({
  title,
  description,
  count,
  items,
  formatValue = (value) => defaultFormatter.format(value),
  tone = "brand",
  sorted = true,
  limit,
  actions,
  onItemClick,
  emptyLabel: emptyLabelProp,
  className,
}: BarListProps) {
  const t = useT()
  const emptyLabel = emptyLabelProp ?? t("chart.noPeriodData")
  const rows = React.useMemo(() => {
    const ordered = sorted ? [...items].sort((a, b) => b.value - a.value) : items
    return limit ? ordered.slice(0, limit) : ordered
  }, [items, sorted, limit])
  const max = rows.reduce((top, row) => Math.max(top, row.value), 0)

  const list =
    rows.length === 0 ? (
      <p className="text-sm text-text-muted">{emptyLabel}</p>
    ) : (
      // Con dedo, las filas que se tocan llegan a 44 px y se juntan: el hueco lo pone la propia fila.
      <ol className={cn("flex flex-col gap-2.5", onItemClick && "pointer-coarse:gap-0")}>
        {rows.map((row) => {
          const share = max > 0 ? row.value / max : 0
          return (
            <li
              key={row.id}
              title={`${row.label}: ${formatValue(row.value)}${row.meta ? ` · ${row.meta}` : ""}`}
              /* La barra tiene un mínimo garantizado: en una tarjeta estrecha
                 es el nombre el que cede, nunca la barra la que desaparece. */
              className={cn(
                "group/row relative -mx-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 rounded-md px-2 py-0.5 text-sm transition-colors duration-fast hover:bg-muted/60 lg:grid-cols-[minmax(0,7.5rem)_minmax(3rem,1fr)_auto]",
                onItemClick && "pointer-coarse:min-h-11"
              )}
            >
              <span className="text-text-secondary lg:truncate transition-colors group-hover/row:text-text-primary">{row.label}</span>
              {onItemClick && (
                <button
                  type="button"
                  aria-label={`${row.label}: ${formatValue(row.value)}`}
                  onClick={() => onItemClick(row.id)}
                  className="absolute inset-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                />
              )}
              <span className="relative order-last col-span-2 h-1.5 overflow-hidden rounded-full bg-muted/50 lg:order-none lg:col-span-1" aria-hidden>
                <span
                  className="absolute inset-y-0 left-0 w-full origin-left rounded-full transition-transform duration-slow ease-out-expo motion-reduce:transition-none"
                  style={{ transform: `scaleX(${share})` }}
                >
                  {/* La entrada va en una capa aparte: la de fuera ya usa su `transform` para medir. */}
                  <span className="pulse-bar-grow absolute inset-0 origin-left rounded-full" style={toneBar(row.tone ?? tone)} />
                </span>
              </span>
              <span className="flex items-baseline gap-1.5 text-right">
                <span className="font-semibold tabular-nums text-text-primary">{formatValue(row.value)}</span>
                {row.meta && <span className="text-xs tabular-nums text-text-muted">{row.meta}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    )

  if (!title) return <div className={className}>{list}</div>

  return (
    <Card className={cn("flex flex-col gap-stack p-card", className)}>
      <PanelHeading title={title} count={count} description={description} actions={actions} />
      {list}
    </Card>
  )
}
