import * as React from "react"
import { useT } from "@/i18n"
import { ThemaIcon } from "@/icons/ThemaIcon"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useTapTooltip } from "@/hooks/useTapTooltip"
import { cn } from "@/lib/utils"
import { FAVORABILITY_BANDS, NO_DATA_BAND, bandForValue, bandRangeLabel, type HeatBand } from "./heatmapScale"

export interface HeatmapColumn {
  readonly id: string
  readonly label: string
}

export interface HeatmapRow {
  readonly id: string
  readonly label: string
  /** Segunda línea de la cabecera de fila: el "de qué" del dato. */
  readonly caption?: string
  readonly children?: readonly HeatmapRow[]
  /** Valor por columna. `null` pinta la celda como "No aplica", fuera de escala. */
  readonly values: Readonly<Record<string, number | null | undefined>>
  /** El total de la fila, para la columna `totalColumn`. `null` se lee «—». */
  readonly total?: number | null
  /** Una línea más en el tooltip de cada celda, por columna: de dónde sale el valor («3 de 5 volvieron»). */
  readonly hints?: Readonly<Record<string, string>>
}

export interface HeatmapTotalColumn {
  readonly label: string
  readonly formatValue?: (value: number) => string
  /** `band`: el número toma el color de su banda (un promedio en la misma escala). `plain`: un conteo, sin color. */
  readonly tone?: "band" | "plain"
}

export interface HeatmapMatrixProps {
  columns: readonly HeatmapColumn[]
  rows: readonly HeatmapRow[]
  /** Bandas de color, ascendentes por `min`. Por defecto, la escala de favorabilidad. */
  bands?: readonly HeatBand[]
  /** Ids de filas con los hijos desplegados al montar. Por defecto, todas. */
  defaultExpanded?: readonly string[]
  /** Cabecera de la primera columna. */
  rowHeaderLabel?: string
  formatValue?: (value: number) => string
  legend?: boolean
  onCellClick?: (row: HeatmapRow, column: HeatmapColumn, value: number) => void
  caption?: string
  className?: string
  /** Una columna fija junto a la de filas con el total de cada una (`row.total`). */
  totalColumn?: HeatmapTotalColumn
  /** Las bandas que se ven con color; las demás se atenúan sin cambiar el número. Sin definir, todas. */
  highlightBands?: ReadonlySet<string>
  /** Las filas resaltadas; con alguna, las demás se atenúan. */
  highlightRows?: ReadonlySet<string>
  /** Con esto, cada fila trae un botón para resaltarla sola (o quitar el resaltado). */
  onToggleRowHighlight?: (row: HeatmapRow) => void
  /**
   * Con borde y esquinas propias (por defecto). Dentro de un marco que ya los pone —`HeatmapExplorer`—, `false`:
   * nada de caja dentro de caja.
   */
  bordered?: boolean
}

interface FlatRow {
  readonly row: HeatmapRow
  readonly depth: number
  readonly expandable: boolean
  readonly expanded: boolean
}

function flatten(rows: readonly HeatmapRow[], expanded: ReadonlySet<string>, depth = 0): FlatRow[] {
  return rows.flatMap((row) => {
    const children = row.children ?? []
    const expandable = children.length > 0
    const isExpanded = expandable && expanded.has(row.id)
    const self: FlatRow = { row, depth, expandable, expanded: isExpanded }
    return isExpanded ? [self, ...flatten(children, expanded, depth + 1)] : [self]
  })
}

function collectIds(rows: readonly HeatmapRow[]): string[] {
  return rows.flatMap((row) => [row.id, ...collectIds(row.children ?? [])])
}

const defaultFormat = (value: number) => `${Math.round(value)} %`
const FIXED = "sticky left-0 z-raised w-[124px] min-w-[124px] max-w-[124px] sm:w-[240px] sm:min-w-[240px] sm:max-w-[240px]"

/**
 * HeatmapMatrix
 *
 * Matriz de calor en tabla: filas (jerárquicas y desplegables) contra columnas,
 * cada celda coloreada por la banda en la que cae su valor. Para comparar un
 * mismo indicador entre muchos cortes — lo que un heatmap de ECharts no hace
 * bien, porque ahí las etiquetas de fila no son navegables ni desplegables.
 *
 * Es una `<table>` de verdad, no un `role="img"`: un lector de pantalla recorre
 * la matriz por filas y columnas, y cada celda anuncia su valor y su banda.
 *
 * Se lee a lo ancho: las columnas reparten el espacio que haya. Puede llevar una
 * columna de total fija, atenuar las bandas que no interesan (`highlightBands`)
 * y resaltar filas (`highlightRows`); el marco con controles, leyenda y pantalla
 * completa es `HeatmapExplorer`.
 *
 * En el teléfono la columna de nombres se estrecha y parte el texto en vez de
 * cortarlo, las celdas bajan a 56 px (caben tres o cuatro columnas) y suben a
 * 44 de alto; tocar una celda abre lo que con ratón sale al pasar.
 *
 * El borde de la celda va en un `box-shadow` interior, no en `border`, para que
 * no robe 1px al área de color y las celdas sigan alineadas con su columna.
 *
 * @example
 * <HeatmapMatrix
 *   rowHeaderLabel="Objetivo"
 *   columns={[{ id: "ventas", label: "Ventas" }, { id: "ops", label: "Operaciones" }]}
 *   rows={[{ id: "q1", label: "Cierre de trimestre", values: { ventas: 82, ops: 41 } }]}
 * />
 */
export function HeatmapMatrix({
  columns,
  rows,
  bands = FAVORABILITY_BANDS,
  defaultExpanded,
  rowHeaderLabel = "",
  formatValue = defaultFormat,
  legend = true,
  onCellClick,
  caption,
  className,
  totalColumn,
  highlightBands,
  highlightRows,
  onToggleRowHighlight,
  bordered = true,
}: HeatmapMatrixProps) {
  const t = useT()
  const [expanded, setExpanded] = React.useState<ReadonlySet<string>>(() => new Set(defaultExpanded ?? collectIds(rows)))

  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const visible = flatten(rows, expanded)
  // Dentro de un marco (sin borde propio) los bordes de la tabla se alinean con su título: el relleno del marco.
  const inset = bordered ? "var(--space-inline, 1rem)" : "var(--space-card, 1.5rem)"
  const edge = bordered ? undefined : { paddingRight: "var(--space-card, 1.5rem)" }
  const lastColumn = columns.at(-1)?.id
  const rowsHighlighted = (highlightRows?.size ?? 0) > 0

  return (
    <TooltipProvider delayDuration={120}>
      <figure className={cn("flex min-w-0 flex-col gap-stack", className)}>
        <div className={cn(bordered && "overflow-hidden rounded-xl border border-border")}>
          <Table>
            {caption ? <caption className="sr-only">{caption}</caption> : null}
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead scope="col" className={cn(FIXED, "z-sticky bg-surface-muted text-text-secondary")} style={{ paddingLeft: inset }}>
                  {rowHeaderLabel}
                </TableHead>
                {totalColumn ? (
                  <TableHead scope="col" className="w-20 min-w-20 border-r border-border bg-surface-muted text-center text-text-secondary">
                    {totalColumn.label}
                  </TableHead>
                ) : null}
                {columns.map((column) => (
                  <TableHead key={column.id} scope="col" className="min-w-14 bg-surface-muted px-1 text-center text-text-secondary sm:min-w-[88px]" style={column.id === lastColumn ? edge : undefined}>
                    <span className="mx-auto line-clamp-2 max-w-40 whitespace-normal text-balance text-xs leading-tight sm:block sm:truncate sm:text-sm" title={column.label}>
                      {column.label}
                    </span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map(({ row, depth, expandable, expanded: isExpanded }) => {
                const highlighted = highlightRows?.has(row.id) ?? false
                const dimmed = rowsHighlighted && !highlighted
                return (
                  <TableRow key={row.id} className="group" data-dimmed={dimmed || undefined}>
                    <TableHead
                      scope="row"
                      className={cn(FIXED, "bg-surface font-normal group-hover:bg-surface-muted")}
                      style={{ paddingLeft: `calc(${inset} + ${depth} * 1.25rem)` }}
                    >
                      <div className="flex items-center gap-1.5">
                        {expandable ? (
                          <button
                            type="button"
                            onClick={() => toggle(row.id)}
                            aria-expanded={isExpanded}
                            className="tap-target -ml-1 flex size-5 shrink-0 items-center justify-center rounded text-text-muted transition-colors hover:bg-accent hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <ThemaIcon name="chevronRight" size="sm" decorative className={cn("transition-transform motion-reduce:transition-none", isExpanded && "rotate-90")} />
                            <span className="sr-only">{t(isExpanded ? "heatmap.collapseRow" : "heatmap.expandRow", { label: row.label })}</span>
                          </button>
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className={cn("line-clamp-3 whitespace-normal leading-snug sm:block sm:truncate", dimmed ? "text-text-muted" : "text-text-primary")}>{row.label}</p>
                          {row.caption ? <p className="line-clamp-2 whitespace-normal text-xs text-text-muted sm:block sm:truncate">{row.caption}</p> : null}
                        </div>
                        {onToggleRowHighlight ? (
                          <button
                            type="button"
                            aria-pressed={highlighted}
                            aria-label={t(highlighted ? "heatmap.unhighlightRow" : "heatmap.highlightRow", { label: row.label })}
                            title={t(highlighted ? "heatmap.unhighlightRow" : "heatmap.highlightRow", { label: row.label })}
                            onClick={() => onToggleRowHighlight(row)}
                            className={cn(
                              "hidden size-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-accent sm:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              highlighted ? "text-primary" : "text-text-muted opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
                            )}
                          >
                            <ThemaIcon name="target" size="sm" decorative />
                          </button>
                        ) : null}
                      </div>
                    </TableHead>
                    {totalColumn ? <TotalCell row={row} column={totalColumn} bands={bands} formatValue={formatValue} dimmed={dimmed} /> : null}
                    {columns.map((column) => (
                      <HeatCell
                        key={column.id}
                        row={row}
                        column={column}
                        bands={bands}
                        formatValue={formatValue}
                        onCellClick={onCellClick}
                        dimmed={dimmed}
                        highlightBands={highlightBands}
                        noDataLabel={t("heatmap.noData")}
                        style={column.id === lastColumn ? edge : undefined}
                      />
                    ))}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
        {legend ? <HeatmapLegend bands={bands} /> : null}
      </figure>
    </TooltipProvider>
  )
}

/** La leyenda de las bandas: su color, su nombre y su tramo. La usa la matriz y, en su popover, `HeatmapExplorer`. */
export function HeatmapLegend({ bands = FAVORABILITY_BANDS, className }: { bands?: readonly HeatBand[]; className?: string }) {
  return (
    <figcaption className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {bands.map((band) => (
        <span key={band.id} className="flex items-center gap-1.5 text-xs text-text-secondary">
          <span aria-hidden className="size-2.5 rounded-sm" style={{ backgroundColor: band.border }} />
          {band.label}
          <span className="text-text-muted">{bandRangeLabel(band, bands)}</span>
        </span>
      ))}
    </figcaption>
  )
}

function TotalCell({ row, column, bands, formatValue, dimmed }: { row: HeatmapRow; column: HeatmapTotalColumn; bands: readonly HeatBand[]; formatValue: (value: number) => string; dimmed: boolean }) {
  const value = typeof row.total === "number" ? row.total : null
  const format = column.formatValue ?? formatValue
  const colored = column.tone === "band" && value !== null && !dimmed
  return (
    <TableCell className="border-r border-border text-center">
      <span className={cn("text-sm font-semibold tabular-nums", dimmed ? "text-text-muted" : "text-text-primary")} style={colored ? { color: bandForValue(value, bands).border } : undefined}>
        {value === null ? "—" : format(value)}
      </span>
    </TableCell>
  )
}

interface HeatCellProps {
  row: HeatmapRow
  column: HeatmapColumn
  bands: readonly HeatBand[]
  formatValue: (value: number) => string
  onCellClick?: HeatmapMatrixProps["onCellClick"]
  dimmed: boolean
  highlightBands?: ReadonlySet<string>
  noDataLabel: string
  style?: React.CSSProperties
}

function HeatCell({ row, column, bands, formatValue, onCellClick, dimmed, highlightBands, noDataLabel, style }: HeatCellProps) {
  const raw = row.values[column.id]
  const value = typeof raw === "number" ? raw : null
  const band = value === null ? NO_DATA_BAND : bandForValue(value, bands)
  // Atenuada: su fila no está resaltada, o su banda no está entre las que se quieren ver. El número no cambia.
  const muted = dimmed || (value !== null && highlightBands !== undefined && !highlightBands.has(band.id))
  const interactive = value !== null && Boolean(onCellClick)
  const readout = value === null ? noDataLabel : formatValue(value)
  const hint = row.hints?.[column.id]
  // Una celda sin acción no debe ser foco de tabulación, pero el tooltip necesita
  // un único hijo con ref: se cambia la etiqueta, no se envuelve en otro nodo.
  const tap = useTapTooltip()
  const Root = (interactive ? "button" : "div") as "button"

  return (
    <TableCell className="p-[1.5px] align-middle" style={style}>
      <Tooltip {...tap.rootProps}>
        <TooltipTrigger asChild {...(interactive ? undefined : tap.triggerProps)}>
          <Root
            type={interactive ? "button" : undefined}
            onClick={interactive ? () => onCellClick?.(row, column, value as number) : undefined}
            aria-label={`${row.label}, ${column.label}: ${readout}. ${band.label}.${hint ? ` ${hint.replace(/\.$/, "")}.` : ""}`}
            data-muted={muted || undefined}
            className={cn(
              "flex h-9 w-full items-center justify-center rounded-[5px] pointer-coarse:h-11 text-xs font-bold tabular-nums",
              "transition-[background-color,color,box-shadow] motion-reduce:transition-none",
              muted && "bg-surface-muted font-medium text-text-secondary",
              interactive &&
                // Un contorno y no un zoom: escalar la celda la saca de la tabla y hace aparecer la barra de desplazamiento.
              "cursor-pointer hover:relative hover:z-raised hover:outline hover:outline-2 hover:-outline-offset-2 hover:outline-ring focus-visible:relative focus-visible:z-raised focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
            )}
            style={
              muted
                ? undefined
                : {
                    backgroundColor: band.background,
                    color: band.foreground,
                    boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${band.border} 30%, transparent)`,
                  }
            }
          >
            {value === null ? "—" : formatValue(value)}
          </Root>
        </TooltipTrigger>
        <TooltipContent side="top" className="w-[220px]">
          <p className="font-semibold">{row.label}</p>
          <p className="text-popover-foreground/70">{column.label}</p>
          <p className="mt-1 flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-sm" style={{ backgroundColor: band.border }} />
            <span className="font-semibold tabular-nums">{readout}</span>
            <span className="text-popover-foreground/70">{band.label}</span>
          </p>
          {hint ? <p className="mt-1 text-popover-foreground/70">{hint}</p> : null}
        </TooltipContent>
      </Tooltip>
    </TableCell>
  )
}
