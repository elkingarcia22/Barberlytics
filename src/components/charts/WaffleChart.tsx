import { cn } from "@/lib/utils"
import { waffleCells } from "./chartMath"

export interface WaffleSegment {
  id: string
  value: number
  /** Cualquier color CSS: un token, `color-mix(…)`, la escala dorada (`goldCss`). */
  color: string
}

export interface WaffleChartProps {
  segments: readonly WaffleSegment[]
  /** Cuántas celdas por lado: 10 da cien celdas, cada una el 1 %. */
  side?: number
  /** Ancho (y alto) en píxeles. */
  size?: number
  /** El segmento destacado: los demás se atenúan. */
  focusId?: string | null
  onFocusChange?: (id: string | null) => void
  onSelect?: (id: string) => void
  className?: string
}

/** La entrada, fila por fila: lo que espera cada una y lo que tarda, en ms. */
const ROW_DELAY = 35
const ROW_FADE = 300

/**
 * WaffleChart
 *
 * Un reparto como cuadrícula: cien celdas, cada una el 1 %, pintadas por orden. Se cuenta con los ojos («casi una de
 * cada cuatro») mejor que un anillo o una barra. Es la parte visual: va `aria-hidden` y comparte la parte destacada
 * (`focusId`) con la leyenda que pone la pantalla, que es el control accesible.
 *
 * @example
 * <WaffleChart segments={[{ id: "ok", value: 72, color: goldCss(0) }, { id: "bad", value: 25, color: "var(--color-negative)" }]} />
 */
export function WaffleChart({ segments, side = 10, size = 200, focusId = null, onFocusChange, onSelect, className }: WaffleChartProps) {
  const counts = waffleCells(segments.map((segment) => segment.value), side * side)
  const cells = segments.flatMap((segment, index) => Array.from({ length: counts[index] }, () => segment))
  return (
    <div
      aria-hidden
      className={cn("grid shrink-0 gap-1", className)}
      style={{ width: size, height: size, gridTemplateColumns: `repeat(${side}, minmax(0, 1fr))` }}
      onMouseLeave={onFocusChange ? () => onFocusChange(null) : undefined}
    >
      {cells.map((segment, index) => (
        <span
          key={index}
          data-segment={segment.id}
          className={cn("animate-in fade-in-0 rounded-[3px] transition-opacity duration-fast motion-reduce:animate-none motion-reduce:transition-none", onSelect && "cursor-pointer")}
          style={{
            backgroundColor: segment.color,
            opacity: focusId && focusId !== segment.id ? 0.25 : 1,
            animationDelay: `${Math.floor(index / side) * ROW_DELAY}ms`,
            animationDuration: `${ROW_FADE}ms`,
            animationFillMode: "backwards",
          }}
          onMouseEnter={onFocusChange ? () => onFocusChange(segment.id) : undefined}
          onClick={onSelect ? () => onSelect(segment.id) : undefined}
        />
      ))}
    </div>
  )
}
