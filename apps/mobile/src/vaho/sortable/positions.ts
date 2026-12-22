/** La posición de cada fila por su id, desde 0. */
export type Positions = Record<string, number>;

/**
 * Lleva una fila a otra posición y corre las que quedan en medio. No basta con intercambiar dos: un dedo
 * rápido salta varias filas entre un cuadro y el siguiente.
 */
export function moveTo(positions: Positions, id: string, to: number): Positions {
  "worklet";
  const from = positions[id] ?? 0;
  const next: Positions = {};
  for (const key of Object.keys(positions)) {
    const at = positions[key] ?? 0;
    if (key === id) next[key] = to;
    else if (at > from && at <= to) next[key] = at - 1;
    else if (at < from && at >= to) next[key] = at + 1;
    else next[key] = at;
  }
  return next;
}
