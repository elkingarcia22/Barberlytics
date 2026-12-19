import type * as React from "react";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";

/** El total de cada columna visible, ya resuelto. Vacío cuando ninguna lo declara. */
export function columnTotals<T>(columns: readonly TableColumnSpec[], cells: TableColumnCells<T>, rows: readonly T[], isComplete: boolean): ReadonlyMap<string, React.ReactNode> {
  const totals = new Map<string, React.ReactNode>();
  for (const { id } of columns) {
    const foot = cells[id]?.foot;
    // Con filas por llegar, sumar las que hay daría un total que no es.
    const value = typeof foot === "function" ? (isComplete ? foot(rows) : null) : foot;
    if (value !== null && value !== undefined && value !== false) totals.set(id, value);
  }
  return totals;
}
