import type * as React from "react";

/**
 * Las secciones de la ficha que enseñan la pieza. Un ejemplo sin sección propia va en «casos». «anatomia» es una
 * sola escena, `pieza`, con sus `parts`. «ejemplos» son los de «Código»: enteros, para copiar. «datos» son las
 * recetas de «Con datos reales».
 */
export type SceneSection = "tipos" | "casos" | "estados" | "tamanos" | "anatomia" | "ejemplos" | "datos";

/** Una parte numerada de la anatomía. */
export interface ScenePart {
  /** Qué es, como se lee en la lista. */
  mark: string;
  /**
   * Dónde está: un texto que se lee en ella tal cual, o `css:` y un selector para lo que no tiene texto. Con
   * ` ^2` al final sube dos cajas (de un título a su fila). Con varios, la caja que los abarca.
   * Lo resuelve la doc (`src/docs/mobile/partLocator.ts`); `e2e/anatomy.spec.ts` comprueba que existan todas.
   */
  at: string | readonly string[];
}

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
  /** La entradilla de la sección, si la de la web ya no es cierta en la app. Basta en una escena. */
  lead?: string;
  /** Solo en «anatomia». */
  parts?: readonly ScenePart[];
  /** Solo en «datos»: en qué fijarse. */
  points?: readonly string[];
  /** Solo en «datos»: el componente cuyo código se copia, sin el marco de la receta. */
  source?: (props: never) => React.ReactElement;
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
