import { AI_SCENES } from "./ai";
import { BLOCKS_SCENES } from "./blocks";
import { BUTTON_SCENES } from "./button";
import { CHARTS_SCENES } from "./charts";
import { DATA_SCENES } from "./data";
import { FEEDBACK_SCENES } from "./feedback";
import { FORMS_SCENES } from "./forms";
import { LAYOUT_SCENES } from "./layout";
import { SELECTION_SCENES } from "./selection";
import type { PieceScenes, Scene, SceneSection } from "./types";
import { UI_SCENES } from "./ui";
import { UTILITY_SCENES } from "./utility";

/** Todas las escenas, por id de ficha. */
export const SCENES: Readonly<Record<string, PieceScenes>> = {
  ...BUTTON_SCENES,
  ...UI_SCENES,
  ...FORMS_SCENES,
  ...SELECTION_SCENES,
  ...DATA_SCENES,
  ...BLOCKS_SCENES,
  ...LAYOUT_SCENES,
  ...FEEDBACK_SCENES,
  ...CHARTS_SCENES,
  ...AI_SCENES,
  ...UTILITY_SCENES,
};

/** «tipos.cifra» de una pieza; `undefined` si no hay o en la app no existe. */
export function findScene(piece: string, scene: string | undefined): Exclude<Scene, { skip: string }> | undefined {
  if (!scene) return undefined;
  const dot = scene.indexOf(".");
  const found = SCENES[piece]?.[scene.slice(0, dot) as SceneSection]?.[scene.slice(dot + 1)];
  return found && !("skip" in found) ? found : undefined;
}
