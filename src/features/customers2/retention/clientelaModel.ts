import { UNKNOWN_SOURCE } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import type { BookRow, BookStage } from "../types";

/**
 * «Clientela» en Métricas: las cifras de la clientela entera leídas como la pestaña Métricas de la ficha lee a una
 * persona. Cuánto vale, cada cuánto vuelve, si cumple y si ya tiene la siguiente, cómo llegó y con quién se queda.
 * Cada cifra trae las personas que hay detrás, para abrirlas en el mismo drawer de Retención.
 */

/** Un grupo de personas con su etiqueta: una barra, una porción o una cifra que se abre. */
export interface PeopleBucket<Id extends string = string> {
  id: Id;
  ids: readonly string[];
}

/** Cada cuánto vuelven, en días de ritmo: dos semanas, un mes, mes y medio, dos meses y más. */
export const RHYTHM_BUCKETS = [
  { id: "w2", max: 14 },
  { id: "w4", max: 28 },
  { id: "w6", max: 42 },
  { id: "w8", max: 60 },
  { id: "more", max: Number.POSITIVE_INFINITY },
] as const;
export type RhythmBucketId = (typeof RHYTHM_BUCKETS)[number]["id"];

/** Cuántas veces ha venido cada uno. */
export const VISIT_BUCKETS = [
  { id: "one", max: 1 },
  { id: "few", max: 3 },
  { id: "some", max: 9 },
  { id: "many", max: Number.POSITIVE_INFINITY },
] as const;
export type VisitBucketId = (typeof VISIT_BUCKETS)[number]["id"];

/** Las etapas con visitas, de la primera a la de siempre. */
export const STAGES = ["new", "retained", "repeat", "vip"] as const satisfies readonly BookStage[];

/** Los quintiles de valor: del 20 % que más deja al que menos. */
export const VALUE_QUINTILES = ["q1", "q2", "q3", "q4", "q5"] as const;
export type ValueQuintileId = (typeof VALUE_QUINTILES)[number];

export interface ClientelaNumbers {
  /** Los que tienen al menos una visita cobrada. */
  clients: readonly string[];
  /** Los que llegaron por primera vez en el periodo del informe. */
  newcomers: readonly string[];
  /** El ritmo típico (mediana), en días; `null` si nadie tiene ritmo todavía. */
  medianRhythm: number | null;
  withRhythm: number;
  /** Visitas cobradas por cliente, en promedio. */
  avgVisits: number | null;
  /** Valor de vida promedio (lo de un año, en `avgYearOf`). */
  avgLtv: number | null;
  /** De cada 100 citas reservadas, cuántas se cumplieron; `null` sin citas. */
  reliability: number | null;
  cancellations: number;
  noShows: number;
  /** Quienes faltaron alguna vez sin avisar. */
  noShowers: readonly string[];
  /** Quienes ya tienen su próxima cita. */
  withNext: readonly string[];
  /** Quienes son clientes de un barbero (y no de la barbería). */
  withBarber: readonly string[];
  shopOnly: readonly string[];
  stages: readonly PeopleBucket<(typeof STAGES)[number]>[];
  rhythm: readonly PeopleBucket<RhythmBucketId>[];
  visits: readonly PeopleBucket<VisitBucketId>[];
  /** Lo que deja cada quintil, del que más al que menos, y su parte del total. */
  value: readonly (PeopleBucket<ValueQuintileId> & { total: number; share: number })[];
  /** La parte del valor que deja el 20 % que más deja (0–100). */
  topShare: number | null;
  sources: readonly PeopleBucket[];
}

const average = (values: readonly number[]): number | null => (values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length);

function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

const percentOf = (part: number, total: number): number | null => (total === 0 ? null : Math.round((part / total) * 1000) / 10);

function bucketsOf<Id extends string>(rows: readonly BookRow[], buckets: readonly { id: Id; max: number }[], valueOf: (row: BookRow) => number | null): PeopleBucket<Id>[] {
  return buckets.map((bucket, index) => {
    const min = index === 0 ? Number.NEGATIVE_INFINITY : buckets[index - 1].max;
    return {
      id: bucket.id,
      ids: rows.filter((row) => {
        const value = valueOf(row);
        return value !== null && value > min && value <= bucket.max;
      }).map((row) => row.id),
    };
  });
}

/** Parte la clientela, ordenada de quien más deja a quien menos, en cinco grupos casi iguales. */
function quintilesOf(rows: readonly BookRow[]): ClientelaNumbers["value"] {
  const sorted = [...rows].sort((a, b) => b.ltv - a.ltv);
  const grand = sorted.reduce((sum, row) => sum + row.ltv, 0);
  return VALUE_QUINTILES.map((id, index) => {
    const slice = sorted.slice(Math.round((index * sorted.length) / 5), Math.round(((index + 1) * sorted.length) / 5));
    const total = slice.reduce((sum, row) => sum + row.ltv, 0);
    return { id, ids: slice.map((row) => row.id), total, share: grand === 0 ? 0 : Math.round((total / grand) * 1000) / 10 };
  });
}

/** Las filas de la clientela que mira el informe: su sede, o todas. */
export function rowsInScope(rows: readonly BookRow[], report: Pick<RetentionReport, "branch">): BookRow[] {
  return rows.filter((row) => report.branch === null || row.branchId === report.branch);
}

export function clientelaOf(allRows: readonly BookRow[], report: Pick<RetentionReport, "branch" | "cohorts">): ClientelaNumbers {
  const rows = rowsInScope(allRows, report).filter((row) => row.state.completedVisits > 0);
  const ids = new Set(rows.map((row) => row.id));
  const rhythms = rows.map((row) => row.state.rhythmDays).filter((days): days is number => days !== null);
  const completed = rows.reduce((sum, row) => sum + row.state.completedVisits, 0);
  const cancellations = rows.reduce((sum, row) => sum + row.state.cancellations, 0);
  const noShows = rows.reduce((sum, row) => sum + row.state.noShows, 0);
  const quintiles = quintilesOf(rows);
  const sources = new Map<string, string[]>();
  for (const row of rows) {
    const key = row.source ?? UNKNOWN_SOURCE;
    sources.set(key, [...(sources.get(key) ?? []), row.id]);
  }
  return {
    clients: rows.map((row) => row.id),
    newcomers: [...new Set(report.cohorts.flatMap((cohort) => cohort.ids))].filter((id) => ids.has(id)),
    medianRhythm: median(rhythms),
    withRhythm: rhythms.length,
    avgVisits: average(rows.map((row) => row.state.completedVisits)),
    avgLtv: average(rows.map((row) => row.ltv)),
    reliability: percentOf(completed, completed + cancellations + noShows),
    cancellations,
    noShows,
    noShowers: rows.filter((row) => row.state.noShows > 0).map((row) => row.id),
    withNext: rows.filter((row) => row.state.nextAppointment !== null).map((row) => row.id),
    withBarber: rows.filter((row) => row.state.relationship.kind === "barber").map((row) => row.id),
    shopOnly: rows.filter((row) => row.state.relationship.kind !== "barber").map((row) => row.id),
    stages: STAGES.map((stage) => ({ id: stage, ids: rows.filter((row) => row.state.stage === stage).map((row) => row.id) })),
    rhythm: bucketsOf(rows, RHYTHM_BUCKETS, (row) => row.state.rhythmDays),
    visits: bucketsOf(rows, VISIT_BUCKETS, (row) => row.state.completedVisits),
    value: quintiles,
    topShare: rows.length === 0 ? null : quintiles[0].share,
    sources: [...sources.entries()].map(([id, people]) => ({ id, ids: people })).sort((a, b) => b.ids.length - a.ids.length),
  };
}

/** Lo que deja al año un cliente, en promedio, con el valor del último año que ya trae el informe. */
export function avgYearOf(report: Pick<RetentionReport, "people">, ids: readonly string[]): number | null {
  return average(ids.map((id) => report.people[id]?.yearValue).filter((value): value is number => value !== undefined));
}

export const shareOfClients = (part: readonly string[], clients: readonly string[]): number | null => percentOf(part.length, clients.length);
