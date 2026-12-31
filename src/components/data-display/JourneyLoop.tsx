import * as React from "react"
import { cn } from "@/lib/utils"
import { goldCss } from "@/components/charts/theme"

export type JourneyLoopTone = "path" | "warning" | "negative" | "brand"

/** Los que se salen del camino en una etapa: bajan de su parada y se juntan en la línea que va al ciclo. */
export interface JourneyLoopExit {
  /** Cuántos son: el grosor de la bajada los compara entre etapas. */
  amount: number
  /** La cifra ya formateada. */
  value: string
  /** Lo que la completa: «se salieron». */
  label: string
  /** Cómo se anuncia si se abre («Se salieron en Retenido»); por defecto, la parada con su cifra. */
  ariaLabel?: string
  onSelect?: () => void
}

export interface JourneyLoopStep {
  id: string
  /** El nombre corto de la parada («Retenido», «Perdidos»). */
  label: string
  /** La cifra que se lee en grande, ya formateada. */
  value: string
  /** Una línea debajo de la parada en el dibujo («llegaron», «Aquí se pierden más»). */
  caption?: string
  /** `path`: el dorado del tema, más intenso según avanza; los demás, el color de su estado. */
  tone?: JourneyLoopTone
  /** Resalta la parada (más gruesa y en tono de aviso). */
  highlight?: boolean
  /** Si se abre al tocarla (clic o Enter). */
  onSelect?: () => void
  /** Solo en el camino: los que se salen en esta etapa. */
  exit?: JourneyLoopExit
}

export interface JourneyLoopProps {
  /** El camino bueno, de izquierda a derecha: 2 a 4 paradas. */
  path: readonly JourneyLoopStep[]
  /** Lo que se lee sobre cada flecha del camino (qué parte pasa); `path.length - 1` textos o `null`. */
  transitions?: readonly (string | null)[]
  /** El índice de la flecha que se marca en tono de aviso (donde más se pierde). */
  weakTransition?: number | null
  /** El ciclo de vuelta, en orden: la salida, el fondo y la vuelta (1 a 3 paradas). */
  loop: readonly JourneyLoopStep[]
  /** El texto de la curva que sale del camino hacia el ciclo. */
  outLabel: string
  /** El texto de la curva que vuelve del ciclo al camino. */
  backLabel: string
  /** Qué cuenta el dibujo, para lectores de pantalla. */
  ariaLabel: string
  className?: string
}

/* El dibujo vive en un viewBox de 1000 de ancho: el camino arriba, el ciclo abajo de derecha a izquierda. Con salidas por
   etapa es más alto: entre los dos caben las bajadas y la línea que las junta. */
const PLAIN = { height: 400, pathY: 96, loopY: 300, backLabelY: 206 } as const
const WITH_EXITS = { height: 484, pathY: 112, loopY: 410, backLabelY: 334 } as const
/** La píldora de cada salida y la línea donde se juntan. */
const EXIT = { top: 206, width: 148, height: 40, railY: 290, railLabelY: 318 } as const
/** El grosor de la bajada: de la etapa que menos pierde a la que más. */
const STEM = { min: 2, max: 9 } as const
const PATH_FROM = 125
const PATH_TO = 875
const LOOP_FROM = 760
const LOOP_TO = 240
const NODE_R = 58
const LOOP_R = 58
/** Desde aquí el nombre se achica para caber en el círculo («Se están alejando»). */
const LONG_LABEL = 11

const TONE_COLOR: Readonly<Record<Exclude<JourneyLoopTone, "path">, string>> = {
  warning: "var(--color-warning)",
  negative: "var(--color-negative)",
  brand: goldCss(0),
}

const colorOf = (step: JourneyLoopStep, index: number): string => (step.highlight ? TONE_COLOR.warning : step.tone && step.tone !== "path" ? TONE_COLOR[step.tone] : goldCss(Math.min(index, 3)))
const spread = (count: number, from: number, to: number): number[] => (count === 1 ? [(from + to) / 2] : Array.from({ length: count }, (_, index) => from + ((to - from) * index) / (count - 1)))

/**
 * JourneyLoop — un recorrido con vuelta: un camino de etapas arriba y, abajo, el ciclo de quien se sale y regresa
 * (alejarse → perderse → volver), unidos en un solo dibujo. Cada parada puede abrirse. En pantallas angostas se cuenta
 * lo mismo en dos listas. Con `exit`, de cada etapa bajan los que se salieron ahí y se juntan camino al ciclo. Para el camino del cliente en Retención, la ficha o el barbero.
 */
export function JourneyLoop({ path, transitions = [], weakTransition = null, loop, outLabel, backLabel, ariaLabel, className }: JourneyLoopProps) {
  return (
    <div className={cn("min-w-0", className)} data-slot="journey-loop">
      <div className="hidden md:block">
        <LoopDrawing path={path} transitions={transitions} weakTransition={weakTransition} loop={loop} outLabel={outLabel} backLabel={backLabel} ariaLabel={ariaLabel} />
      </div>
      <LoopList path={path} transitions={transitions} weakTransition={weakTransition} loop={loop} outLabel={outLabel} backLabel={backLabel} ariaLabel={ariaLabel} />
    </div>
  )
}

function Stop({ step, x, y, r, color, captionAbove = false }: { step: JourneyLoopStep; x: number; y: number; r: number; color: string; /** Con salidas, debajo de la parada va la bajada. */ captionAbove?: boolean }) {
  const open = step.onSelect
  return (
    <g
      role={open ? "button" : "img"}
      tabIndex={open ? 0 : undefined}
      aria-label={[step.label, step.value, step.caption].filter(Boolean).join(", ")}
      className={cn("outline-none", open && "cursor-pointer [&:focus-visible>circle]:stroke-[6] [&:hover>circle]:stroke-[5]")}
      onClick={open}
      onKeyDown={(event) => {
        if (!open || (event.key !== "Enter" && event.key !== " ")) return
        event.preventDefault()
        open()
      }}
      data-testid={`journey-loop-${step.id}`}
    >
      <circle cx={x} cy={y} r={r} fill="var(--color-surface)" stroke={color} strokeWidth={step.highlight ? 5 : 3} />
      <text x={x} y={y - 4} textAnchor="middle" fontSize={30} fontWeight={600} className="fill-text-primary tabular-nums">
        {step.value}
      </text>
      <text x={x} y={y + 22} textAnchor="middle" fontSize={step.label.length > LONG_LABEL ? 12 : 15} className="fill-text-secondary">
        {step.label}
      </text>
      {step.caption && (
        <text x={x} y={captionAbove ? y - r - 16 : y + r + 24} textAnchor="middle" fontSize={14} className={step.highlight ? "fill-status-warning" : "fill-text-muted"}>
          {step.caption}
        </text>
      )}
    </g>
  )
}

const exitLabel = (step: JourneyLoopStep, exit: JourneyLoopExit): string => `${exit.ariaLabel ?? `${step.label}, ${exit.label}`}, ${exit.value}`

/** La bajada de una etapa: cuántos se salen ahí, de la parada a la línea que los junta. */
function ExitDrop({ step, exit, x, from, max }: { step: JourneyLoopStep; exit: JourneyLoopExit; x: number; from: number; max: number }) {
  const open = exit.onSelect
  const width = max === 0 ? STEM.min : STEM.min + (STEM.max - STEM.min) * (exit.amount / max)
  const bottom = EXIT.top + EXIT.height
  return (
    <g
      role={open ? "button" : "img"}
      tabIndex={open ? 0 : undefined}
      aria-label={exitLabel(step, exit)}
      className={cn("outline-none", exit.amount === 0 && "opacity-50", open && "cursor-pointer [&:focus-visible>rect]:stroke-[4] [&:hover>rect]:stroke-[3]")}
      onClick={open}
      onKeyDown={(event) => {
        if (!open || (event.key !== "Enter" && event.key !== " ")) return
        event.preventDefault()
        open()
      }}
      data-testid={`journey-loop-exit-${step.id}`}
    >
      <line x1={x} y1={from} x2={x} y2={EXIT.top} stroke="var(--color-warning)" strokeWidth={width} />
      <line x1={x} y1={bottom} x2={x} y2={EXIT.railY} stroke="var(--color-warning)" strokeWidth={width} />
      <rect x={x - EXIT.width / 2} y={EXIT.top} width={EXIT.width} height={EXIT.height} rx={EXIT.height / 2} fill="var(--color-surface)" stroke="var(--color-warning)" strokeWidth={1.5} />
      <text x={x} y={EXIT.top + EXIT.height / 2 + 7} textAnchor="middle" fontSize={14} className="fill-text-secondary">
        <tspan fontSize={20} fontWeight={600} className="fill-text-primary tabular-nums">
          {exit.value}
        </tspan>
        <tspan dx={6}>{exit.label}</tspan>
      </text>
    </g>
  )
}

function LoopDrawing({ path, transitions, weakTransition, loop, outLabel, backLabel, ariaLabel }: Required<Omit<JourneyLoopProps, "className">>) {
  const markerId = React.useId()
  const arrow = `url(#${markerId})`
  const pathX = spread(path.length, PATH_FROM, PATH_TO)
  const loopX = spread(loop.length, LOOP_FROM, LOOP_TO)
  const lastX = pathX[pathX.length - 1]
  const hasExits = path.some((step) => step.exit)
  const { height, pathY, loopY, backLabelY } = hasExits ? WITH_EXITS : PLAIN
  const maxExit = Math.max(0, ...path.map((step) => step.exit?.amount ?? 0))
  const railFrom = pathX[path.findIndex((step) => step.exit)] ?? lastX
  const firstLoopX = loopX[0]
  const lastLoopX = loopX[loopX.length - 1]
  return (
    <svg viewBox={`0 0 1000 ${height}`} className="h-auto w-full" role="group" aria-label={ariaLabel}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>
      {pathX.slice(0, -1).map((x, index) => {
        const from = x + NODE_R + 6
        const to = pathX[index + 1] - NODE_R - 8
        const weak = weakTransition === index
        return (
          <g key={`step-${path[index].id}`}>
            <line x1={from} y1={pathY} x2={to} y2={pathY} stroke={weak ? "var(--color-warning)" : "var(--color-text-muted)"} strokeWidth={weak ? 3 : 2} markerEnd={arrow} />
            {transitions[index] && (
              <text x={(from + to) / 2} y={pathY - 14} textAnchor="middle" fontSize={16} fontWeight={600} className={weak ? "fill-status-warning tabular-nums" : "fill-text-primary tabular-nums"}>
                {transitions[index]}
              </text>
            )}
          </g>
        )
      })}
      {/* La salida, del final del camino al primer paso del ciclo; y la vuelta, del último al inicio del camino. Sus textos van
         por dentro de la curva, para que la línea no los cruce. */}
      <path d={hasExits ? `M ${railFrom} ${EXIT.railY} H 890 C 970 ${EXIT.railY}, 970 ${loopY}, ${firstLoopX + LOOP_R + 8} ${loopY}` : `M ${lastX + 30} ${pathY + NODE_R - 6} C 960 220, 900 ${loopY}, ${firstLoopX + LOOP_R + 8} ${loopY}`} fill="none" stroke="var(--color-warning)" strokeWidth={2} strokeDasharray="6 6" markerEnd={arrow} />
      <text x={900} y={hasExits ? EXIT.railLabelY : backLabelY} textAnchor="end" fontSize={14} className="fill-text-muted">
        {outLabel}
      </text>
      {loopX.slice(0, -1).map((x, index) => (
        <line key={`loop-${loop[index].id}`} x1={x - LOOP_R - 6} y1={loopY} x2={loopX[index + 1] + LOOP_R + 8} y2={loopY} stroke="var(--color-text-muted)" strokeWidth={2} markerEnd={arrow} />
      ))}
      <path d={`M ${lastLoopX - LOOP_R - 4} ${loopY} ${hasExits ? `C 20 ${loopY}, 4 240, ${pathX[0] - NODE_R - 4} ${pathY + 34}` : `C 80 ${loopY}, 40 220, ${pathX[0] - 30} ${pathY + NODE_R - 4}`}`} fill="none" stroke={goldCss(0)} strokeWidth={2} strokeDasharray="6 6" markerEnd={arrow} />
      <text x={84} y={backLabelY} fontSize={14} className="fill-text-muted">
        {backLabel}
      </text>
      {path.map((step, index) => (
        <React.Fragment key={step.id}>
          <Stop step={step} x={pathX[index]} y={pathY} r={NODE_R} color={colorOf(step, index)} captionAbove={hasExits} />
          {step.exit && <ExitDrop step={step} exit={step.exit} x={pathX[index]} from={pathY + NODE_R + 4} max={maxExit} />}
        </React.Fragment>
      ))}
      {loop.map((step, index) => (
        <Stop key={step.id} step={step} x={loopX[index]} y={loopY} r={LOOP_R} color={colorOf(step, index)} />
      ))}
    </svg>
  )
}

function ListRow({ step, color, detail }: { step: JourneyLoopStep; color: string; detail?: string | null }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-2 text-sm text-text-primary">
        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />
        <span className="truncate">{step.label}</span>
      </span>
      <span className="text-right text-sm tabular-nums text-text-secondary">
        <span className="font-semibold text-text-primary">{step.value}</span>
        {detail ? ` · ${detail}` : ""}
      </span>
    </>
  )
  const box = cn("flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left", step.highlight ? "border-status-warning/60" : "border-border/60")
  return step.onSelect ? (
    <button type="button" onClick={step.onSelect} className={cn(box, "pointer-coarse:min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50")}>
      {body}
    </button>
  ) : (
    <div className={box}>{body}</div>
  )
}

/** La salida de una etapa en la lista: colgada de su fila, con la misma línea de aviso del dibujo. */
function ExitRow({ step, exit }: { step: JourneyLoopStep; exit: JourneyLoopExit }) {
  const box = "ml-4 flex w-[calc(100%-1rem)] items-center gap-1.5 border-l-2 border-status-warning/60 py-1.5 pl-3 text-left text-sm text-text-secondary"
  const body = (
    <>
      <span className="font-semibold tabular-nums text-text-primary">{exit.value}</span>
      {exit.label}
    </>
  )
  return exit.onSelect ? (
    <button type="button" onClick={exit.onSelect} aria-label={exitLabel(step, exit)} className={cn(box, "pointer-coarse:min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50")}>
      {body}
    </button>
  ) : (
    <div className={box}>{body}</div>
  )
}

function LoopList({ path, transitions, loop, outLabel, backLabel }: Required<Omit<JourneyLoopProps, "className">>) {
  return (
    <div className="flex flex-col gap-3 md:hidden">
      <ol className="flex flex-col gap-2">
        {path.map((step, index) => (
          <li key={step.id}>
            <ListRow step={step} color={colorOf(step, index)} detail={transitions[index] ?? null} />
            {step.exit && <ExitRow step={step} exit={step.exit} />}
          </li>
        ))}
      </ol>
      <p className="text-xs text-text-muted">{outLabel}</p>
      <ol className="flex flex-col gap-2">
        {loop.map((step, index) => (
          <li key={step.id}>
            <ListRow step={step} color={colorOf(step, index)} />
          </li>
        ))}
      </ol>
      <p className="text-xs text-text-muted">{backLabel}</p>
    </div>
  )
}
