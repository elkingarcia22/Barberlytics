import type { PieceDiff } from "./types";
import { DIFFS_FORMULARIOS } from "./formularios";
import { DIFFS_LISTAS } from "./listas";
import { DIFFS_NAVEGACION } from "./navegacion";
import { DIFFS_PRIMITIVOS } from "./primitivos";
import { DIFFS_SELECCION } from "./seleccion";

export type { PieceDiff } from "./types";

/** Lo propio de cada pieza que ya está en la app, por id de la ficha. */
export const PIECE_DIFFS: Readonly<Record<string, readonly PieceDiff[]>> = {
  ...DIFFS_PRIMITIVOS,
  ...DIFFS_NAVEGACION,
  ...DIFFS_FORMULARIOS,
  ...DIFFS_SELECCION,
  ...DIFFS_LISTAS,
};
