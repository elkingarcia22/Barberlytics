import type * as React from "react";

/** Las tres secciones de la ficha que enseñan muestras sueltas. Un ejemplo sin sección propia va en «casos». */
export type SceneSection = "tipos" | "casos" | "estados";

interface LiveScene {
  /** Se monta como componente: puede usar hooks. */
  render: () => React.ReactElement;
  /** Solo si en la app se llama distinto o la nota de la web ya no es cierta. */
  label?: string;
  note?: string;
  /** Mide lo que mide su contenido (una etiqueta, un botón) y no el ancho del teléfono. */
  hug?: boolean;
  /** Una pantalla entera: ocupa el alto de un teléfono. */
  full?: boolean;
}

/** Lo que en la app no existe (pasar por encima, el foco del teclado): se dice por qué y la ficha no lo enseña. */
interface SkippedScene {
  skip: string;
}

export type Scene = LiveScene | SkippedScene;

/** Las escenas de una pieza, con los mismos ids que su ficha. */
export type PieceScenes = Partial<Record<SceneSection, Readonly<Record<string, Scene>>>>;

/**
 * Declara las escenas de una familia. Los ids van escritos tal cual (nada calculado): de este archivo sale
 * también el código que enseña la ficha (`scripts/scenes-manifest.mjs`).
 */
export function defineScenes<T extends Readonly<Record<string, PieceScenes>>>(scenes: T): Readonly<Record<string, PieceScenes>> {
  return scenes;
}
