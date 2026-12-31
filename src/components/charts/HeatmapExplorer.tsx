import * as React from "react"
import { useT } from "@/i18n"
import { ThemaIcon } from "@/icons/ThemaIcon"
import { ModalShell } from "@/components/overlays/ModalShell"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { HeatmapLegend, HeatmapMatrix, type HeatmapMatrixProps, type HeatmapRow } from "./HeatmapMatrix"
import { FAVORABILITY_BANDS, bandRangeLabel, type HeatBand } from "./heatmapScale"

export interface HeatmapExplorerProps extends Omit<HeatmapMatrixProps, "bordered" | "highlightBands" | "highlightRows" | "onToggleRowHighlight" | "legend" | "className"> {
  title: string
  /** Una línea bajo el título: de qué es el mapa y cuántos grupos tiene. */
  description?: string
  /**
   * Los controles de la pantalla que cambian lo que se mide: «Ver por», el botón de «Filtros»… Van en la cabecera, antes
   * de «Personalizar», y se repiten en pantalla completa.
   */
  actions?: React.ReactNode
  /** Lo que la pantalla tiene aplicado (chips de filtro). Va en una franja bajo la cabecera. */
  applied?: React.ReactNode
  /** Cómo leer el mapa, debajo de la leyenda. */
  legendDescription?: string
  /** Botón para verlo en pantalla completa. Por defecto, sí. */
  expandable?: boolean
  /** Cada fila con su botón para resaltarla sola. Por defecto, sí. */
  highlightableRows?: boolean
  /** Lo que pinta el cuerpo cuando no hay filas. */
  empty?: React.ReactNode
  className?: string
  "data-testid"?: string
}

/**
 * HeatmapExplorer
 *
 * El marco de un mapa de calor que se explora, no solo se mira: título y conteo a la izquierda; a la derecha los
 * controles de la pantalla (`actions`: ver por, filtros), «Personalizar» —qué columnas mostrar y qué bandas resaltar,
 * sin cambiar ningún número— y el botón para verlo en pantalla completa, con los mismos controles en la cabecera de la
 * ventana. Cada fila puede resaltarse sola; «Restablecer vista» deshace todo lo de Personalizar y el resaltado.
 *
 * La matriz va a sangre dentro del marco (sin borde propio: nada de caja dentro de caja), ocupa todo el ancho y se
 * desplaza de lado con la primera columna fija. La leyenda va al pie.
 *
 * @example
 * <HeatmapExplorer
 *   title="Cohortes por mes"
 *   description="6 meses"
 *   columns={columns}
 *   rows={rows}
 *   actions={<VerPor … />}
 * />
 */
export function HeatmapExplorer({
  title,
  description,
  actions,
  applied,
  legendDescription,
  expandable = true,
  highlightableRows = true,
  empty,
  className,
  columns,
  rows,
  bands = FAVORABILITY_BANDS,
  "data-testid": testId,
  ...matrix
}: HeatmapExplorerProps) {
  const t = useT()
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(() => new Set())
  const [shownBands, setShownBands] = React.useState<ReadonlySet<string>>(() => new Set(bands.map((band) => band.id)))
  const [highlighted, setHighlighted] = React.useState<ReadonlySet<string>>(() => new Set())
  const [fullScreen, setFullScreen] = React.useState(false)

  // Si las columnas cambian (otro «ver por», otros filtros), lo oculto que ya no existe deja de contar.
  const visibleColumns = columns.filter((column) => !hidden.has(column.id))
  const hiddenCount = columns.filter((column) => hidden.has(column.id)).length
  const dimmedBands = bands.length - bands.filter((band) => shownBands.has(band.id)).length
  const adjustments = hiddenCount + dimmedBands
  const viewChanged = adjustments > 0 || highlighted.size > 0

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<ReadonlySet<string>>>, id: string) =>
    setter((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const toggleRow = (row: HeatmapRow) => toggleIn(setHighlighted, row.id)
  const reset = () => {
    setHidden(new Set())
    setShownBands(new Set(bands.map((band) => band.id)))
    setHighlighted(new Set())
  }

  const customize = (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" data-testid="heatmap-customize">
          <ThemaIcon name="sliders" size="sm" decorative />
          {t("heatmap.customize")}
          {adjustments > 0 ? <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground">{adjustments}</span> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[min(36rem,var(--radix-popover-content-available-height))] w-80 overflow-y-auto">
        <PopoverHeader>
          <PopoverTitle>{t("heatmap.columns")}</PopoverTitle>
          <PopoverDescription>{t("heatmap.columnsHint")}</PopoverDescription>
        </PopoverHeader>
        <div className="mt-3 flex flex-col gap-2">
          {columns.map((column) => (
            <CheckRow key={column.id} checked={!hidden.has(column.id)} onToggle={() => toggleIn(setHidden, column.id)} disabled={!hidden.has(column.id) && visibleColumns.length === 1}>
              {column.label}
            </CheckRow>
          ))}
        </div>
        <Separator className="my-3" />
        <PopoverHeader>
          <PopoverTitle>{t("heatmap.highlight")}</PopoverTitle>
          <PopoverDescription>{t("heatmap.highlightHint")}</PopoverDescription>
        </PopoverHeader>
        <div className="mt-3 flex flex-col gap-2">
          {bands.map((band) => (
            <CheckRow key={band.id} checked={shownBands.has(band.id)} onToggle={() => toggleIn(setShownBands, band.id)}>
              <BandChip band={band} bands={bands} />
              {band.label}
            </CheckRow>
          ))}
        </div>
        {adjustments > 0 ? (
          <Button variant="ghost" size="sm" className="mt-3" onClick={reset}>
            <ThemaIcon name="rotateLeft" size="sm" decorative />
            {t("heatmap.reset")}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  )

  const controls = (
    <>
      {actions}
      {customize}
    </>
  )

  const body = (bordered: boolean) =>
    rows.length === 0 && empty ? (
      <div className="p-card">{empty}</div>
    ) : (
      <HeatmapMatrix
        {...matrix}
        columns={visibleColumns}
        rows={rows}
        bands={bands}
        legend={false}
        bordered={bordered}
        highlightBands={dimmedBands > 0 ? shownBands : undefined}
        highlightRows={highlighted}
        onToggleRowHighlight={highlightableRows ? toggleRow : undefined}
      />
    )

  const footer = (
    <div className="flex flex-col gap-1">
      <HeatmapLegend bands={bands} />
      {legendDescription ? <p className="text-xs text-text-muted">{legendDescription}</p> : null}
    </div>
  )

  const strip =
    applied || viewChanged ? (
      <div className="flex flex-wrap items-center gap-2">
        {applied}
        {viewChanged ? (
          <Button variant="ghost" size="xs" onClick={reset} data-testid="heatmap-reset">
            <ThemaIcon name="rotateLeft" size="sm" decorative />
            {t("heatmap.reset")}
          </Button>
        ) : null}
      </div>
    ) : null

  return (
    <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-card", className)} aria-label={title} data-testid={testId}>
      <header className="flex flex-col gap-3 p-card pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1 lg:flex-1 lg:basis-48">
            <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
            {description ? <p className="text-xs text-text-muted lg:line-clamp-1">{description}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {controls}
            {expandable ? (
              <Button variant="outline" size="icon-sm" aria-label={t("heatmap.expand")} title={t("heatmap.expand")} onClick={() => setFullScreen(true)} data-testid="heatmap-expand">
                <ThemaIcon name="expand" size="sm" decorative />
              </Button>
            ) : null}
          </div>
        </div>
        {strip}
      </header>
      <div className="border-t border-border/60">{body(false)}</div>
      <footer className="border-t border-border/60 px-card py-3">{footer}</footer>

      {expandable ? (
        <ModalShell open={fullScreen} onOpenChange={setFullScreen} size="full" title={title} description={description} headerActions={controls}>
          {fullScreen ? (
            <div className="flex flex-col gap-stack" data-testid="heatmap-fullscreen">
              {strip}
              {body(true)}
              {footer}
            </div>
          ) : null}
        </ModalShell>
      ) : null}
    </section>
  )
}

function CheckRow({ checked, onToggle, disabled, children }: { checked: boolean; onToggle: () => void; disabled?: boolean; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={onToggle} disabled={disabled} />
      <label htmlFor={id} className={cn("flex min-w-0 items-center gap-2 text-sm text-text-primary", disabled && "opacity-50")}>
        {children}
      </label>
    </div>
  )
}

/** La banda como chip con su color y su tramo, como en la leyenda. */
function BandChip({ band, bands }: { band: HeatBand; bands: readonly HeatBand[] }) {
  return (
    <span className="shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums" style={{ backgroundColor: band.background, color: band.foreground }}>
      {bandRangeLabel(band, bands)}
    </span>
  )
}
