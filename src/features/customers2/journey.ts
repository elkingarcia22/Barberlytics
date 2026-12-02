import { DEFAULT_ESCALATION, completedOf, conditionOf, relationshipOf, rhythmOf, stageOf, thresholdsOf, type ClientStage, type ConditionKind, type EngineVisit, type EscalationRules } from "@/features/customers/engine";
import { LEARNING_LATE_DAYS, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";

/**
 * El recorrido de un cliente por la barbería y lo que se puede esperar de él (ficha v2 de Clientes 2). Todo sale de
 * repetir el motor visita a visita —qué etapa tenía, cuándo se supo su ritmo, cuándo un barbero se lo ganó, cuándo
 * se fue y volvió— y de sus propias reglas para el futuro. No adivina: si no hay datos, lo dice.
 */

const DAY_MS = 86_400_000;
const time = (iso: string) => new Date(iso).getTime();
const addDays = (iso: string, days: number) => new Date(time(iso) + days * DAY_MS).toISOString();
const daysBetween = (from: string, to: string) => Math.round((time(to) - time(from)) / DAY_MS);

export type JourneyEventKind =
  | "firstVisit"
  | "stage"
  | "rhythm"
  | "earned"
  | "released"
  | "slipped"
  | "lost"
  | "cameBack"
  | "cancelled"
  | "noShow"
  | "today"
  | "booked";

export interface JourneyEvent {
  kind: JourneyEventKind;
  /** Cuándo pasó (para `today`, hoy; para `booked`, la cita). */
  at: string;
  stage?: ClientStage;
  /** Días: el ritmo que se supo, o cuánto tardó en volver. */
  days?: number;
  barberId?: string | null;
  condition?: ConditionKind;
  /** Cuántas visitas cobradas llevaba en ese momento. */
  visit?: number;
}

const STAGE_ORDER: readonly ClientStage[] = ["none", "new", "retained", "repeat", "vip"];

/** Lo que tardó en volver contra lo que se esperaba de él entonces: se perdió, estuvo a punto o nada. */
function gapEvent(previous: readonly EngineVisit[], from: string, to: string, rules: EscalationRules): JourneyEvent | null {
  const gap = daysBetween(from, to);
  const rhythm = rhythmOf(previous);
  const { slippingAt, lostAt } = thresholdsOf(rhythm, rules);
  if (gap >= lostAt) return { kind: "lost", at: addDays(from, lostAt), days: gap };
  if (slippingAt !== null && gap >= slippingAt) return { kind: "slipped", at: addDays(from, slippingAt), days: gap };
  return null;
}

/** Los hitos del cliente, del más viejo al más nuevo, y al final cómo está hoy y su próxima cita. */
export function journeyOf(visits: readonly EngineVisit[], now: Date = new Date(), rules: EscalationRules = DEFAULT_ESCALATION): JourneyEvent[] {
  const done = completedOf(visits);
  const events: JourneyEvent[] = [];
  let lastRelationship = relationshipOf([]);
  let rhythmKnown = false;

  done.forEach((visit, index) => {
    const prefix = done.slice(0, index + 1);
    const previous = done.slice(0, index);
    const count = index + 1;
    if (index === 0) events.push({ kind: "firstVisit", at: visit.start, barberId: visit.barberId, visit: count });
    else {
      const gap = gapEvent(previous, previous[previous.length - 1].start, visit.start, rules);
      if (gap) {
        events.push(gap);
        if (gap.kind === "lost") events.push({ kind: "cameBack", at: visit.start, days: gap.days, barberId: visit.barberId, visit: count });
      }
    }
    const stage = stageOf(prefix);
    if (index > 0 && stage !== stageOf(previous)) events.push({ kind: "stage", at: visit.start, stage, visit: count });
    const rhythm = rhythmOf(prefix);
    if (!rhythmKnown && rhythm !== null) {
      rhythmKnown = true;
      events.push({ kind: "rhythm", at: visit.start, days: rhythm, visit: count });
    }
    const relationship = relationshipOf(prefix);
    if (relationship.barberId !== lastRelationship.barberId) {
      if (relationship.kind === "barber") events.push({ kind: "earned", at: visit.start, barberId: relationship.barberId, visit: count });
      else events.push({ kind: "released", at: visit.start, barberId: lastRelationship.barberId, visit: count });
      lastRelationship = relationship;
    }
  });

  for (const visit of visits) {
    if (visit.status === "cancelled" || visit.status === "noShow") events.push({ kind: visit.status, at: visit.start, barberId: visit.barberId });
  }

  const sorted = events.sort((a, b) => time(a.at) - time(b.at));
  const condition = conditionOf(done, now, rules);
  if (condition) sorted.push({ kind: "today", at: now.toISOString(), condition: condition.kind, days: done.length > 0 ? daysBetween(done[done.length - 1].start, now.toISOString()) : undefined });
  const next = visits.filter((visit) => visit.status === "booked" && time(visit.start) > now.getTime()).sort((a, b) => time(a.start) - time(b.start))[0];
  if (next) sorted.push({ kind: "booked", at: next.start, barberId: next.barberId });
  return sorted;
}

/** Los intervalos entre visitas cobradas: cuántos días tardó en volver cada vez. */
export interface VisitGap {
  at: string;
  days: number;
}

export function gapsOf(visits: readonly EngineVisit[]): VisitGap[] {
  const done = completedOf(visits);
  return done.slice(1).map((visit, index) => ({ at: visit.start, days: daysBetween(done[index].start, visit.start) }));
}

/** Qué tan predecible es: con pocos intervalos no se sabe; si varían poco, regular. */
export type Predictability = "unknown" | "steady" | "variable";

/** Coeficiente de variación de los intervalos por encima del cual ya no es regular. */
const STEADY_MAX_VARIATION = 0.35;
const MIN_GAPS_TO_JUDGE = 3;

export function predictabilityOf(visits: readonly EngineVisit[]): Predictability {
  const gaps = gapsOf(visits).slice(-8).map((gap) => gap.days);
  if (gaps.length < MIN_GAPS_TO_JUDGE) return "unknown";
  const mean = gaps.reduce((sum, value) => sum + value, 0) / gaps.length;
  const variance = gaps.reduce((sum, value) => sum + (value - mean) ** 2, 0) / gaps.length;
  return mean > 0 && Math.sqrt(variance) / mean <= STEADY_MAX_VARIATION ? "steady" : "variable";
}

export interface ForecastMark {
  kind: "due" | "late" | "slipping" | "lost";
  at: string;
}

/**
 * Los umbrales con su día, sin los que no aplican (`null`) y sin repetir día: con el tope de 90 días varios caen juntos
 * y queda el último de la lista, que es el más grave.
 */
export function uniqueByDay<T extends { day: number | null }>(marks: readonly T[]): (T & { day: number })[] {
  const present = marks.filter((mark): mark is T & { day: number } => mark.day !== null);
  return present.filter((mark, index) => !present.slice(index + 1).some((later) => later.day === mark.day));
}

export interface Forecast {
  /** Cuándo se le espera, si sigue su ritmo (o a los 45 días si aún no lo tiene). */
  expectedAt: string | null;
  /** Lo que viene en el calendario si no vuelve: cuándo pasa a tarde, a «se está yendo» y a perdido. Solo lo futuro. */
  marks: ForecastMark[];
  /** La etapa siguiente, cuántas visitas le faltan y cuándo llegaría a su ritmo. */
  nextStage: { stage: ClientStage; visitsLeft: number; at: string | null } | null;
  /** Visitas que haría en un año a su ritmo. */
  visitsPerYear: number | null;
  predictability: Predictability;
}

const STAGE_AT: Readonly<Partial<Record<ClientStage, number>>> = { retained: STAGE_RETAINED_AT, repeat: STAGE_REPEAT_AT, vip: STAGE_VIP_AT };

export function forecastOf(visits: readonly EngineVisit[], now: Date = new Date(), rules: EscalationRules = DEFAULT_ESCALATION): Forecast {
  const done = completedOf(visits);
  const last = done.at(-1);
  const rhythm = rhythmOf(done);
  const predictability = predictabilityOf(done);
  if (!last) return { expectedAt: null, marks: [], nextStage: null, visitsPerYear: null, predictability };

  // Los umbrales del motor; con el tope, varios pueden caer el mismo día: queda el más grave.
  const limits = thresholdsOf(rhythm, rules);
  const thresholds = uniqueByDay<{ kind: ForecastMark["kind"]; day: number | null }>([
    { kind: "due", day: limits.dueAt },
    { kind: "late", day: limits.lateAt },
    { kind: "slipping", day: limits.slippingAt },
    { kind: "lost", day: limits.lostAt },
  ]).map((mark): ForecastMark => ({ kind: mark.kind, at: addDays(last.start, mark.day) }));
  const marks = thresholds.filter((mark) => time(mark.at) > now.getTime());

  const stage = stageOf(done);
  const following = STAGE_ORDER[STAGE_ORDER.indexOf(stage) + 1];
  const needed = following ? STAGE_AT[following] : undefined;
  const visitsLeft = needed === undefined ? null : needed - done.length;
  const expectedAt = addDays(last.start, rhythm ?? LEARNING_LATE_DAYS);
  const firstNext = Math.max(time(expectedAt), now.getTime());
  const nextStage =
    following && visitsLeft !== null && visitsLeft > 0
      ? { stage: following, visitsLeft, at: rhythm === null ? null : new Date(firstNext + (visitsLeft - 1) * rhythm * DAY_MS).toISOString() }
      : null;

  return { expectedAt, marks, nextStage, visitsPerYear: rhythm === null ? null : Math.round(365 / rhythm), predictability };
}

/** Lo cobrado por mes en los últimos `months` meses (incluido el actual), del más viejo al más nuevo. */
export function spendByMonth(visits: readonly (EngineVisit & { total: number })[], now: Date, months = 12): { month: string; total: number; visits: number }[] {
  const keyOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const buckets = Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1);
    return { month: keyOf(date), total: 0, visits: 0 };
  });
  for (const visit of visits) {
    if (visit.status !== "completed") continue;
    const bucket = buckets.find((item) => item.month === keyOf(new Date(visit.start)));
    if (bucket) {
      bucket.total += visit.total;
      bucket.visits += 1;
    }
  }
  return buckets;
}

/** Una de sus últimas visitas cobradas: con quién fue y si lo pidió por nombre (lo que cuenta para tener barbero). */
export interface BarberVisit {
  start: string;
  barberId: string | null;
  requested: boolean;
}

/** Sus últimas `limit` visitas cobradas, de la más vieja a la más nueva. */
export function lastBarberVisits(visits: readonly EngineVisit[], limit = 6): BarberVisit[] {
  return completedOf(visits)
    .slice(-limit)
    .map((visit) => ({ start: visit.start, barberId: visit.barberId, requested: visit.preference === "requested" && visit.requestedBarberId !== null && visit.requestedBarberId === visit.barberId }));
}

/**
 * Cuántas veces seguidas, contando desde la última, lo pidió por nombre al mismo barbero y lo atendió él: la cuenta
 * que lleva el motor para dárselo como cliente (`EARN_AFTER`). Una visita sin pedir a nadie corta la racha.
 */
export function requestStreakOf(visits: readonly EngineVisit[]): { barberId: string | null; count: number } {
  const done = completedOf(visits);
  let barberId: string | null = null;
  let count = 0;
  for (let index = done.length - 1; index >= 0; index -= 1) {
    const visit = done[index];
    const requested = visit.preference === "requested" && visit.requestedBarberId !== null && visit.requestedBarberId === visit.barberId;
    if (!requested || (barberId !== null && visit.barberId !== barberId)) break;
    barberId = visit.barberId;
    count += 1;
  }
  return { barberId, count };
}
