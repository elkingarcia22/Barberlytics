import { SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells } from "@/components/data-display/table-config";
import { nextCatalogSort, type CatalogSort, type SortValues } from "./catalogSort";

export interface SortableCellsOptions<T> {
  sort: CatalogSort | null;
  onSort: (sort: CatalogSort) => void;
  /** Las columnas que ordenan son las que tienen valor aquí. */
  values: SortValues<T>;
  /** Las cifras que interesa ver primero de mayor a menor. */
  descFirst: ReadonlySet<string>;
}

/** Las mismas celdas, con el encabezado de cada columna convertido en el botón que la ordena. */
export function sortableCells<T>(cells: TableColumnCells<T>, { sort, onSort, values, descFirst }: SortableCellsOptions<T>): TableColumnCells<T> {
  return Object.fromEntries(
    Object.entries(cells).map(([key, column]) => {
      if (!values[key]) return [key, column];
      const active = sort?.key === key;
      const align = column.headClassName?.includes("text-right") ? "right" : "left";
      return [key, { ...column, head: <SortOnlyHeader label={column.head} align={align} sortActive={active} sortDirection={active ? sort.dir : undefined} onSort={() => onSort(nextCatalogSort(sort, key, descFirst.has(key)))} labelStyle="inherit" /> }];
    })
  );
}
