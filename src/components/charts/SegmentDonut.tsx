import * as React from "react"
import { cn } from "@/lib/utils"
import { useArcEntrance } from "./motion"

export interface DonutSegment {
  id: string
  value: number
  /** Cualquier color CSS: un token, `color-mix(…)`, la escala dorada (`goldCss`). Se pinta en el DOM, no en canvas. */
  color: string
}

export interface SegmentDonutProps {
  segments: readonly DonutSegment[]
  /** Diámetro en píxeles. */
  size?: number
  /** Grosor del anillo en píxeles. */
  thickness?: number
  /** Medio anillo, de izquierda a derecha: para un avance (cuánto va resuelto) más que para un reparto. */
  half?: boolean
  /** La porción destacada: se engrosa y las demás se atenúan. */
  focusId?: string | null
  /** Al pasar el ratón por una porción (o al salir, con `null`). */
  onFocusChange?: (id: string | null) => void
  /** Al tocar una porción. */
  onSelect?: (id: string) => void
  /** Lo que va en el centro: el total, o las cifras de la porción destacada. */
  children?: React.ReactNode
  className?: string
}

/** Aire entre porciones, en píxeles de arco. */
const GAP = 3
/** Cuánto se engrosa la porción destacada. */
const FOCUS_GROW = 6

/**
 * SegmentDonut
 *
 * Un anillo partido en porciones con el color que diga quien lo usa, dibujado en SVG (sigue al tema, admite
 * `color-mix` y la escala dorada). Es la parte visual de un reparto cuya leyenda pone la pantalla: la leyenda es el
 * control accesible; el anillo va `aria-hidden`, responde al ratón y comparte con ella la porción destacada
 * (`focusId`). Para un reparto con su propia leyenda y tarjeta, CompositionDonut.
 *
 * @example
 * <SegmentDonut segments={[{ id: "a", value: 14, color: goldCss(1) }]} focusId={focus} onFocusChange={setFocus}>
 *   <span>44</span>
 * </SegmentDonut>
 */
export function SegmentDonut({ segments, size = 208, thickness = 26, half = false, focusId = null, onFocusChange, onSelect, children, className }: SegmentDonutProps) {
  const drawing = useArcEntrance<SVGSVGElement>()
  const radius = (size - thickness - FOCUS_GROW) / 2
  const circumference = 2 * Math.PI * radius
  // Lo que se reparte: la vuelta entera o la mitad de arriba.
  const sweep = half ? circumference / 2 : circumference
  const visible = segments.filter((segment) => segment.value > 0)
  const total = visible.reduce((sum, segment) => sum + segment.value, 0)
  const gap = visible.length > 1 ? GAP : 0
  const lengths = visible.map((segment) => (total === 0 ? 0 : (segment.value / total) * sweep))
  // Cada porción empieza donde acaba la anterior: la suma de las de antes.
  const arcs = visible.map((segment, index) => ({ ...segment, dash: Math.max(0, lengths[index] - gap), offset: lengths.slice(0, index).reduce((sum, length) => sum + length, 0) }))
  const center = size / 2

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: half ? size / 2 : size }}>
      <svg ref={drawing} width={size} height={half ? size / 2 : size} viewBox={`0 0 ${size} ${half ? size / 2 : size}`} aria-hidden>
        <g transform={`rotate(${half ? 180 : -90} ${center} ${center})`}>
          <circle cx={center} cy={center} r={radius} fill="none" strokeWidth={thickness} strokeDasharray={half ? `${sweep} ${circumference}` : undefined} className="stroke-border/40" />
          {arcs.map((arc) => (
            <circle
              key={arc.id}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              strokeWidth={focusId === arc.id ? thickness + FOCUS_GROW : thickness}
              strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
              strokeDashoffset={-arc.offset}
              style={{ stroke: arc.color, opacity: focusId && focusId !== arc.id ? 0.3 : 1 }}
              className={cn("transition-[opacity,stroke-width] duration-moderate motion-reduce:transition-none", onSelect && "cursor-pointer")}
              onMouseEnter={onFocusChange ? () => onFocusChange(arc.id) : undefined}
              onMouseLeave={onFocusChange ? () => onFocusChange(null) : undefined}
              onClick={onSelect ? () => onSelect(arc.id) : undefined}
              data-segment={arc.id}
              data-arc
            />
          ))}
        </g>
      </svg>
      {children ? (
        <div className={cn("pointer-events-none absolute inset-0 flex flex-col items-center text-center", half ? "justify-end" : "justify-center")} aria-live="polite">
          {children}
        </div>
      ) : null}
    </div>
  )
}
