/**
 * Qué acción es la principal, cuál se ve y cuál se pliega. No toca el navegador: la barra y la
 * cabecera de la web y las de la app (`apps/mobile`) deciden lo mismo.
 */
/**
 * Cuándo aparece una acción.
 *
 * `screen` es lo que se puede hacer en la pantalla mientras no hay nada
 * marcado; `single` lo que solo tiene sentido sobre un registro —editarlo, ver
 * su detalle—; `bulk` lo que se puede hacer con varios a la vez. Una acción
 * puede declarar varios: duplicar vale para uno y para diez.
 */
export type RailActionScope = "screen" | "single" | "bulk"

/** Lo que hace falta saber de una acción para repartirla. El icono y lo que hace los pone cada lado. */
export interface RailTierAction {
  label: string
  scope: readonly RailActionScope[]
  primary?: boolean
  overflow?: boolean
  filter?: boolean
  countInLabel?: boolean
}

/**
 * En qué contexto está la pantalla según lo que haya marcado.
 *
 * Vive aquí y no en cada componente porque la barra de escritorio y el botón
 * flotante de móvil son la misma pieza en dos formas: si contaran distinto,
 * girar el teléfono cambiaría las acciones disponibles.
 */
export function railModeFor(selectedCount: number): RailActionScope {
  if (selectedCount === 0) return "screen"
  return selectedCount === 1 ? "single" : "bulk"
}

/** Las que aplican a lo que hay marcado, en el orden en que se declararon. */
export function railActionsFor<T extends RailTierAction>(
  actions: readonly T[],
  selectedCount: number
): readonly T[] {
  const mode = railModeFor(selectedCount)
  return actions.filter((action) => action.scope.includes(mode))
}

/** «Duplicar (3)» con varios marcados; «Duplicar» con uno o ninguno. */
export function railActionLabel(action: Pick<RailTierAction, "label" | "countInLabel">, selectedCount: number): string {
  return action.countInLabel && selectedCount > 1
    ? `${action.label} (${selectedCount})`
    : action.label
}

/** «1 seleccionado» / «3 seleccionadas»: concuerda en número y en género. */
export function selectionLabel(count: number, gender: "f" | "m"): string {
  if (gender === "f") return count === 1 ? `${count} seleccionada` : `${count} seleccionadas`
  return count === 1 ? `${count} seleccionado` : `${count} seleccionados`
}

/**
 * El reparto de las acciones de pantalla en sus tres pesos: la principal, las
 * que se quedan a la vista y las que se pliegan en «más acciones».
 *
 * Vive aquí y no dentro de la barra porque la cabecera de la pantalla tiene
 * que repartirlas igual: si cada superficie decidiera por su cuenta, mover las
 * acciones de sitio les cambiaría la jerarquía.
 */
export function railScreenTiers<T extends RailTierAction>(actions: readonly T[]): {
  primary: T | undefined
  inline: readonly T[]
  folded: readonly T[]
} {
  const screen = railActionsFor(actions, 0)
  // Un filtro solo ocupa sitio si la persona lo puso a la vista; plegado no tiene sentido (ya está en Filtros).
  const folded = screen.filter((action) => !action.primary && action.overflow && !action.filter)
  // Un «⋮» con una sola opción no ayuda: esa acción se queda a la vista, como las demás.
  const loose = folded.length === 1 ? folded[0] : undefined
  return {
    primary: screen.find((action) => action.primary && !action.filter),
    inline: screen.filter((action) => !action.primary && (!action.overflow || action === loose)),
    folded: loose ? [] : folded,
  }
}

/** En una cabecera, además de la principal y de Clipper, cabe una sola secundaria. */
export const HEADER_SECONDARY_MAX = 1

/**
 * El reparto de una cabecera: la principal, una secundaria a la vista y el resto en «más acciones», primero lo que en
 * la barra iría a la vista y después lo plegado. Aquí el tope manda: un «⋮» con una sola opción se admite.
 */
export function headerTiers<T>(
  { primary, inline, folded }: { primary: T | undefined; inline: readonly T[]; folded: readonly T[] },
  secondaryMax: number = HEADER_SECONDARY_MAX
): { primary: T | undefined; inline: readonly T[]; menu: readonly (readonly T[])[] } {
  return { primary, inline: inline.slice(0, secondaryMax), menu: [inline.slice(secondaryMax), folded].filter((group) => group.length > 0) }
}

/**
 * Con algo marcado: qué se ve y qué se pliega en «más acciones».
 *
 * Lo declarado `overflow` se pliega siempre; de lo demás entran las primeras
 * `inlineLimit` y el resto se pliega también. Un único sobrante se queda fuera
 * del menú porque desplegarlo cuesta más que mirarlo. Lo usan la barra y la
 * cabecera de la tabla, para que cambiar de sitio las acciones no las cambie.
 */
export function railSelectionTiers<T extends RailTierAction>(
  actions: readonly T[],
  selectedCount: number,
  inlineLimit: number
): { inline: readonly T[]; folded: readonly T[] } {
  const forMode = railActionsFor(actions, selectedCount)
  const visible = forMode.filter((action) => !action.overflow)
  const shown = new Set(visible.slice(0, inlineLimit))
  const rest = forMode.filter((action) => !shown.has(action))
  if (rest.length <= 1) return { inline: forMode, folded: [] }
  return { inline: forMode.filter((action) => shown.has(action)), folded: rest }
}
