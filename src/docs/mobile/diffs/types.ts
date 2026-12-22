/**
 * Lo propio de cada pieza en «Diferencias con la web / con la app»: lo que de verdad cambia entre la
 * pieza de la web y la de la app, una fila por aspecto. Va delante de las cinco filas comunes
 * (`../diffRows.ts`). Reglas de escritura: voz de Vaho (`scripts/lib/voice.mjs`), y en especial
 * «Nada vacío»: si algo no existe de un lado, se dice por qué. `diffs.test.ts` lo vigila.
 */
export interface PieceDiff {
  /** El aspecto, corto y con mayúscula inicial: «Alturas», «Al tocar», «Guardando». */
  label: string;
  /** Cómo es en la web, en una frase con punto. `código` entre comillas invertidas. */
  web: string;
  /** Cómo es en la app, en una frase con punto. */
  app: string;
}

export type PieceDiffs = Readonly<Record<string, readonly PieceDiff[]>>;
