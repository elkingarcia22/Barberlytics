import * as React from "react"
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SELECTED_SEGMENT } from "@/components/ui/selectedSegment"
import { cn } from "@/lib/utils"

/** Una vista de la lista: «Por hacer», «Fijos», «Pendientes». */
export interface DataListView {
  id: string
  label: string
  /** Cuántos hay en esa vista; sin él no lleva insignia. */
  count?: number
  icon?: React.ReactNode
}

export interface DataListViewsProps {
  views: readonly DataListView[]
  value: string
  onChange: (id: string) => void
  /** Qué eligen estas pestañas, para lectores de pantalla: «Vista», «Tipo de gasto». */
  label: string
  /**
   * `tabs` (por defecto): pestañas a la vista. `select`: un botón con la vista elegida y su cuenta que abre la lista;
   * para cuando hay muchas vistas o la cabecera no cabe en una línea.
   */
  variant?: "tabs" | "select"
  className?: string
}

/**
 * Las pestañas de vista de una lista, en la cabecera de su tabla, entre el
 * buscador y los filtros. Miden lo mismo que los demás controles de la
 * cabecera (32 px de alto) para que la fila se lea pareja; la pista y el
 * activo son los de las pestañas `view`, así se reconocen como la misma pieza.
 * Las flechas mueven entre pestañas, como en cualquier `tablist`.
 */
export function DataListViews({ views, value, onChange, label, variant = "tabs", className }: DataListViewsProps) {
  if (variant === "select") return <DataListViewSelect views={views} value={value} onChange={onChange} label={label} className={className} />
  return <DataListViewTabs views={views} value={value} onChange={onChange} label={label} className={className} />
}

/** La cuenta de una vista, en la misma insignia que las pestañas. */
function ViewCount({ count, active }: { count?: number; active: boolean }) {
  if (count === undefined || count <= 0) return null
  return (
    <span className={cn("min-w-[1.25rem] rounded-full px-1.5 text-center text-micro font-semibold leading-4 tabular-nums", active ? "bg-primary text-primary-foreground" : "bg-muted text-text-secondary")}>
      {count}
    </span>
  )
}

/**
 * Las vistas en un menú: el botón dice cuál está puesta y cuántas hay en ella; al abrirlo, todas con su cuenta. Del
 * mismo alto que los demás controles de la cabecera.
 */
function DataListViewSelect({ views, value, onChange, label, className }: Omit<DataListViewsProps, "variant">) {
  const current = views.find((view) => view.id === value) ?? views[0]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" aria-label={`${label}: ${current.label}`} className={cn("shrink-0", className)} data-testid="data-list-view-select">
          {current.icon}
          {current.label}
          <ViewCount count={current.count} active />
          <ChevronDown className="text-text-muted" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {views.map((view) => (
            <DropdownMenuRadioItem key={view.id} value={view.id} className="gap-2">
              {view.icon}
              <span className="flex-1">{view.label}</span>
              <ViewCount count={view.count} active={view.id === value} />
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DataListViewTabs({ views, value, onChange, label, className }: Omit<DataListViewsProps, "variant">) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const move = (from: number, step: number) => {
    const next = (from + step + views.length) % views.length
    refs.current[next]?.focus()
    onChange(views[next].id)
  }
  return (
    <div role="tablist" aria-label={label} className={cn("inline-flex h-8 shrink-0 items-center gap-0.5 rounded-lg bg-tab-track p-0.5", className)}>
      {views.map((view, index) => {
        const active = view.id === value
        return (
          <button
            key={view.id}
            ref={(element) => {
              refs.current[index] = element
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(view.id)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") move(index, 1)
              else if (event.key === "ArrowLeft") move(index, -1)
              else return
              event.preventDefault()
            }}
            className={cn(
              "flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>svg]:size-3.5",
              active ? cn("font-semibold text-primary", SELECTED_SEGMENT) : "font-medium text-text-secondary hover:text-text-primary"
            )}
          >
            {view.icon}
            {view.label}
            <ViewCount count={view.count} active={active} />
          </button>
        )
      })}
    </div>
  )
}
