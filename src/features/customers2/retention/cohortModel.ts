import { COHORT_RETURN_DAYS } from "@/features/customers/engine/retention";
import { UNKNOWN_SOURCE } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";

/**
 * Las cohortes de Retención vistas desde otro ángulo. El informe trae una fila por mes de primera visita con, por
 * ventana, quién volvió y quién no; aquí eso se vuelve un resultado por persona y se reagrupa por lo que se elija
 * —mes, barbero que lo atendió primero, sede o cómo llegó—, con filtros por barbero y origen. Sin React.
 */

export const COHORT_VIEWS = ["month", "barber", "branch", "source"] as const;
export type CohortView = (typeof COHORT_VIEWS)[number];

/** El barbero de la primera visita, cuando no se sabe. */
export const NO_BARBER = "none";

export interface CohortFilters {
  /** El barbero que lo atendió en su primera visita. */
  barber: string | null;
  /** Cómo llegó; `UNKNOWN_SOURCE` para quien no lo dijo. */
  source: string | null;
}

export const NO_COHORT_FILTERS: CohortFilters = { barber: null, source: null };

export const COHORT_PARAM = { view: "verPor", barber: "barberoInicial", source: "origen" } as const;

export interface CohortGroup {
  /** El mes (`AAAA-MM`), el id del barbero, la sede o el origen. */
  id: string;
  ids: string[];
  windows: { days: number; returned: string[]; missed: string[] }[];
  active: string[];
}

interface Outcome {
  month: string;
  /** Por ventana: volvió, no volvió o aún no tuvo esos días (`null`). */
  windows: ReadonlyMap<number, boolean | null>;
  active: boolean;
}

/** El resultado de cada cliente nuevo del informe, sacado de las filas por mes. */
export function outcomesOf(report: RetentionReport): Map<string, Outcome> {
  const outcomes = new Map<string, Outcome>();
  for (const cohort of report.cohorts) {
    const active = new Set(cohort.active);
    for (const id of cohort.ids) {
      const windows = new Map<number, boolean | null>(
        cohort.windows.map((window) => [window.days, window.returned.includes(id) ? true : window.missed.includes(id) ? false : null])
      );
      outcomes.set(id, { month: cohort.month, windows, active: active.has(id) });
    }
  }
  return outcomes;
}

const sourceOf = (report: RetentionReport, id: string): string => report.people[id]?.source ?? UNKNOWN_SOURCE;
const firstBarberOf = (report: RetentionReport, id: string): string => report.people[id]?.firstBarberId ?? NO_BARBER;

function keyOf(report: RetentionReport, view: CohortView, id: string, outcome: Outcome): string {
  switch (view) {
    case "month":
      return outcome.month;
    case "barber":
      return firstBarberOf(report, id);
    case "branch":
      return report.people[id]?.branchId ?? "";
    case "source":
      return sourceOf(report, id);
  }
}

export function matchesCohortFilters(report: RetentionReport, id: string, filters: CohortFilters): boolean {
  if (filters.barber !== null && firstBarberOf(report, id) !== filters.barber) return false;
  if (filters.source !== null && sourceOf(report, id) !== filters.source) return false;
  return true;
}

/**
 * Las filas del mapa: por mes, todos los meses del informe en orden (también los que no tuvieron nuevos); por lo
 * demás, los grupos que tengan alguien, del más grande al más chico.
 */
export function cohortGroupsOf(report: RetentionReport, view: CohortView, filters: CohortFilters = NO_COHORT_FILTERS): CohortGroup[] {
  const outcomes = outcomesOf(report);
  const groups = new Map<string, CohortGroup>();
  const groupFor = (id: string): CohortGroup => {
    const existing = groups.get(id);
    if (existing) return existing;
    const created: CohortGroup = { id, ids: [], windows: COHORT_RETURN_DAYS.map((days) => ({ days, returned: [], missed: [] })), active: [] };
    groups.set(id, created);
    return created;
  };
  if (view === "month") for (const cohort of report.cohorts) groupFor(cohort.month);
  for (const [id, outcome] of outcomes) {
    if (!matchesCohortFilters(report, id, filters)) continue;
    const group = groupFor(keyOf(report, view, id, outcome));
    group.ids.push(id);
    if (outcome.active) group.active.push(id);
    for (const window of group.windows) {
      const result = outcome.windows.get(window.days);
      if (result === true) window.returned.push(id);
      if (result === false) window.missed.push(id);
    }
  }
  const list = [...groups.values()];
  return view === "month" ? list : list.sort((a, b) => b.ids.length - a.ids.length || a.id.localeCompare(b.id, "es"));
}

/** Qué se puede filtrar: los barberos que atendieron una primera visita y los orígenes que aparecen. */
export function cohortFilterOptionsOf(report: RetentionReport): { barbers: string[]; sources: string[] } {
  const ids = report.cohorts.flatMap((cohort) => cohort.ids);
  return {
    barbers: [...new Set(ids.map((id) => firstBarberOf(report, id)))],
    sources: [...new Set(ids.map((id) => sourceOf(report, id)))],
  };
}

export function parseCohortView(params: URLSearchParams): { view: CohortView; filters: CohortFilters } {
  const view = params.get(COHORT_PARAM.view);
  return {
    view: (COHORT_VIEWS as readonly string[]).includes(view ?? "") ? (view as CohortView) : "month",
    filters: { barber: params.get(COHORT_PARAM.barber) || null, source: params.get(COHORT_PARAM.source) || null },
  };
}
