import type * as React from "react"
import { LoadingRegion } from "@/components/feedback/Skeletons"
import { OptionTile } from "@/components/selection/OptionTile"
import type { SelectionOption } from "@/components/selection/selectionTypes"
import { Skeleton } from "@/components/ui/skeleton"
import { useLocale } from "@/i18n"
import { cn } from "@/lib/utils"

export interface FilterTile {
  value: string
  label: string
  /** Cuántos registros quedan si se toca. Sin él, la ficha no promete un número. */
  count?: number
  icon?: SelectionOption["icon"]
}

export interface FilterTilesProps {
  /** Por qué se reparte la lista: «Categorías», «Estado». */
  title: string
  /** Qué hace el grupo, para el lector de pantalla: «Filtrar el catálogo por categoría». */
  label: string
  /** Qué se está viendo con la ficha elegida, en una línea junto al título. */
  hint?: string
  /** A la derecha del título: un botón que vale para lo filtrado. */
  actions?: React.ReactNode
  /** En orden; la primera es la que quita el filtro («Todas»). Vacío mientras carga si aún no se saben. */
  items: readonly FilterTile[]
  value: string
  onChange: (value: string) => void
  /** Mientras llegan: las fichas que ya se conocen con su nombre y el recuento en skeleton. */
  loading?: boolean
  className?: string
  /** `data-testid` de la sección; el de la línea de contexto es el mismo con `-hint`. */
  testId?: string
}

const UNKNOWN_TILES = Array.from({ length: 6 }, (_, index) => index)
const FIVE_PER_ROW = 5
/** En celular, una fila que se desliza: empieza en el margen de la pantalla y pasa por debajo de él hasta el borde. Desde `sm`, una rejilla con todas a la vista. */
const ROW = "bleed-page flex gap-stack pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:p-0"
const TILE = "w-44 shrink-0 sm:w-auto"

const columnsFor = (count: number): string => (count <= FIVE_PER_ROW ? "xl:grid-cols-5" : "xl:grid-cols-6")

function TileSkeleton({ label, index }: { label?: string; index: number }) {
  return (
    <div className={cn("flex items-center gap-2 rounded-xl border border-border/60 p-2", TILE)}>
      <Skeleton className="size-6 rounded-md" />
      {label ? <span className="min-w-0 flex-1 truncate text-sm text-text-muted">{label}</span> : <Skeleton className={cn("h-3.5", index % 2 ? "w-16" : "w-20")} />}
      <Skeleton className="ml-auto h-4 w-6 rounded-full" />
    </div>
  )
}

/**
 * FILTER TILES
 *
 * Las fichas que reparten una lista y la filtran: categoría, estado o rol, cada una con cuántos hay.
 * Se elige una sola y siempre hay una elegida. Guardar el filtro (en la URL) y filtrar las filas es de
 * quien lo usa.
 */
export function FilterTiles({ title, label, hint, actions, items, value, onChange, loading = false, className, testId }: FilterTilesProps) {
  const { formatNumber } = useLocale()
  const columns = columnsFor(items.length || UNKNOWN_TILES.length)
  return (
    <section aria-label={label} className={cn("min-w-0 shrink-0", className)} data-slot="filter-tiles" data-testid={testId}>
      <div className="flex min-w-0 items-baseline gap-2 lg:mb-stack">
        <h2 className="shrink-0 text-sm font-semibold text-text-secondary max-lg:sr-only">{title}</h2>
        {hint && (
          <p className="min-w-0 flex-1 truncate text-ui text-text-muted max-lg:sr-only" data-testid={testId && `${testId}-hint`}>
            {hint}
          </p>
        )}
        {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {loading ? (
        <LoadingRegion label={label} className={cn(ROW, "overflow-hidden", columns)}>
          {items.length > 0 ? items.map((item, index) => <TileSkeleton key={item.value} label={item.label} index={index} />) : UNKNOWN_TILES.map((index) => <TileSkeleton key={index} index={index} />)}
        </LoadingRegion>
      ) : (
        <div role="radiogroup" aria-label={label} className={cn(ROW, "overflow-x-auto [scrollbar-width:thin] sm:overflow-visible", columns)}>
          {items.map((item) => (
            <OptionTile
              key={item.value}
              compact
              className={TILE}
              option={{ value: item.value, label: item.label, icon: item.icon, badge: item.count === undefined ? undefined : formatNumber(item.count) }}
              selected={item.value === value}
              onSelect={onChange}
            />
          ))}
        </div>
      )}
    </section>
  )
}
