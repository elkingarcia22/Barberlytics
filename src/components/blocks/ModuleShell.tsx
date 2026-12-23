import type * as React from "react"
import { ShellHeaderSlot } from "@/components/app-shell/shellHeaderSlot"
import { EmptyState } from "@/components/feedback/EmptyState"
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs"
import { ThemaTabs, type TabItem } from "@/components/navigation/ThemaTabs"
import { PageHeader } from "@/components/utility/PageHeader"
import { cn } from "@/lib/utils"

type Crumbs = React.ComponentProps<typeof Breadcrumbs>["items"]

export interface ModuleShellProps {
  /** El camino hasta aquí. Va en la cabecera del marco, no en la página. */
  breadcrumbs: Crumbs
  /** El nombre del módulo. Sin él no hay cabecera: la pantalla que aún carga solo muestra el camino. */
  title?: React.ReactNode
  description?: string
  /** La foto o el icono de lo que se abre, antes del título: la ficha de una persona. */
  leading?: React.ReactNode
  /** Datos sueltos bajo el título: «8 barberos», «6 trabajan hoy». */
  meta?: React.ReactNode
  /** Las acciones de la pantalla, cuando no las pone ella misma en la barra. */
  actions?: React.ReactNode
  /** Las pantallas del módulo. Con una sola no hay tira. */
  tabs?: readonly TabItem[]
  tab?: string
  onTabChange?: (id: string) => void
  /** Por qué no se puede ver. Si viene, sustituye a las pestañas y al contenido. */
  forbidden?: string
  className?: string
  children?: React.ReactNode
}

/**
 * MODULE SHELL
 *
 * El marco de todas las pantallas de un módulo: el camino arriba, el título con su línea, la tira de
 * pestañas y la pantalla. Cada pestaña es una ruta: quien lo monta decide a dónde va. Sin permiso se
 * conserva el título —se sabe dónde se está— y en vez de la pantalla se dice por qué no se ve.
 */
export function ModuleShell({ breadcrumbs, title, description, leading, meta, actions, tabs = [], tab, onTabChange, forbidden, className, children }: ModuleShellProps) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)} data-slot="module-shell">
      <ShellHeaderSlot>
        {/* Una pestaña del módulo no tiene de dónde volver: en pantalla chica no lleva «Atrás». */}
        <Breadcrumbs items={breadcrumbs} back={tabs.length < 2} />
      </ShellHeaderSlot>
      {title !== undefined && (
        <PageHeader
          title={
            leading ? (
              <span className="flex items-center gap-3">
                {leading}
                <span className="min-w-0">{title}</span>
              </span>
            ) : (
              title
            )
          }
          description={description}
          meta={meta}
          actions={forbidden ? undefined : actions}
        />
      )}
      {forbidden ? (
        <EmptyState icon="lock" title={forbidden} />
      ) : (
        <>
          {tabs.length > 1 && <ThemaTabs className="mb-section" variant="page" fitContent tabs={[...tabs]} activeTabId={tab ?? tabs[0].id} onTabChange={(id) => onTabChange?.(id)} />}
          {children}
        </>
      )}
    </div>
  )
}
