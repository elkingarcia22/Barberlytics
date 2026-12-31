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
  /** En vez del recuadro del icono: la foto de una persona. */
  media?: React.ReactNode;
  actionLabel?: string;
  /** Lo que más se hace con este resultado sin abrirlo («Agendar» en un cliente). Va en su propio botón, al final de la fila. */
  secondaryAction?: { label: string; icon?: React.ReactNode; onSelect: () => void };
  onSelect: () => void;
}

export interface SearchHitGroup {
  id: string;
  /** Rotula el grupo y su pestaña. */
  label: string;
  hits: readonly SearchHit[];
  /** Cuántos salen en «Todo»; cinco si no se dice. El resto, en su pestaña. */
  maxInAll?: number;
}

/** La respuesta directa a una pregunta, antes que la lista. */
export interface SearchAnswer {
  title: string;
  /** Una idea por línea. */
  text: string;
  /** Lo que se copia para usarlo: el import y un ejemplo, o un comando. */
  code?: string;
  /** De dónde sale; se abre al elegirla. */
  source: SearchHit;
  /** Solo dice que no se encontró: cuenta como búsqueda sin respuesta. */
  isFallback?: boolean;
}

export interface SearchOutcome {
  answer?: SearchAnswer;
  groups: readonly SearchHitGroup[];
  /** Lo que se buscó de verdad, si lo escrito tenía un error. */
  corrected?: string;
  /** Se buscó algo y no hay respuesta que darle. */
  unanswered?: boolean;
  /** Lo escrito es una pregunta: preguntarle al agente va antes que la lista. */
  isQuestion?: boolean;
  /** Faltan resultados por llegar: no se dice «Nada» todavía. */
  isPending?: boolean;
  /** Algo que quien busca debe saber, como que una parte no cargó. */
  notice?: string;
}

/** Una búsqueda que no resolvió: porque no había respuesta o porque quien buscó dijo que no le sirvió. */
export interface SearchReport {
  query: string;
  reason: "unanswered" | "unhelpful";
  /** Lo primero que se le enseñó. */
  shown?: string;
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
  /** Recibe lo que no se resolvió, para mejorar las respuestas. Con esto sale «No me sirvió» bajo los resultados. */
  report?: (report: SearchReport) => void;
}
