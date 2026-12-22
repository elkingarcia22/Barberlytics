import { AI_SCENES } from "./ai";
import { BLOCKS_SCENES } from "./blocks";
import { BUTTON_SCENES } from "./button";
import { CHARTS_SCENES } from "./charts";
import { DATA_SCENES } from "./data";
import { FEEDBACK_SCENES } from "./feedback";
import { FORMS_SCENES } from "./forms";
import { LAYOUT_SCENES } from "./layout";
import { SELECTION_SCENES } from "./selection";
import { AI_PARTS } from "./ai.parts";
import { BLOCKS_PARTS } from "./blocks.parts";
import { BUTTON_PARTS } from "./button.parts";
import { CHARTS_PARTS } from "./charts.parts";
import { DATA_PARTS } from "./data.parts";
import { FEEDBACK_PARTS } from "./feedback.parts";
import { FORMS_PARTS } from "./forms.parts";
import { LAYOUT_PARTS } from "./layout.parts";
import { SELECTION_PARTS } from "./selection.parts";
import { UI_PARTS } from "./ui.parts";
import { UTILITY_PARTS } from "./utility.parts";
import type { PieceScenes, Scene, SceneSection } from "./types";
import { UI_SCENES } from "./ui";
import { UTILITY_SCENES } from "./utility";

/** Las secciones de una pieza vienen de dos archivos: sus muestras, y su anatomía con sus tamaños (`.parts`). */
function merge(families: readonly Readonly<Record<string, PieceScenes>>[]): Readonly<Record<string, PieceScenes>> {
  return families.reduce<Record<string, PieceScenes>>((all, family) => Object.entries(family).reduce((next, [id, sections]) => ({ ...next, [id]: { ...next[id], ...sections } }), all), {});
}

/** Todas las escenas, por id de ficha. */
export const SCENES = merge([
  BUTTON_SCENES,
  BUTTON_PARTS,
  UI_SCENES,
  UI_PARTS,
  FORMS_SCENES,
  FORMS_PARTS,
  SELECTION_SCENES,
  SELECTION_PARTS,
  DATA_SCENES,
  DATA_PARTS,
  BLOCKS_SCENES,
  BLOCKS_PARTS,
  LAYOUT_SCENES,
  LAYOUT_PARTS,
  FEEDBACK_SCENES,
  FEEDBACK_PARTS,
  CHARTS_SCENES,
  CHARTS_PARTS,
  AI_SCENES,
  AI_PARTS,
  UTILITY_SCENES,
  UTILITY_PARTS,
]);

/** «tipos.cifra» de una pieza; `undefined` si no hay o en la app no existe. */
export function findScene(piece: string, scene: string | undefined): Exclude<Scene, { skip: string }> | undefined {
  if (!scene) return undefined;
  const dot = scene.indexOf(".");
  const found = SCENES[piece]?.[scene.slice(0, dot) as SceneSection]?.[scene.slice(dot + 1)];
  return found && !("skip" in found) ? found : undefined;
}
