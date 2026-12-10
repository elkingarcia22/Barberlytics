import { matchesPerson } from "@/lib/search/personSearch";
import { matches, NO_FILTERS, type BookFilters } from "@/features/customers2/bookModel";
import { shownStatusOf, type ShownStatus } from "@/features/customers2/followUpResultsModel";
import type { ResultCase } from "@/features/customers2/followUpTypes";
import type { BookRow } from "@/features/customers2/types";

/**
 * El primer paso de la campaña, «Quiénes»: la lista de clientes con los filtros de Clientes (los mismos de la lista,
 * más cómo quedó su último seguimiento) y un buscador. Filtrar solo muestra; a quién va lo decide lo que se marca.
 */
export interface AudienceCriteria extends BookFilters {
  /** Cómo quedó su último seguimiento: esperando respuesta, volvió, no volvió o apartado para medir. */
  followUp: ShownStatus | null;
}

export const NO_CRITERIA: AudienceCriteria = { ...NO_FILTERS, followUp: null };

export const hasCriteria = (criteria: AudienceCriteria): boolean => Object.values(criteria).some((value) => value !== null);

/** El último caso de seguimiento de cada cliente (por fecha de contacto). */
export function lastCaseByClient(cases: readonly ResultCase[]): ReadonlyMap<string, ResultCase> {
  const last = new Map<string, ResultCase>();
  for (const item of cases) {
    const current = last.get(item.clientId);
    if (!current || item.startedAt > current.startedAt) last.set(item.clientId, item);
  }
  return last;
}

/** Los clientes que se ven con los filtros y lo buscado (sin filtros, todos). */
export function rowsMatching(rows: readonly BookRow[], criteria: AudienceCriteria, lastCase: ReadonlyMap<string, ResultCase>, search = ""): BookRow[] {
  const { followUp, ...filters } = criteria;
  const query = search.trim();
  return rows.filter((row) => {
    if (!matches(row, filters)) return false;
    if (followUp !== null) {
      const item = lastCase.get(row.id);
      if (!item || shownStatusOf(item) !== followUp) return false;
    }
    return query === "" || matchesPerson(row, query);
  });
}

/** Suma o quita a todos los que se ven: si ya están todos, los quita; si no, los suma. */
export function toggleAll(selected: ReadonlySet<string>, visible: readonly string[]): Set<string> {
  const allIn = visible.length > 0 && visible.every((id) => selected.has(id));
  const next = new Set(selected);
  for (const id of visible) {
    if (allIn) next.delete(id);
    else next.add(id);
  }
  return next;
}
