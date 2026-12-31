/**
 * El orden de una lista del catálogo por la columna que se toca. Sin columna
 * elegida la lista queda como llega: en servicios, el orden de la reserva.
 */

export interface CatalogSort {
  /** El id de la columna que manda. */
  key: string;
  dir: "asc" | "desc";
}

/** Lo que vale una fila en una columna; `null` es «sin dato» y queda siempre al final. */
export type SortValue = string | number | null;
export type SortValues<T> = Readonly<Record<string, (row: T) => SortValue>>;

/** El clic en una columna: la primera vez, su dirección natural; en la misma, la invierte. */
export function nextCatalogSort(current: CatalogSort | null, key: string, descFirst: boolean): CatalogSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: descFirst ? "desc" : "asc" };
}

/** Sin mayúsculas ni tildes: «Álvaro» va junto a «alberto». */
const compareText = (a: string, b: string): number => a.localeCompare(b, "es", { sensitivity: "base", numeric: true });

export function sortCatalog<T extends { name: string }>(rows: readonly T[], sort: CatalogSort | null, values: SortValues<T>): readonly T[] {
  const valueOf = sort ? values[sort.key] : undefined;
  if (!sort || !valueOf) return rows;
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = valueOf(a);
    const right = valueOf(b);
    if (left === null || right === null) return left === right ? compareText(a.name, b.name) : left === null ? 1 : -1;
    const order = typeof left === "number" && typeof right === "number" ? left - right : compareText(String(left), String(right));
    return order * sign || compareText(a.name, b.name);
  });
}
