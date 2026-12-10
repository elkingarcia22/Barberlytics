import { barberOf, reasonOf, type TodayReason } from "@/features/customers2/bookModel";
import { shownStatusOf, type ShownStatus } from "@/features/customers2/followUpResultsModel";
import type { ResultCase } from "@/features/customers2/followUpTypes";
import type { BookConditionKind, BookRow, BookStage } from "@/features/customers2/types";

/**
 * «A quién» armado dentro del cajón de la campaña, cuando no se llegó con nadie elegido: por personas (buscadas por
 * nombre) o por criterios de Clientes —etapa, condición, motivo, cómo quedó su último seguimiento, barbero, sede—.
 * El resultado son clientes uno por uno: la campaña va a los que se ven al mandarla.
 */
export interface AudienceCriteria {
  stage: BookStage | null;
  condition: BookConditionKind | null;
  reason: TodayReason | null;
  /** Cómo quedó su último seguimiento: esperando respuesta, volvió, no volvió o apartado para medir. */
  followUp: ShownStatus | null;
  barber: string | null;
  branch: string | null;
}

export const NO_CRITERIA: AudienceCriteria = { stage: null, condition: null, reason: null, followUp: null, barber: null, branch: null };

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

/** Los clientes que cumplen todos los criterios puestos; sin criterios, nadie (a todos sin mirar no va). */
export function rowsMatching(rows: readonly BookRow[], criteria: AudienceCriteria, lastCase: ReadonlyMap<string, ResultCase>): BookRow[] {
  if (!hasCriteria(criteria)) return [];
  return rows.filter((row) => {
    if (criteria.stage !== null && row.state.stage !== criteria.stage) return false;
    if (criteria.condition !== null && row.state.condition?.kind !== criteria.condition) return false;
    if (criteria.reason !== null && reasonOf(row) !== criteria.reason) return false;
    if (criteria.barber !== null && barberOf(row) !== criteria.barber) return false;
    if (criteria.branch !== null && row.branchId !== criteria.branch) return false;
    if (criteria.followUp !== null) {
      const item = lastCase.get(row.id);
      if (!item || shownStatusOf(item) !== criteria.followUp) return false;
    }
    return true;
  });
}
