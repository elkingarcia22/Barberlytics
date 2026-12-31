import * as React from "react"
import { useT } from "@/i18n"
import { Card } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ThemaIcon } from "@/icons"
import type { IconName } from "@/icons"
import { toneBar, toneChip, toneText, type Tone } from "@/lib/tone"
import { useTapTooltip } from "@/hooks/useTapTooltip"
import { cn } from "@/lib/utils"
import { DeltaPill, type DeltaTone } from "./DeltaPill"
import { SkeletonMetricBody } from "@/components/feedback/Skeletons"

/**
 * Los tonos que admite una métrica. `ai` queda fuera a propósito: su
 * degradado está reservado a las superficies de IA del producto y un número
 * no debería pedirlo prestado.
 */
export type MetricTone = Exclude<Tone, "ai">

export interface MetricCardProps {
  /** Qué se está midiendo. Corto: es el título de la tarjeta. */
  label: string
  /**
   * El valor principal. Un número se formatea en es-ES; cualquier otra cosa
   * se pinta tal cual, así que el símbolo o la unidad los pone quien llama.
   * Siempre visible como texto: el gráfico es contexto, nunca el dato.
   */
  value: React.ReactNode
  /** La variación con signo frente al periodo anterior, en su propia unidad. */
  delta?: number
  /** Texto de la píldora con su unidad, p. ej. «+3,2 pp». */
  deltaLabel?: string
  /**
   * Fuerza el tono de la píldora cuando el signo miente: un gasto que
   * sube es una mala noticia aunque el delta sea positivo.
   */
  deltaTone?: DeltaTone
  /** Una línea apagada bajo el número: sobre qué se calcula o con qué compara. */
  caption?: string
  /** Qué mide exactamente, en un tooltip tras el icono de información. */
  hint?: string
  /** Tiñe el acento, el chip del icono y el gráfico. `brand` por defecto. */
  tone?: MetricTone
  /** Icono del registro semántico, al final de la fila del título. */
  icon?: IconName
  /** Gráfico pequeño: anillo, línea, medidor. */
  chart?: React.ReactNode
  /**
   * `side` lo mete junto al número; `bottom` lo corre a sangre por el borde
   * inferior de la tarjeta, como una tarjeta de tendencia.
   */
  chartPlacement?: "side" | "bottom"
  className?: string
  /** Mientras llega la cifra: conserva el título y el icono y pone skeleton en el número y el pie. */
  loading?: boolean
  /**
   * Toda la tarjeta abre su detalle (un cajón): responde al clic, a Enter y a espacio. Un clic que
   * nace en un botón o un enlace de dentro (el icono de información) no la abre.
   */
  onOpen?: () => void
  /** El nombre accesible de la tarjeta que se abre; por defecto, «Ver detalle: {label}». */
  openLabel?: string
  /**
   * Va en media pantalla: bajo 1024 px se queda en título, cifra, variación debajo y pie. Sin icono ni gráfico al
   * lado, que no caben. La pone `MetricRow`; en escritorio no cambia nada.
   */
  half?: boolean
  "data-testid"?: string
}

/** La cifra se ajusta al ancho de la pantalla: «US$ 52.746» cabe entera en media fila desde 320 px. */
const HALF_VALUE = "max-lg:text-[clamp(18px,5.8vw,26px)]"

/** Miles con punto y decimales con coma, como el resto del producto. */
const valueFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 })

/**
 * MetricCard
 *
 * La tarjeta de la que se hace cualquier fila de indicadores: un acento
 * vertical del tono junto al título, el icono pequeño en un chip al final de
 * la fila, un número grande y neutro con sitio para su píldora de variación,
 * un pie apagado y, opcionalmente, un gráfico teñido del mismo tono —
 * al lado del número o a sangre por el borde inferior.
 *
 * El color se gasta solo donde significa algo (acento, chip, gráfico,
 * píldora); el número se queda neutro. Así una fila de cuatro tarjetas se lee
 * tranquila en vez de como un marcador de estadio.
 *
 * El gráfico se envuelve en el color del tono, de modo que cualquier SVG que
 * dibuje con `currentColor` queda teñido sin pasarle props. Los gráficos de
 * canvas (`EChart`) no heredan el color: ahí el tono va en las opciones.
 *
 * @example
 * <MetricCard
 *   label="Avance promedio"
 *   value="72 %"
 *   delta={3.2}
 *   deltaLabel="+3,2 pp"
 *   caption="Sobre 8 ciclos · frente al trimestre anterior"
 *   tone="positive"
 *   icon="trendUp"
 * />
 */
export function MetricCard({
  label,
  value,
  delta,
  deltaLabel,
  deltaTone,
  caption,
  hint,
  tone = "brand",
  icon,
  chart,
  chartPlacement = "side",
  className,
  loading = false,
  onOpen,
  openLabel,
  half = false,
  "data-testid": testId,
}: MetricCardProps) {
  const t = useT()
  const bleeds = chartPlacement === "bottom" && Boolean(chart)
  const tint = toneText(tone)
  const opens = Boolean(onOpen) && !loading
  const openProps = opens
    ? {
        role: "button",
        tabIndex: 0,
        "aria-label": openLabel ?? t("charts.openDetail", { name: label }),
        onClick: (event: React.MouseEvent<HTMLDivElement>) => {
          if ((event.target as HTMLElement).closest("button,a,input")) return
          onOpen?.()
        },
        onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
          if (event.target !== event.currentTarget) return
          if (event.key !== "Enter" && event.key !== " ") return
          event.preventDefault()
          onOpen?.()
        },
      }
    : {}

  return (
    <Card
      data-testid={testId}
      className={cn(
        "relative flex flex-col overflow-hidden",
        opens && "cursor-pointer outline-none transition-shadow duration-fast hover:ring-1 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring/60",
        className
      )}
      {...openProps}
    >
      {/* El relleno vive aquí y no en la Card para que el gráfico a sangre
          pueda salirse de él sin márgenes negativos. */}
      <div className={cn("flex flex-col gap-stack", bleeds ? "px-card pt-card" : "p-card", half && (bleeds ? "max-lg:gap-2 max-lg:px-3 max-lg:pt-3" : "max-lg:gap-2 max-lg:p-3"))}>
        <div className="flex min-w-0 items-center gap-inline">
          <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full" style={toneBar(tone)} />
          <span className={cn("line-clamp-2 min-w-0 text-sm font-semibold leading-tight text-text-primary lg:block lg:truncate", half && "max-lg:line-clamp-3 max-lg:hyphens-auto max-lg:text-ui max-lg:[overflow-wrap:anywhere]")}>{label}</span>
          {hint && <MetricHint label={label} hint={hint} />}
          {icon && (
            <span
              aria-hidden
              className={cn("ml-auto flex size-6 shrink-0 items-center justify-center rounded-md", half && "max-lg:hidden")}
              style={toneChip(tone)}
            >
              <ThemaIcon name={icon} size="xs" className="size-3.5 text-current" />
            </span>
          )}
        </div>

        {loading ? (
          <div role="status" aria-busy="true" aria-label={t("chart.loadingNamed", { name: label })}>
            <SkeletonMetricBody half={half} />
          </div>
        ) : (
        <div className="flex items-end justify-between gap-inline">
          <div className="flex min-w-0 flex-col gap-1">
            <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", half && "max-lg:flex-col max-lg:items-start max-lg:gap-1.5")}>
              <span className={cn("text-figure font-extrabold leading-none tracking-tight tabular-nums text-text-primary", half && HALF_VALUE)}>
                {typeof value === "number" ? valueFormatter.format(value) : value}
              </span>
              {delta !== undefined && (
                <DeltaPill
                  value={delta}
                  label={deltaLabel}
                  tone={deltaTone}
                  size="xs"
                  className="shrink-0"
                />
              )}
            </div>
            {caption && <span className={cn("line-clamp-2 text-ui font-medium text-text-muted", half && "max-lg:line-clamp-3")}>{caption}</span>}
          </div>
          {chart && !bleeds && (
            <span className={cn("flex shrink-0 items-end", half && "max-lg:hidden")} style={tint}>
              {chart}
            </span>
          )}
        </div>
        )}
      </div>

      {bleeds && !loading && (
        <div className="mt-auto" style={tint}>
          {chart}
        </div>
      )}
    </Card>
  )
}

/** El icono de información del título y su tooltip. */
function MetricHint({ label, hint }: { label: string; hint: string }) {
  const t = useT()
  const tap = useTapTooltip()
  return (
    <TooltipProvider>
      <Tooltip {...tap.rootProps}>
        <TooltipTrigger asChild {...tap.triggerProps}>
          <button
            type="button"
            aria-label={t("chart.whatIs", { name: label })}
            className="tap-target shrink-0 cursor-help rounded-sm text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <ThemaIcon name="info" size="xs" className="size-3.5 text-current" />
          </button>
        </TooltipTrigger>
        <TooltipContent collisionPadding={16} className="max-w-xs">{hint}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
