import * as React from "react";

import { CONDITIONS, matches, NO_FILTERS, sortRows, type BookFilters, type BookSort } from "@/features/customers2/bookModel";
import type { BookConditionKind, BookRow } from "@/features/customers2/types";

export type ConditionTile = "all" | BookConditionKind;
export type CustomerOrder = "name" | "lastVisit" | "visits" | "next" | "ltv";

const SORT: Readonly<Record<CustomerOrder, BookSort>> = {
  name: { key: "customer", dir: "asc" },
  lastVisit: { key: "lastVisit", dir: "desc" },
  visits: { key: "visits", dir: "desc" },
  next: { key: "next", dir: "asc" },
  ltv: { key: "ltv", dir: "desc" },
};

/** Con qué condición pidieron abrir la lista desde otra pantalla (`openCustomersIn`), y cuándo. */
export interface ConditionRequest {
  condition: BookConditionKind | null;
  id: string;
}

export function conditionRequest(condition: string | undefined, id: string | undefined): ConditionRequest | null {
  return id ? { condition: CONDITIONS.find((kind) => kind === condition) ?? null, id } : null;
}

/** Los filtros y el orden de la lista. La regla de quién entra es la de la web (`matches`). */
export function useCustomerList(rows: readonly BookRow[], request: ConditionRequest | null = null) {
  const [filters, setFilters] = React.useState<BookFilters>(NO_FILTERS);
  const [attended, setAttended] = React.useState<string | null>(null);
  if (request && request.id !== attended) {
    setAttended(request.id);
    setFilters({ ...NO_FILTERS, condition: request.condition });
  }
  const [order, setOrder] = React.useState<CustomerOrder>("name");
  const setFilter = <K extends keyof BookFilters>(key: K, value: BookFilters[K]) => setFilters((current) => ({ ...current, [key]: value }));

  const { visible, tiles } = React.useMemo(() => {
    // Cada ficha cuenta con los demás filtros puestos: su número es lo que queda al tocarla.
    const base = rows.filter((row) => matches(row, { ...filters, condition: null }));
    const countOf = (kind: BookConditionKind) => base.filter((row) => row.state.condition?.kind === kind).length;
    return {
      visible: sortRows(filters.condition === null ? base : base.filter((row) => matches(row, filters)), SORT[order]),
      tiles: [
        { value: "all" as ConditionTile, count: base.length },
        ...CONDITIONS.map((kind) => ({ value: kind as ConditionTile, count: countOf(kind) })).filter((tile) => tile.count > 0 || tile.value === filters.condition),
      ],
    };
  }, [rows, filters, order]);

  return {
    visible,
    tiles,
    filters,
    setFilter,
    /** Los de la hoja; la condición va en las fichas de arriba. */
    clearFilters: () => setFilters((current) => ({ ...NO_FILTERS, condition: current.condition })),
    clearAll: () => setFilters(NO_FILTERS),
    order,
    setOrder,
  };
}

export type CustomerListState = ReturnType<typeof useCustomerList>;
