import type * as React from "react"
import type { SearchActionItem } from "@/components/search"
import type { RailActionGroupId } from "./railGroups"
import { railScreenTiers, type RailActionScope } from "./railTiers"

export { HEADER_SECONDARY_MAX, headerTiers, railActionLabel, railActionsFor, railModeFor, railScreenTiers, railSelectionTiers, selectionLabel, type RailActionScope } from "./railTiers"

export interface RailActionSpec {
  id: string
  label: string
  icon: React.ReactNode
  scope: readonly RailActionScope[]
  tone?: "default" | "danger"
  /** La acción rellena del final. Solo una, y solo con `scope: ["screen"]`. */
  primary?: boolean
  /**
   * Se pliega en «más acciones» en vez de ocupar sitio. Es para lo que se
   * toca una vez y se olvida —una configuración, un alta de catálogo—: sigue
   * estando, pero no compite con lo que se hace a diario.
   */
  overflow?: boolean
  /**
   * Un filtro rápido de la pantalla («Sin confirmar», «Solo huecos»), no una
   * acción: no sale en la barra salvo que la persona lo elija en «Editar
   * acciones», y tocarlo lo enciende o lo apaga. `active` dice si está puesto.
   */
  filter?: boolean
  /** Con `filter`: el filtro está puesto. El botón se ve pulsado. */
  active?: boolean
  /** En pantalla chica, su bloque en la hoja de «⋮». Por defecto, «Acciones», o «Ver» si es un filtro. */
  group?: RailActionGroupId
  /** En la hoja de «⋮», a la derecha: cómo está ahora («Semana», «2 puestos»). */
  value?: string
  /** Añade el recuento a la etiqueta cuando hay varios: «Duplicar (3)». */
  countInLabel?: boolean
  /** Por qué no se puede ahora. La deja a la vista, apagada y explicada. */
  blockedReason?: string | null
  /**
   * Pregunta antes de hacerlo. Para lo que no tiene vuelta —cancelar envíos,
   * borrar—: la barra, el botón flotante y la cabecera piden el sí con la misma
   * ventana si la pantalla pasa sus acciones por `useRailConfirm`.
   */
  confirm?: RailActionConfirm
  onSelect?: () => void
}

/** Lo que pregunta una acción con `confirm` antes de correr. */
export interface RailActionConfirm {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
}

/**
 * Las acciones de pantalla tal como las ofrece la búsqueda general: la
 * principal primero, luego las de a diario y al final las plegadas. Las que
 * necesitan algo marcado se quedan fuera: desde la búsqueda no hay selección.
 */
export function toSearchActions(actions: readonly RailActionSpec[]): readonly SearchActionItem[] {
  const { primary, inline, folded } = railScreenTiers(actions)
  return [...(primary ? [primary] : []), ...inline, ...folded].map((action) => ({
    id: action.id,
    label: action.label,
    icon: action.icon,
    blockedReason: action.blockedReason,
    onSelect: () => action.onSelect?.(),
  }))
}

/**
 * Un filtro rápido declarado como acción de la barra: no sale hasta que la
 * persona lo elige en «Editar acciones» y, puesto, se enciende y se apaga.
 * El id lleva `filter-` delante para no chocar con una acción del mismo nombre.
 */
export function railFilterAction(filter: {
  id: string
  label: string
  icon: React.ReactNode
  active: boolean
  onToggle: () => void
  blockedReason?: string | null
}): RailActionSpec {
  return {
    id: `filter-${filter.id}`,
    label: filter.label,
    icon: filter.icon,
    scope: ["screen"],
    filter: true,
    active: filter.active,
    blockedReason: filter.blockedReason ?? null,
    onSelect: filter.onToggle,
  }
}

/**
 * Si todos los marcados admiten una acción. Con varios clientes marcados solo
 * se ofrece lo que comparten: una acción que vale para unos y no para otros
 * no sale, en vez de salir apagada o de aplicarse a medias.
 */
export function sharedBy<T>(items: readonly T[], test: (item: T) => boolean): boolean {
  return items.length > 0 && items.every(test)
}
