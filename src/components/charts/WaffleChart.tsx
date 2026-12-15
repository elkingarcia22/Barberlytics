import { cn } from "@/lib/utils"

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

/**
 * Cuántas celdas le tocan a cada valor para que sumen justo `cells`: la parte entera de cada uno y las que sobran, a los
 * que más les faltaba (así los redondeos no dejan 99 ni 101).
 */
export function waffleCells(values: readonly number[], cells: number): number[] {
  const total = values.reduce((sum, value) => sum + value, 0)
  if (total <= 0) return values.map(() => 0)
  const exact = values.map((value) => (value / total) * cells)
  const whole = exact.map(Math.floor)
  const missing = cells - whole.reduce((sum, value) => sum + value, 0)
  const winners = new Set(
    exact
      .map((value, index) => ({ index, rest: value - whole[index] }))
      .sort((a, b) => b.rest - a.rest || a.index - b.index)
      .slice(0, missing)
      .map((item) => item.index)
  )
  return whole.map((value, index) => value + (winners.has(index) ? 1 : 0))
}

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
          className={cn("rounded-[3px] transition-opacity duration-fast motion-reduce:transition-none", onSelect && "cursor-pointer")}
          style={{ backgroundColor: segment.color, opacity: focusId && focusId !== segment.id ? 0.25 : 1 }}
          onMouseEnter={onFocusChange ? () => onFocusChange(segment.id) : undefined}
          onClick={onSelect ? () => onSelect(segment.id) : undefined}
        />
      ))}
    </div>
  )
}
