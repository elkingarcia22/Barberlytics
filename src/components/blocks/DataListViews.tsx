import * as React from "react"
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
  className?: string
}

/**
 * Las pestañas de vista de una lista, en la cabecera de su tabla, entre el
 * buscador y los filtros. Miden lo mismo que los demás controles de la
 * cabecera (32 px de alto) para que la fila se lea pareja; la pista y el
 * activo son los de las pestañas `view`, así se reconocen como la misma pieza.
 * Las flechas mueven entre pestañas, como en cualquier `tablist`.
 */
export function DataListViews({ views, value, onChange, label, className }: DataListViewsProps) {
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
              active ? "bg-surface font-semibold text-primary shadow-card ring-1 ring-border" : "font-medium text-text-secondary hover:text-text-primary"
            )}
          >
            {view.icon}
            {view.label}
            {view.count !== undefined && view.count > 0 && (
              <span className={cn("min-w-[1.25rem] rounded-full px-1.5 text-[10px] font-semibold leading-4 tabular-nums", active ? "bg-primary text-primary-foreground" : "bg-muted text-text-secondary")}>
                {view.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
