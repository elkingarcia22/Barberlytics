import type { PieceDiff } from "./types";
import { ASPECTS, type PieceSpec } from "./spec";
import { PIECE_SPECS } from "./fichas";

export type { PieceDiff } from "./types";
export { ASPECTS } from "./spec";

const fromSpec = (spec: PieceSpec): PieceDiff[] => ASPECTS.map((aspect) => ({ label: aspect.label, ...spec.aspects[aspect.id] }));

/**
 * Lo propio de cada pieza, por id: los siete aspectos fijos de su investigación (`fichas/`), en el mismo
 * orden para todas. Las referencias (`spec.references`) y el detalle de `docs/movil/piezas/<id>.md` no se
 * enseñan en la ficha: son la guía para construir la pieza (skill `construir-pieza-movil`).
 */
export const PIECE_DIFFS: Readonly<Record<string, readonly PieceDiff[]>> = Object.fromEntries(
  Object.entries(PIECE_SPECS).map(([id, spec]) => [id, fromSpec(spec)])
);

