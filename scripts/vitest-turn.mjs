/** `globalSetup` de Vitest: las tandas grandes esperan su turno antes de abrir procesos. */
import path from "node:path";
import { needsTurn, takeTurn } from "./lib/testTurn.mjs";

export default async function setup(project) {
  const { watch, root } = project.vitest.config;
  if (watch) return;
  // `filenamePattern` son los archivos escritos en el comando; si falta, la tanda es completa.
  const { testFiles } = await project.globTestFiles(project.vitest.filenamePattern);
  if (!needsTurn({ files: testFiles.length, watch })) return;
  return takeTurn({ label: path.basename(root) });
}
