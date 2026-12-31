import type * as React from "react"
import { ScreenActionsRow } from "@/components/action-rail"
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
  /** La descripción en pantalla chica: una más corta, o `false` si el título ya lo dice. */
  phoneDescription?: string | false
  /** La foto o el icono de lo que se abre, antes del título: la ficha de una persona. */
  leading?: React.ReactNode
  /** Datos sueltos bajo el título: «8 barberos», «6 trabajan hoy». */
  meta?: React.ReactNode
  /** Las acciones de la pantalla, cuando no las pone ella misma en la barra. */
  actions?: React.ReactNode
  /** Las pantallas del módulo. Con una sola no hay tira. */
  tabs?: readonly TabItem[]
  /**
   * En pantalla chica, si la cabecera lleva «Atrás». Por defecto, solo sin pestañas: una pestaña del módulo no tiene de
   * dónde volver. La ficha de un registro o una página de adentro que sí tiene pestañas lo pide con `back`.
   */
  back?: boolean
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
export function ModuleShell({ breadcrumbs, title, description, phoneDescription, leading, meta, actions, tabs = [], back = tabs.length < 2, tab, onTabChange, forbidden, className, children }: ModuleShellProps) {
  // En pantalla chica y sin una lista que las lleve, las acciones van aquí.
  const isRecord = leading !== undefined
  const actionsRow = <ScreenActionsRow place="module" className="mb-section" />
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)} data-slot="module-shell">
      <ShellHeaderSlot>
        <Breadcrumbs items={breadcrumbs} back={back} />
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
          phoneDescription={phoneDescription}
          meta={meta}
          actions={forbidden ? undefined : actions}
        />
      )}
      {forbidden ? (
        <EmptyState icon="lock" title={forbidden} />
      ) : (
        <>
          {/* En la ficha de un registro las acciones son del registro, sin importar la pestaña: van antes. Si no, son de la pestaña. */}
          {isRecord && actionsRow}
          {tabs.length > 1 && <ThemaTabs className="mb-section" variant="page" fitContent tabs={[...tabs]} activeTabId={tab ?? tabs[0].id} onTabChange={(id) => onTabChange?.(id)} />}
          {!isRecord && actionsRow}
          {children}
        </>
      )}
    </div>
  )
}
