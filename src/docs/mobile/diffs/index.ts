import type { PieceDiff } from "./types";
import { ASPECTS, type PieceSpec, type Reference } from "./spec";
import { PIECE_SPECS } from "./fichas";

export type { PieceDiff } from "./types";
export { ASPECTS } from "./spec";

const fromSpec = (spec: PieceSpec): PieceDiff[] => ASPECTS.map((aspect) => ({ label: aspect.label, ...spec.aspects[aspect.id] }));

/**
 * Lo propio de cada pieza, por id: los siete aspectos fijos de su investigación (`fichas/`), en el mismo
 * orden para todas. El detalle y las fuentes viven en `docs/movil/piezas/<id>.md`.
 */
export const PIECE_DIFFS: Readonly<Record<string, readonly PieceDiff[]>> = Object.fromEntries(
  Object.entries(PIECE_SPECS).map(([id, spec]) => [id, fromSpec(spec)])
);

/** «Cómo lo resuelven otros»: las referencias de la investigación de cada pieza. */
export const PIECE_REFERENCES: Readonly<Record<string, readonly Reference[]>> = Object.fromEntries(Object.entries(PIECE_SPECS).map(([id, spec]) => [id, spec.references]));
