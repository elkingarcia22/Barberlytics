import { railActionGroups } from "@/components/action-rail/railGroups";
import { railScreenTiers } from "@/components/action-rail/railTiers";

import type { ActionGroupId, RailAction } from "./actionTypes";

/** Un bloque de la hoja de «Más acciones». */
export interface ActionGroup {
  id: ActionGroupId | "danger";
  /** Sin título cuando la hoja tiene un solo bloque, y en lo peligroso. */
  title?: string;
  actions: readonly RailAction[];
}

const TITLES: Readonly<Record<ActionGroupId, string>> = { view: "Ver", do: "Acciones", settings: "Ajustes" };

/** La principal de la pantalla: abre la fila de acciones; en la agenda es el botón redondo. */
export const primaryActionOf = (actions: readonly RailAction[]): RailAction | undefined => railScreenTiers(actions).primary;

/** Lo demás de la pantalla, por grupos y en el mismo orden que la web chica. */
export function actionGroups(actions: readonly RailAction[]): readonly ActionGroup[] {
  const groups = railActionGroups(actions);
  const calm = groups.filter((group) => group.id !== "danger");
  return groups.map(({ id, actions: own }) => (id === "danger" || calm.length === 1 ? { id, actions: own } : { id, title: TITLES[id], actions: own }));
}
