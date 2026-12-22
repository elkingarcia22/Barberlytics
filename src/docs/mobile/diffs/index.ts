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

export type { PieceDiff } from "./types";

/** Lo propio de cada pieza, por id de la ficha: las que ya están en la app y las que aún no (o nunca). */
export const PIECE_DIFFS: Readonly<Record<string, readonly PieceDiff[]>> = {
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
