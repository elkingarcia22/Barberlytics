import * as React from "react"
import { useT } from "@/i18n";
import { X } from "@/icons/glyphs/X";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { cn } from "@/lib/utils"
import { SearchField } from "@/components/search/SearchField"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type ActiveFilter = {
  id: string
  label: string
  value?: string
  onRemove?: () => void
}

export type FilterBarProps = {
  /** El nombre de la barra, a la izquierda: «Filtros». En un tablero, donde no hay búsqueda. */
  title?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: React.ReactNode
  actions?: React.ReactNode
  activeFilters?: ActiveFilter[]
  /** De cuánto salen las cifras con lo elegido: «28 respuestas de 140 visitas». Va debajo, junto a «Limpiar». */
  summary?: React.ReactNode
  /** «Limpiar», junto a los chips o al resumen; sin ninguno de los dos no sale. */
  onClearFilters?: () => void
  clearLabel?: string
  /** El nombre accesible del botón que quita un chip. */
  removeLabel?: (filter: ActiveFilter) => string
  /**
   * `"card"` (por defecto) es la tarjeta propia, encima de una tabla, un grid o un tablero. `"inset"` quita la tarjeta
   * para usar la barra dentro de un panel que ya lo es —los filtros de su lista, en su cabecera—: búsqueda y controles en
   * una sola línea desde `lg`, sin caja dentro de caja. `"plain"` son solo los controles en fila, sobre el fondo de la
   * página: el alcance de un informe.
   */
  variant?: "card" | "inset" | "plain"
  className?: string
  "aria-label"?: string
  "data-testid"?: string
  clearTestId?: string
}

export function FilterBar({
  title,
  searchValue = "",
  onSearchChange,
  searchPlaceholder: searchPlaceholderProp,
  filters,
  actions,
  activeFilters = [],
  summary,
  onClearFilters,
  clearLabel: clearLabelProp,
  removeLabel = (filter) => `Quitar filtro ${filter.label}`,
  variant = "card",
  className,
  "aria-label": ariaLabel,
  "data-testid": testId,
  clearTestId,
}: FilterBarProps) {
  const t = useT();
  const searchPlaceholder = searchPlaceholderProp ?? t("common.searchPlaceholder");
  const clearLabel = clearLabelProp ?? t("filters.clear");
  const inset = variant === "inset"
  const card = variant === "card"
  const hasFooter = activeFilters.length > 0 || Boolean(summary)
  const isScope = Boolean(title)

  return (
    <div role={ariaLabel ? "group" : undefined} aria-label={ariaLabel} data-testid={testId} className={cn("flex flex-col", isScope ? "gap-2" : "gap-4", className)}>
      <div
        className={cn(
          "flex flex-col justify-between",
          isScope ? "gap-3" : "gap-4",
          !inset && "md:flex-row md:items-center",
          card && "rounded-2xl border border-border/60 bg-surface shadow-card",
          card && (isScope ? "p-4" : "p-5")
        )}
      >
        {title && <h2 className="shrink-0 text-base font-semibold text-text-primary">{title}</h2>}
        <div className={cn("flex min-w-0 flex-1 flex-col gap-3", inset ? "lg:flex-row lg:items-center" : "md:flex-row md:items-center md:gap-4")}>
          {onSearchChange && (
            <SearchField value={searchValue} onChange={onSearchChange} placeholder={searchPlaceholder} className={inset ? "lg:min-w-48 lg:flex-1" : "md:w-64"} />
          )}
          {filters && (
            <div
              className={cn(
                "flex flex-wrap items-center gap-2",
                inset && (onSearchChange ? "lg:shrink-0 lg:flex-nowrap" : "w-full lg:min-w-0 lg:flex-1"),
                isScope && "min-w-0 flex-1 sm:justify-end",
                variant === "plain" && "w-full xl:flex-nowrap"
              )}
            >
              {filters}
            </div>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      {hasFooter && (
        <div className={cn("flex flex-wrap items-center gap-2", !inset && "px-1")}>
          {summary && <div className="text-sm text-text-secondary">{summary}</div>}
          {activeFilters.map((filter) => (
            <Badge
              key={filter.id}
              variant="secondary"
              // Con dedo la etiqueta deja ver la zona de toque de la ✕, que es más grande que ella.
              className="flex items-center gap-1 pl-2 pr-1 py-1 h-7 border-border/60 bg-secondary/50 pointer-coarse:overflow-visible"
            >
              <span className="text-muted-foreground mr-1">{filter.label}:</span>
              <span className="font-medium">{filter.value}</span>
              <button
                type="button"
                aria-label={removeLabel(filter)}
                title={removeLabel(filter)}
                onClick={filter.onRemove}
                className="tap-target ml-1 rounded-full outline-none hover:bg-muted p-1.5 -my-1"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {onClearFilters && (
            <Button
              variant="ghost"
              size="xs"
              onClick={onClearFilters}
              data-testid={clearTestId}
            >
              <RotateCcw />
              {clearLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
