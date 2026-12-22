import type * as React from "react";

/** Un resultado de un motor propio: qué es, dónde está y la frase que responde. */
export interface SearchHit {
  id: string;
  title: string;
  /** Dónde está, de lo general a lo concreto: `["Botón", "Tamaños"]` se lee «Botón › Tamaños». */
  path?: readonly string[];
  /** La frase donde aparece lo buscado. */
  snippet?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onSelect: () => void;
}

export interface SearchHitGroup {
  id: string;
  /** Rotula el grupo y su pestaña. */
  label: string;
  hits: readonly SearchHit[];
}

/** La respuesta directa a una pregunta, antes que la lista. */
export interface SearchAnswer {
  title: string;
  text: string;
  /** De dónde sale; se abre al elegirla. */
  source: SearchHit;
}

export interface SearchOutcome {
  answer?: SearchAnswer;
  groups: readonly SearchHitGroup[];
  /** Lo que se buscó de verdad, si lo escrito tenía un error. */
  corrected?: string;
}

/** Un buscador propio en lugar del filtro por palabras: la documentación, un centro de ayuda. */
export interface SearchEngine {
  search: (query: string) => SearchOutcome;
  /** Un resultado por su id, para «Últimas búsquedas»; `undefined` si ya no existe. */
  find: (id: string) => SearchHit | undefined;
  /** Prepara el índice al abrir por primera vez. Mientras, la búsqueda enseña que está cargando. */
  load?: () => Promise<void>;
  /** Búsquedas de muestra antes de escribir: enseñan hasta dónde llega. */
  examples?: readonly string[];
}
