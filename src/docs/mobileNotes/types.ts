import type { NoteStageId } from "./stages";

/**
 * «En móvil» de cada fundamento y de cada guía: qué cambia ese tema en el teléfono. Es la única
 * fuente: la lee el grupo «En móvil» de la página, el mapa de Fundamentos › Móvil y el buscador.
 */
export interface MobileNote {
  id: string;
  title: string;
  /** Cómo es en la web, en una o dos frases. */
  web: string;
  /** Cómo es en la app. */
  app: string;
  /** La pieza de la app que lo enseña viva (id de ficha). */
  piece?: string;
  /** La muestra de esa pieza que explica justo esto («tipos.default»). Sin ella, la pieza entera. */
  scene?: string;
  /** La pieza de la web, si allí lo hace otra. Sin ella, la misma ficha con la misma muestra. */
  webPiece?: string;
  webScene?: string;
  /** Una escena propia, cuando la nota habla de una medida, un movimiento o una forma de trabajar y no de una pieza. */
  stage?: NoteStageId;
}

export interface PageMobileNotes {
  /** En una frase: qué cambia. Es lo que sale en el mapa. */
  lead: string;
  items: readonly MobileNote[];
}
