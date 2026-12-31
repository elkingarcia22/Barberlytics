import { railScreenTiers, type RailTierAction } from "./railTiers"

/** En qué bloque de la hoja de «más acciones» va una acción: lo que cambia la vista, lo que se hace o los ajustes. */
export type RailActionGroupId = "view" | "do" | "settings"

/** Lo que hace falta saber de una acción para ponerla en su bloque. */
export interface RailGroupedAction extends RailTierAction {
  tone?: "default" | "danger"
  group?: RailActionGroupId
}

/** Un bloque de la hoja. `danger` va siempre al final y sin título. */
export interface RailActionGroup<T> {
  id: RailActionGroupId | "danger"
  actions: readonly T[]
}

const ORDER: readonly RailActionGroupId[] = ["view", "do", "settings"]

const groupOf = (action: RailGroupedAction): RailActionGroupId => action.group ?? (action.filter ? "view" : "do")

/**
 * La hoja de «más acciones» en el teléfono, en la web chica y en la app: todo lo de la pantalla menos la principal,
 * que tiene su propio botón. Primero lo que cambia la vista, luego lo que se hace, los ajustes y, al final, lo peligroso.
 */
export function railActionGroups<T extends RailGroupedAction>(actions: readonly T[]): readonly RailActionGroup<T>[] {
  const { inline, folded } = railScreenTiers(actions)
  const rest = [...inline, ...folded]
  const calm = rest.filter((action) => action.tone !== "danger")
  const danger = rest.filter((action) => action.tone === "danger")
  const groups: RailActionGroup<T>[] = ORDER.map((id) => ({ id, actions: calm.filter((action) => groupOf(action) === id) }))
  return [...groups, { id: "danger" as const, actions: danger }].filter((group) => group.actions.length > 0)
}
