import * as React from "react"
import { Search } from "@/icons/glyphs/Search";
import { X } from "@/icons/glyphs/X";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type ActiveFilter = {
  id: string
  label: string
  value?: string
  onRemove?: () => void
}

export type FilterBarProps = {
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: React.ReactNode
  actions?: React.ReactNode
  activeFilters?: ActiveFilter[]
  onClearFilters?: () => void
  /**
   * `"card"` (por defecto) es la tarjeta propia, encima de una tabla o un grid. `"inset"` quita la tarjeta para usar
   * la barra dentro de un panel que ya es tarjeta —los filtros de su lista, en su cabecera—: búsqueda y controles en una
   * sola línea desde `lg` (la búsqueda ocupa lo que sobra), sin caja dentro de caja. Más angosto, se apilan.
   */
  variant?: "card" | "inset"
  className?: string
}

export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  filters,
  actions,
  activeFilters = [],
  onClearFilters,
  variant = "card",
  className,
}: FilterBarProps) {
  const hasActiveFilters = activeFilters.length > 0
  const inset = variant === "inset"

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className={cn("flex flex-col justify-between gap-4", inset ? "" : "md:flex-row md:items-center bg-surface p-5 border border-border/60 rounded-2xl shadow-card")}>
        <div className={cn("flex flex-1 flex-col gap-3", inset ? "lg:flex-row lg:items-center" : "md:flex-row md:items-center gap-4")}>
          {onSearchChange && (
            <div className={cn("relative w-full", inset ? "lg:min-w-48 lg:flex-1" : "md:w-64")}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
          )}
          {filters && <div className={cn("flex flex-wrap items-center gap-2", inset && (onSearchChange ? "lg:shrink-0 lg:flex-nowrap" : "w-full lg:min-w-0 lg:flex-1"))}>{filters}</div>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      {hasActiveFilters && (
        <div className={cn("flex flex-wrap items-center gap-2", !inset && "px-1")}>
          {activeFilters.map((filter) => (
            <Badge
              key={filter.id}
              variant="secondary"
              className="flex items-center gap-1 pl-2 pr-1 py-1 h-7 border-border/60 bg-secondary/50"
            >
              <span className="text-muted-foreground mr-1">{filter.label}:</span>
              <span className="font-medium">{filter.value}</span>
              <button
                type="button"
                aria-label={`Remover filtro ${filter.label}`}
                title={`Remover filtro ${filter.label}`}
                onClick={filter.onRemove}
                className="ml-1 rounded-full outline-none hover:bg-muted p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {onClearFilters && hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-7 px-2 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/5 transition-colors flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              Limpiar filtros
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
