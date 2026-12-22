import type { PieceDiff } from "./types";
import { DIFFS_BASE } from "./base";
import { DIFFS_MARCA } from "./marca";
import { DIFFS_DATOS } from "./datos";
import { DIFFS_ESTRUCTURA } from "./estructura";
import { DIFFS_IA } from "./ia";
import { DIFFS_FECHAS } from "./fechas";
import { DIFFS_FORMULARIOS } from "./formularios";
import { DIFFS_LISTAS } from "./listas";
import { DIFFS_NAVEGACION } from "./navegacion";
import { DIFFS_PRIMITIVOS } from "./primitivos";
import { DIFFS_SELECCION } from "./seleccion";

import { ASPECTS, type PieceSpec, type Reference } from "./spec";
import { PIECE_SPECS } from "./fichas";

export type { PieceDiff } from "./types";
export { ASPECTS } from "./spec";

/** Lo propio de cada pieza, por id de la ficha: las que ya están en la app y las que aún no (o nunca). */
const LEGACY_DIFFS: Readonly<Record<string, readonly PieceDiff[]>> = {
  ...DIFFS_PRIMITIVOS,
  ...DIFFS_NAVEGACION,
  ...DIFFS_FORMULARIOS,
  ...DIFFS_SELECCION,
  ...DIFFS_LISTAS,
  ...DIFFS_BASE,
  ...DIFFS_MARCA,
  ...DIFFS_DATOS,
  ...DIFFS_ESTRUCTURA,
  ...DIFFS_IA,
  ...DIFFS_FECHAS,
};

const fromSpec = (spec: PieceSpec): PieceDiff[] => ASPECTS.map((aspect) => ({ label: aspect.label, ...spec.aspects[aspect.id] }));

/**
 * Lo propio de cada pieza, por id. La ficha investigada (`fichas/`, siete aspectos fijos) manda; las que
 * aún no se investigan conservan sus filas anteriores hasta que llegue su lote.
 */
export const PIECE_DIFFS: Readonly<Record<string, readonly PieceDiff[]>> = {
  ...LEGACY_DIFFS,
  ...Object.fromEntries(Object.entries(PIECE_SPECS).map(([id, spec]) => [id, fromSpec(spec)])),
};

/** «Cómo lo resuelven otros»: las referencias de la investigación de cada pieza. */
export const PIECE_REFERENCES: Readonly<Record<string, readonly Reference[]>> = Object.fromEntries(Object.entries(PIECE_SPECS).map(([id, spec]) => [id, spec.references]));
