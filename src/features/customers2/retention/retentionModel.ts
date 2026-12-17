import { ratedBadly, type ClientRating } from "./ratingsCross";
import { DEFAULT_RETENTION_MONTHS, RETENTION_MONTHS, SMALL_SAMPLE, SWITCH_WARN_MARGIN, SWITCH_WARN_MIN, SWITCH_WARN_SHARE, type RetentionMonths } from "@/features/customers/engine/retention";
import type { TodayReason } from "../bookModel";
import type { BookBucket, FunnelStage, RetentionBarber, RetentionCohort, RetentionPerson, RetentionReport } from "../retentionTypes";

/**
 * Lo que la pantalla de Retención deduce del informe, sin React: las cifras de la clientela, las celdas de las
 * cohortes, el camino por etapas, la cartera de cada barbero y «lo que toca ahora» (una regla, no IA). El informe
 * trae ids; el dinero se suma aquí desde `people`, así una cifra y su lista nunca dicen cosas distintas.
 */

/** Las condiciones en el orden de la barra: de lo sano a lo perdido. `none` (sin visitas) no entra. */
export const PULSE_ORDER: readonly Exclude<BookBucket, "none">[] = ["onRhythm", "due", "learning", "late", "slipping", "lost"];

/** Por debajo de esto, que vuelvan los nuevos es la fuga principal. */
export const SECOND_VISIT_TARGET = 60;
/** Un barbero con esta diferencia (en puntos) por debajo de la barbería con sus nuevos merece una mirada. */
export const BARBER_GAP_POINTS = 20;
/** Con menos nuevos que esto, la tasa de un barbero no dice nada todavía. */
export const BARBER_MIN_FIRST_TIMERS = 3;

const percent = (part: number, total: number): number | null => (total === 0 ? null : Math.round((part / total) * 1000) / 10);

/** Lo que dejaron en el último año los de una lista. */
export function valueOf(ids: readonly string[], people: Readonly<Record<string, RetentionPerson>>): number {
  return ids.reduce((sum, id) => sum + (people[id]?.yearValue ?? 0), 0);
}

export interface BookPulse {
  /** Clientes con al menos una visita cobrada. */
  total: number;
  active: string[];
  atRisk: string[];
  lost: string[];
  activeShare: number | null;
  atRiskValue: number;
  lostValue: number;
  /** Puntos de «activos» frente al cierre con que se compara; `null` sin dos meses que comparar. */
  activeDelta: number | null;
  /** Cuántos más (o menos) se están alejando y perdidos que al cierre con que se compara. */
  atRiskDelta: number | null;
  lostDelta: number | null;
}

/**
 * Contra qué se comparan las cifras de «La clientela hoy» (reunión con Gilbert: «¿retención comparada con qué?»): el
 * cierre del mes pasado, el de hace 3 meses o el inicio del periodo del informe.
 */
export const COMPARE_OPTIONS = ["month", "quarter", "period"] as const;
export type CompareWith = (typeof COMPARE_OPTIONS)[number];
export const COMPARE_PARAM = "comparar";

export function parseCompare(params: URLSearchParams): CompareWith {
  const value = params.get(COMPARE_PARAM);
  return (COMPARE_OPTIONS as readonly string[]).includes(value ?? "") ? (value as CompareWith) : "month";
}

/** Cuántos cierres atrás se mira; el inicio del periodo es el primer punto de la tendencia. */
const backOf = (compare: CompareWith, points: number): number => (compare === "month" ? 1 : compare === "quarter" ? 3 : points - 1);

export function pulseOf(report: RetentionReport, compare: CompareWith = "month"): BookPulse {
  const { conditions } = report.book;
  const active = [...conditions.onRhythm, ...conditions.due, ...conditions.learning];
  const atRisk = [...conditions.late, ...conditions.slipping];
  const lost = [...conditions.lost];
  const total = active.length + atRisk.length + lost.length;
  const back = backOf(compare, report.trend.length);
  const lastPoint = report.trend.at(-1) ?? null;
  // Si el informe no llega tan atrás, se compara con lo más viejo que tenga.
  const refPoint = report.trend.length > 1 && back > 0 ? (report.trend[Math.max(0, report.trend.length - 1 - back)] ?? null) : null;
  const last = lastPoint ? percent(lastPoint.active, lastPoint.total) : null;
  const previous = refPoint ? percent(refPoint.active, refPoint.total) : null;
  return {
    total,
    active,
    atRisk,
    lost,
    activeShare: percent(active.length, total),
    atRiskValue: valueOf(atRisk, report.people),
    lostValue: valueOf(lost, report.people),
    activeDelta: last === null || previous === null ? null : Math.round((last - previous) * 10) / 10,
    atRiskDelta: lastPoint && refPoint ? lastPoint.atRisk - refPoint.atRisk : null,
    lostDelta: lastPoint && refPoint ? lastPoint.lost - refPoint.lost : null,
  };
}

export interface CohortCell {
  /** Porcentaje que volvió entre quienes ya tuvieron esos días; `null` si nadie los tuvo todavía. */
  value: number | null;
  eligible: number;
  returned: string[];
  missed: string[];
}

export function cohortCellOf(cohort: RetentionCohort, days: number): CohortCell {
  const window = cohort.windows.find((item) => item.days === days);
  if (!window) return { value: null, eligible: 0, returned: [], missed: [] };
  return { value: percent(window.returned.length, window.eligible), eligible: window.eligible, returned: window.returned, missed: window.missed };
}

/** Una fila chica (o sin nadie) se muestra, pero avisando que es señal y no conclusión. */
export const isSmallCohort = (cohort: RetentionCohort): boolean => cohort.ids.length < SMALL_SAMPLE;

export interface MatureSummary {
  size: number;
  returned: number;
  share: number | null;
  notReturned: string[];
}

export function matureOf(report: RetentionReport): MatureSummary {
  const { buckets } = report.mature;
  const size = buckets.sameRequested.length + buckets.sameUnrequested.length + buckets.other.length + buckets.none.length;
  const returned = size - buckets.none.length;
  return { size, returned, share: percent(returned, size), notReturned: buckets.none };
}

export interface FunnelStep {
  stage: FunnelStage;
  from: number;
  reached: number;
  inProgress: number;
  stuck: string[];
  /** Llegaron a la etapa siguiente; `null` en VIP, que es la última. */
  moved: number | null;
  /**
   * De los que ya se definieron —pasaron a la siguiente o se quedaron aquí—, cuántos pasaron. Quien sigue viniendo
   * en esta etapa todavía puede subir y no cuenta. `null` en VIP o si nadie se definió.
   */
  conversion: number | null;
}

export interface FunnelSummary {
  steps: FunnelStep[];
  /** La etapa donde menos pasan a la siguiente (la mayor fuga), si hay con qué comparar. */
  leak: FunnelStage | null;
}

export function funnelOf(report: RetentionReport): FunnelSummary {
  const steps = report.funnel.map((step, index): FunnelStep => {
    const next = report.funnel[index + 1];
    const moved = next ? next.reached : null;
    return { ...step, moved, conversion: moved === null ? null : percent(moved, moved + step.stuck.length) };
  });
  const ranked = steps.filter((step) => step.conversion !== null && step.stuck.length > 0).sort((a, b) => (a.conversion ?? 0) - (b.conversion ?? 0));
  return { steps, leak: ranked[0]?.stage ?? null };
}

export interface BarberRow extends RetentionBarber {
  /** De sus clientes ganados, cuántos van a su ritmo; `null` si no tiene. */
  activeShare: number | null;
  atRiskValue: number;
  /** De sus nuevos maduros, cuántos volvieron con él; `null` si no tuvo. */
  keepRate: number | null;
  /** Sus clientes que se cambiaron a otro barbero en los últimos 90 días, y los que le llegaron de otro. */
  left: number;
  came: number;
  /** Qué parte de los suyos (ganados más los que se fueron) se fue con otro; `null` si no tiene. */
  leftShare: number | null;
  /** Se le van más de lo normal (`SWITCH_WARN_SHARE`): para mirarlo. */
  switchWarn: boolean;
  /** Desde qué parte (0–100) se marca: lo de la barbería más `SWITCH_WARN_MARGIN`, nunca menos de `SWITCH_WARN_SHARE`. */
  switchLimit: number;
}

const countOf = (groups: Readonly<Record<string, readonly string[]>>): number => Object.values(groups).reduce((sum, ids) => sum + ids.length, 0);

export function barberRowsOf(report: RetentionReport): BarberRow[] {
  const switchLimit = switchLimitOf(report.barbers);
  return report.barbers.map((barber) => ({
    ...barber,
    activeShare: percent(barber.earned.length - barber.atRisk.length - barber.lost.length, barber.earned.length),
    atRiskValue: valueOf(barber.atRisk, report.people),
    keepRate: percent(barber.keptFirstTimers, barber.firstTimers),
    ...switchesOf(barber, switchLimit),
  }));
}

/** Lo normal es lo de toda la barbería: se marca a quien pierde bastante más que el promedio. */
export function switchLimitOf(barbers: readonly RetentionBarber[]): number {
  const left = barbers.reduce((sum, barber) => sum + countOf(barber.leftTo), 0);
  const earned = barbers.reduce((sum, barber) => sum + barber.earned.length, 0);
  return Math.max(SWITCH_WARN_SHARE, (percent(left, left + earned) ?? 0) + SWITCH_WARN_MARGIN);
}

function switchesOf(barber: RetentionBarber, switchLimit: number): Pick<BarberRow, "left" | "came" | "leftShare" | "switchWarn" | "switchLimit"> {
  const left = countOf(barber.leftTo);
  const came = countOf(barber.cameFrom);
  const leftShare = percent(left, left + barber.earned.length);
  return { left, came, leftShare, switchLimit, switchWarn: left >= SWITCH_WARN_MIN && leftShare !== null && leftShare > switchLimit };
}

/** Qué parte de sus nuevos vuelve con el mismo barbero, en toda la barbería (o la sede). */
export function shopKeepRateOf(report: RetentionReport): number | null {
  const first = report.barbers.reduce((sum, barber) => sum + barber.firstTimers, 0);
  const kept = report.barbers.reduce((sum, barber) => sum + barber.keptFirstTimers, 0);
  return percent(kept, first);
}

export const BARBER_SORT_KEYS = ["barber", "earned", "active", "atRisk", "firstTimers", "keepRate", "left", "came", "shopServed"] as const;
export type BarberSortKey = (typeof BARBER_SORT_KEYS)[number];
export interface BarberSort {
  key: BarberSortKey;
  dir: "asc" | "desc";
}

/** Un mismo encabezado: el primer clic ordena de mayor a menor (el nombre, de la A a la Z); el segundo invierte. */
export function nextBarberSort(current: BarberSort | null, key: BarberSortKey): BarberSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: key === "barber" ? "asc" : "desc" };
}

export function sortBarbers(rows: readonly BarberRow[], sort: BarberSort | null): BarberRow[] {
  if (!sort) return [...rows];
  const valueOf = (row: BarberRow): number | string | null => {
    switch (sort.key) {
      case "barber":
        return row.name;
      case "earned":
        return row.earned.length;
      case "active":
        return row.activeShare;
      case "atRisk":
        return row.atRisk.length;
      case "firstTimers":
        return row.firstTimers;
      case "keepRate":
        return row.keepRate;
      case "left":
        return row.left;
      case "came":
        return row.came;
      case "shopServed":
        return row.shopServed;
    }
  };
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = valueOf(a);
    const right = valueOf(b);
    // Lo que no tiene dato va siempre al final, se ordene como se ordene.
    if (left === null || right === null) return left === right ? 0 : left === null ? 1 : -1;
    const order = typeof left === "string" ? left.localeCompare(String(right), "es") : left - (right as number);
    return order * sign || a.name.localeCompare(b.name, "es");
  });
}

/* ── Lo que toca ahora ─────────────────────────────────────────────────────────────────────────────────────────── */

export type AdviceId = "atRisk" | "unhappy" | "secondVisit" | "barber" | "lost" | "steady";

export interface Advice {
  id: AdviceId;
  /** Cuántas personas toca. */
  count: number;
  /** Lo que está en juego, en dinero del último año (o de visitas que no se repitieron). */
  value: number;
  /** Sus ids, para abrirlas. */
  ids: string[];
  /** Si se resuelve en Seguimiento, con qué motivo se abre. */
  followUp: TodayReason | null;
  /** «secondVisit»: el porcentaje que vuelve. «barber»: el suyo y el de la barbería. */
  share?: number;
  shopShare?: number;
  barberId?: string;
}

/**
 * Lo que toca ahora en la clientela, ordenado por lo que está en juego: los que se están yendo (y van tarde), la
 * segunda visita si vuelven menos nuevos de lo que deberían, el barbero con quien menos vuelven y los perdidos que
 * aún se pueden intentar. Con las estrellas de Satisfacción (`ratings`), también los que se alejan después de
 * calificar mal: se van por algo concreto, y es lo primero que hay que preguntarles. Sin nada de eso, «la clientela va
 * a su ritmo».
 */
export function adviceOf(report: RetentionReport, ratings?: ReadonlyMap<string, ClientRating>): Advice[] {
  const pulse = pulseOf(report);
  const list: Advice[] = [];
  if (pulse.atRisk.length > 0) {
    const slipping = report.book.conditions.slipping.length > 0;
    list.push({ id: "atRisk", count: pulse.atRisk.length, value: pulse.atRiskValue, ids: pulse.atRisk, followUp: slipping ? "slipping" : "late" });
    const unhappy = ratings ? pulse.atRisk.filter((id) => ratedBadly(ratings.get(id))) : [];
    if (unhappy.length > 0) list.push({ id: "unhappy", count: unhappy.length, value: valueOf(unhappy, report.people), ids: unhappy, followUp: slipping ? "slipping" : "late" });
  }
  const mature = matureOf(report);
  if (mature.share !== null && mature.share < SECOND_VISIT_TARGET && mature.notReturned.length > 0) {
    list.push({ id: "secondVisit", count: mature.notReturned.length, value: mature.notReturned.length * report.avgTicket, ids: mature.notReturned, followUp: "noSecond", share: mature.share });
  }
  const shopKeep = shopKeepRateOf(report);
  if (shopKeep !== null) {
    const worst = barberRowsOf(report)
      .filter((barber) => barber.firstTimers >= BARBER_MIN_FIRST_TIMERS && barber.keepRate !== null && shopKeep - barber.keepRate >= BARBER_GAP_POINTS)
      .sort((a, b) => (a.keepRate ?? 0) - (b.keepRate ?? 0))[0];
    if (worst) {
      const lostFirst = worst.firstTimers - worst.keptFirstTimers;
      list.push({ id: "barber", count: lostFirst, value: lostFirst * report.avgTicket, ids: worst.earned, followUp: null, share: worst.keepRate ?? 0, shopShare: shopKeep, barberId: worst.id });
    }
  }
  if (pulse.lost.length > 0 && pulse.lostValue > 0) {
    list.push({ id: "lost", count: pulse.lost.length, value: pulse.lostValue, ids: pulse.lost, followUp: "lost" });
  }
  if (list.length === 0) return [{ id: "steady", count: pulse.active.length, value: 0, ids: pulse.active, followUp: null }];
  return list.sort((a, b) => b.value - a.value || b.count - a.count);
}

/* ── El alcance: sede y meses, en la URL ──────────────────────────────────────────────────────────────────────── */

export const SCOPE_PARAM = { branch: "sede", months: "meses", from: "desde", to: "hasta" } as const;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface RetentionScopeParams {
  branch: string | null;
  months: RetentionMonths;
  /** Un rango a mano (`AAAA-MM-DD`, los dos o ninguno, en orden): manda sobre `months`. */
  from: string | null;
  to: string | null;
}

export function parseScope(params: URLSearchParams): RetentionScopeParams {
  const months = Number(params.get(SCOPE_PARAM.months));
  const from = params.get(SCOPE_PARAM.from);
  const to = params.get(SCOPE_PARAM.to);
  const range = from && to && DAY_RE.test(from) && DAY_RE.test(to) && from <= to;
  return {
    branch: params.get(SCOPE_PARAM.branch) || null,
    months: (RETENTION_MONTHS as readonly number[]).includes(months) ? (months as RetentionMonths) : DEFAULT_RETENTION_MONTHS,
    from: range ? from : null,
    to: range ? to : null,
  };
}
