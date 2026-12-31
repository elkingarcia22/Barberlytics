import * as React from "react"
import { createPortal } from "react-dom"
import { ScreenActionsRow } from "@/components/action-rail/CompactActionsRow"
import { cn } from "@/lib/utils"
import { usePageHeaderExtras } from "./pageHeaderExtras"
import { usePageActionsRef } from "./pageActionsSlot"
import { usePageTitleHost } from "./pageTitleSlot"

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode
  description?: string
  /** La descripción en pantalla chica: una más corta, o `false` si allí el título ya lo dice. Por defecto, la misma. */
  phoneDescription?: string | false
  breadcrumbs?: React.ReactNode
  actions?: React.ReactNode
  /** Lo que acompaña a las acciones en todas las pantallas (el agente de IA). Por defecto, lo que provea el layout; `null` lo quita. */
  extras?: React.ReactNode
  meta?: React.ReactNode
}

/**
 * PageHeader
 * 
 * Top-level header for application pages.
 * Organizes titles, navigation context (breadcrumbs), primary actions and metadata in a consistent enterprise layout.
 *
 * Por debajo de 1024 px, dentro del marco, el título sube entero a la cabecera y aquí queda solo lo que aporta: la
 * descripción completa, los datos y las acciones propias. Sin nada de eso no ocupa sitio.
 */
export function PageHeader({
  title,
  description,
  phoneDescription = description,
  breadcrumbs,
  actions,
  extras,
  meta,
  className,
  ...props
}: PageHeaderProps) {
  const inherited = usePageHeaderExtras()
  const resolvedExtras = extras === undefined ? inherited : extras
  // El hueco donde una pantalla lleva sus acciones cuando no van en la barra (`ScreenActions`).
  const actionsRef = usePageActionsRef()
  const titleHost = usePageTitleHost()

  if (titleHost) {
    return (
      <>
        {createPortal(<h1 className="text-lg font-semibold leading-tight tracking-tight text-foreground [overflow-wrap:anywhere]">{title}</h1>, titleHost)}
        {(phoneDescription || meta || actions || resolvedExtras) && (
          // Unas acciones que se fueron a la fila de la pantalla no pintan nada aquí: entonces tampoco queda hueco.
          <div className={cn("flex flex-col gap-2 pb-4 empty:hidden [&:not(:has(>:not(:empty)))]:hidden", className)} {...props}>
            {phoneDescription && (
              <p data-slot="page-description" className="text-sm text-muted-foreground">
                {phoneDescription}
              </p>
            )}
            {meta && <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">{meta}</div>}
            <div className="flex flex-wrap items-center gap-2 empty:hidden">
              {actions}
              {resolvedExtras}
            </div>
          </div>
        )}
        <ScreenActionsRow place="header" className="mb-section" />
      </>
    )
  }

  return (
    <div className={cn("flex flex-col gap-4 pb-6", className)} {...props}>
      {breadcrumbs && <div>{breadcrumbs}</div>}
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* El título cede el ancho a las acciones: la descripción se corta antes que empujarlas a otra línea. */}
        <div className="min-w-0 space-y-1 md:flex-1 md:basis-64">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {/* En escritorio, una línea (en el teléfono salta y se lee entera: no hay puntero que la descubra). Si no cabe se corta con «…» y el texto completo sale en el tooltip
              global de texto cortado (`TruncationTooltip`, montado en los providers). */}
          {description && (
            <p data-slot="page-description" className="text-muted-foreground lg:line-clamp-1">
              {description}
            </p>
          )}
        </div>
        
        {/* Se parte en varias líneas antes que salirse: con un panel al lado
            la cabecera se estrecha y una fila larga de acciones no cabe. Vacía
            no ocupa sitio (`empty:hidden`), pero su hueco sigue ahí. */}
        <div className="flex min-w-0 flex-wrap items-center gap-3 empty:hidden md:max-w-[70%] md:justify-end">
          {actionsRef && <div ref={actionsRef} className="contents" data-page-actions />}
          {actions}
          {resolvedExtras}
        </div>
      </div>

      {meta && (
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {meta}
        </div>
      )}
    </div>
  )
}
