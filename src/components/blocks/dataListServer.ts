import * as React from "react";

/**
 * Cuando la lista no cabe en el navegador: el bloque deja de buscar y de cortar páginas por su cuenta y se lo
 * pide al servidor. Lo arma `useServerList` (`@/lib/query`); el bloque solo lee y avisa.
 */
export interface DataListServer {
  /** Cuántos registros hay en total con la búsqueda y los filtros puestos, aunque no hayan llegado. */
  total: number;
  hasMore: boolean;
  loadingMore: boolean;
  /** El último tramo falló: se ofrece reintentar en vez de insistir. */
  loadError?: boolean;
  onLoadMore: () => void;
  search: string;
  onSearchChange: (text: string) => void;
  /** Cambia con la búsqueda, los filtros o el orden: la lista vuelve a la primera página. */
  resetKey: string;
  /** Lo que se ve es de la búsqueda anterior mientras llega la nueva. */
  refreshing?: boolean;
}

/** Cada registro una sola vez: si entra uno nuevo entre dos páginas, el servidor repite el último. */
export function uniqueById<T>(rows: readonly T[], getRowId: (row: T) => string): readonly T[] {
  const byId = new Map<string, T>();
  for (const row of rows) byId.set(getRowId(row), row);
  return byId.size === rows.length ? rows : [...byId.values()];
}

/**
 * Los registros marcados, aunque la búsqueda siguiente ya no los traiga: sin recordarlos, «Ver seleccionados»
 * enseñaría menos de los que dice.
 */
export function usePickedRows<T>(rows: readonly T[], selected: ReadonlySet<string>, getRowId: (row: T) => string, enabled: boolean) {
  const [picked, setPicked] = React.useState<ReadonlyMap<string, T>>(() => new Map());
  const remember = (next: ReadonlySet<string>) => {
    if (!enabled) return;
    const byId = new Map([...picked, ...rows.map((row) => [getRowId(row), row] as const)]);
    setPicked(new Map([...next].flatMap((id) => (byId.has(id) ? [[id, byId.get(id) as T] as const] : []))));
  };
  const loadedIds = new Set(rows.map(getRowId));
  const pickedRows = enabled ? [...rows.filter((row) => selected.has(getRowId(row))), ...[...picked].filter(([id]) => selected.has(id) && !loadedIds.has(id)).map(([, row]) => row)] : [];
  return { pickedRows, remember };
}
