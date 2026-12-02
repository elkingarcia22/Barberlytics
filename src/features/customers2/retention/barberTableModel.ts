import { BARBER_SORT_KEYS, type BarberRow, type BarberSort } from "./retentionModel";

/**
 * Los filtros de «Cartera por barbero», sin React. Cada columna filtra por un tramo que se lee de un vistazo
 * (sin clientes, 1 o 2, 3 o más; todos siguen viniendo, la mayoría, menos de la mitad…); el panel «Filtros» guarda
 * lo que no tiene columna: la sede del barbero y dejar solo lo que hay que atender.
 * Todo vive en la URL, con el orden.
 */

/** Desde cuántos clientes suyos una cartera se lee «3 o más». */
export const EARNED_MANY_AT = 3;
/** Por debajo de esta parte, «menos de la mitad» sigue viniendo. */
export const ACTIVE_MOST_AT = 50;

export const EARNED_BUCKETS = ["none", "few", "many"] as const;
export type EarnedBucket = (typeof EARNED_BUCKETS)[number];
export const ACTIVE_BUCKETS = ["all", "most", "few", "none"] as const;
export type ActiveBucket = (typeof ACTIVE_BUCKETS)[number];
export const YES_NO = ["yes", "no"] as const;
export type YesNo = (typeof YES_NO)[number];
export const KEEP_BUCKETS = ["above", "below", "none"] as const;
export type KeepBucket = (typeof KEEP_BUCKETS)[number];

export interface BarberFilters {
  earned: EarnedBucket | null;
  active: ActiveBucket | null;
  atRisk: YesNo | null;
  firstTimers: YesNo | null;
  keep: KeepBucket | null;
  /** Panel: la sede del barbero. */
  branch: string | null;
  /** Panel: solo quien tiene clientes alejándose o perdidos, o le vuelven menos nuevos que a la barbería. */
  attention: "yes" | null;
}

export const NO_BARBER_FILTERS: BarberFilters = { earned: null, active: null, atRisk: null, firstTimers: null, keep: null, branch: null, attention: null };

export const BARBER_PARAM: Readonly<Record<keyof BarberFilters, string>> = {
  earned: "carteraSuyos",
  active: "carteraVienen",
  atRisk: "carteraAlejan",
  firstTimers: "carteraNuevos",
  keep: "carteraVuelven",
  branch: "carteraSede",
  attention: "carteraAtender",
};
export const BARBER_SORT_PARAM = { key: "carteraOrden", dir: "carteraDir" } as const;

/** Los del panel; los demás se ponen y se quitan en su columna. */
export const BARBER_PANEL_KEYS = ["branch", "attention"] as const satisfies readonly (keyof BarberFilters)[];

const oneOf = <T extends string>(options: readonly T[], value: string | null): T | null => (value !== null && (options as readonly string[]).includes(value) ? (value as T) : null);

export function parseBarberFilters(params: URLSearchParams): BarberFilters {
  const get = (key: keyof BarberFilters) => params.get(BARBER_PARAM[key]);
  return {
    earned: oneOf(EARNED_BUCKETS, get("earned")),
    active: oneOf(ACTIVE_BUCKETS, get("active")),
    atRisk: oneOf(YES_NO, get("atRisk")),
    firstTimers: oneOf(YES_NO, get("firstTimers")),
    keep: oneOf(KEEP_BUCKETS, get("keep")),
    branch: get("branch") || null,
    attention: get("attention") === "yes" ? "yes" : null,
  };
}

export function earnedBucketOf(row: BarberRow): EarnedBucket {
  if (row.earned.length === 0) return "none";
  return row.earned.length >= EARNED_MANY_AT ? "many" : "few";
}

export function activeBucketOf(row: BarberRow): ActiveBucket {
  if (row.activeShare === null) return "none";
  if (row.activeShare >= 100) return "all";
  return row.activeShare >= ACTIVE_MOST_AT ? "most" : "few";
}

export const atRiskOf = (row: BarberRow): YesNo => (row.atRisk.length > 0 ? "yes" : "no");
export const firstTimersOf = (row: BarberRow): YesNo => (row.firstTimers > 0 ? "yes" : "no");

export function keepBucketOf(row: BarberRow, shopKeep: number | null): KeepBucket {
  if (row.keepRate === null || shopKeep === null) return "none";
  return row.keepRate >= shopKeep ? "above" : "below";
}

export const needsAttention = (row: BarberRow, shopKeep: number | null): boolean => row.atRisk.length + row.lost.length > 0 || keepBucketOf(row, shopKeep) === "below" || row.switchWarn;

export function matchesBarber(row: BarberRow, filters: BarberFilters, shopKeep: number | null): boolean {
  if (filters.earned !== null && earnedBucketOf(row) !== filters.earned) return false;
  if (filters.active !== null && activeBucketOf(row) !== filters.active) return false;
  if (filters.atRisk !== null && atRiskOf(row) !== filters.atRisk) return false;
  if (filters.firstTimers !== null && firstTimersOf(row) !== filters.firstTimers) return false;
  if (filters.keep !== null && keepBucketOf(row, shopKeep) !== filters.keep) return false;
  if (filters.branch !== null && !row.branchIds.includes(filters.branch)) return false;
  if (filters.attention !== null && !needsAttention(row, shopKeep)) return false;
  return true;
}

export function countBarbers<T extends string>(rows: readonly BarberRow[], valueOf: (row: BarberRow) => T): Map<T, number> {
  const counts = new Map<T, number>();
  for (const row of rows) counts.set(valueOf(row), (counts.get(valueOf(row)) ?? 0) + 1);
  return counts;
}

export const panelBarberFilterCount = (filters: BarberFilters): number => BARBER_PANEL_KEYS.filter((key) => filters[key] !== null).length;

/** El orden de la tabla, de la URL; sin nada, por clientes suyos de mayor a menor. */
export function parseBarberSort(params: URLSearchParams): BarberSort {
  const key = params.get(BARBER_SORT_PARAM.key);
  const dir = params.get(BARBER_SORT_PARAM.dir) === "asc" ? "asc" : "desc";
  return (BARBER_SORT_KEYS as readonly string[]).includes(key ?? "") ? { key: key as BarberSort["key"], dir } : { key: "earned", dir: "desc" };
}
