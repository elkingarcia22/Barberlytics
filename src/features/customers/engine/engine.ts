import { DEFAULT_ESCALATION, DUE_AT, EARN_AFTER, NEW_TO_BARBER_MAX_WITH, NEW_TO_BARBER_SHOP_VISITS, RHYTHM_GAPS, RHYTHM_MIN_VISITS, RHYTHM_TRIM_FACTOR, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT, SWITCHES_TO_LOSE, SWITCH_WINDOW, type EscalationRules } from "./rules";
import type { ClientCondition, ClientRelationship, ClientStage, ClientState, ConditionKind, EngineVisit, NextAppointment } from "./types";

/**
 * El motor de clientes (docs/CLIENTES_REDISENO.md §3): de las visitas de un cliente saca su etapa, de quién
 * es la relación, su ritmo y cómo va contra él. Una reserva no es visita; solo cuenta lo cobrado.
 */

const DAY_MS = 86_400_000;
const time = (iso: string) => new Date(iso).getTime();
const byStart = (a: EngineVisit, b: EngineVisit) => time(a.start) - time(b.start);

/** Las visitas completadas, de la más vieja a la más nueva. */
export const completedOf = (visits: readonly EngineVisit[]): EngineVisit[] => visits.filter((item) => item.status === "completed").sort(byStart);

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function stageOf(visits: readonly EngineVisit[]): ClientStage {
  const count = completedOf(visits).length;
  if (count === 0) return "none";
  if (count >= STAGE_VIP_AT) return "vip";
  if (count >= STAGE_REPEAT_AT) return "repeat";
  if (count >= STAGE_RETAINED_AT) return "retained";
  return "new";
}

/** Días entre visitas: mediana de los últimos ocho intervalos, sin los de más del doble de la mediana. */
export function rhythmOf(visits: readonly EngineVisit[]): number | null {
  const done = completedOf(visits);
  if (done.length < RHYTHM_MIN_VISITS) return null;
  const recent = done.slice(-(RHYTHM_GAPS + 1));
  const gaps = recent.slice(1).map((item, index) => (time(item.start) - time(recent[index].start)) / DAY_MS);
  const raw = median(gaps);
  const kept = gaps.filter((gap) => gap <= raw * RHYTHM_TRIM_FACTOR);
  return Math.max(1, Math.round(median(kept.length > 0 ? kept : gaps)));
}

/**
 * Los días desde su última visita en que cambia de condición. Con ritmo: le toca a su ritmo, tarde a 1,3 veces, y de
 * ahí por días (se está yendo a +14, perdido a +30), sin pasar nunca del tope. Sin ritmo (una o dos visitas): tarde a
 * los 45 y perdido a los 90, sin «se está yendo». Todo en días enteros, ordenado y nunca por encima del tope.
 */
export interface ConditionThresholds {
  /** `null` mientras aprende su ritmo. */
  dueAt: number | null;
  lateAt: number;
  /** `null` mientras aprende su ritmo: pasa de tarde a perdido. */
  slippingAt: number | null;
  lostAt: number;
}

export function thresholdsOf(rhythm: number | null, rules: EscalationRules = DEFAULT_ESCALATION): ConditionThresholds {
  // El tope manda también para quien aprende su ritmo: con 60 días, nadie sin ritmo espera 90 para quedar perdido.
  if (rhythm === null) return { dueAt: null, lateAt: Math.min(rules.learningLateDays, rules.lostCapDays), slippingAt: null, lostAt: Math.min(rules.learningLostDays, rules.lostCapDays) };
  const cap = (days: number) => Math.min(Math.round(days), rules.lostCapDays);
  const lateAt = cap(rhythm * rules.lateFactor);
  return { dueAt: cap(rhythm * DUE_AT), lateAt, slippingAt: cap(lateAt + rules.slippingAfterLateDays), lostAt: cap(lateAt + rules.lostAfterLateDays) };
}

/** La condición a estos días de su última visita; el tope gana: a esa altura ya es perdido. */
export function conditionAt(days: number, rhythm: number | null, rules: EscalationRules = DEFAULT_ESCALATION): ConditionKind {
  const { dueAt, lateAt, slippingAt, lostAt } = thresholdsOf(rhythm, rules);
  if (days >= lostAt) return "lost";
  if (slippingAt !== null && days >= slippingAt) return "slipping";
  if (days >= lateAt) return "late";
  if (dueAt === null) return "learning";
  return days >= dueAt ? "due" : "onRhythm";
}

/** Cómo va contra su ritmo; con una o dos visitas, por días. Una cita agendada no la cambia. */
export function conditionOf(visits: readonly EngineVisit[], now: Date = new Date(), rules: EscalationRules = DEFAULT_ESCALATION): ClientCondition | null {
  const done = completedOf(visits);
  const last = done.at(-1);
  if (!last) return null;
  const days = (now.getTime() - time(last.start)) / DAY_MS;
  const rhythm = rhythmOf(done);
  const expectedAt = new Date(time(last.start) + (rhythm ?? rules.learningLateDays) * DAY_MS).toISOString();
  return { kind: conditionAt(days, rhythm, rules), expectedAt };
}

/** Si hoy cruza un umbral: `days` (desde su última visita) cae justo en uno. Es la lista diaria de «Cruzaron hoy». */
export function crossesOn(days: number, rhythm: number | null, rules: EscalationRules = DEFAULT_ESCALATION): boolean {
  const { dueAt, lateAt, slippingAt, lostAt } = thresholdsOf(rhythm, rules);
  const whole = Math.floor(days);
  return [dueAt, lateAt, slippingAt, lostAt].some((at) => at !== null && at === whole);
}

const SHOP: ClientRelationship = { kind: "shop", barberId: null, since: null };

/**
 * De quién es la relación (BL-130): tres visitas pidiendo al mismo barbero y atendidas por él se la ganan.
 * Sin preferencia con el mismo barbero no cuenta; con otro, reinicia. Pedir a otro empieza con ese otro.
 * Si otro lo cubrió, el crédito se queda. Dos cambios pedidos en las últimas cinco visitas la terminan.
 */
export function relationshipOf(visits: readonly EngineVisit[]): ClientRelationship {
  const done = completedOf(visits);
  let candidate: string | null = null;
  let count = 0;
  let earned: ClientRelationship = SHOP;
  for (const item of done) {
    if (item.preference === "requested" && item.requestedBarberId) {
      if (item.requestedBarberId !== candidate) {
        candidate = item.requestedBarberId;
        count = 0;
      }
      if (item.barberId === candidate) count += 1;
      if (count >= EARN_AFTER && earned.barberId !== candidate) earned = { kind: "barber", barberId: candidate, since: item.start };
    } else if (item.preference === "none" && item.barberId !== candidate) {
      count = 0;
    }
  }
  if (earned.kind === "shop") return SHOP;
  const after = done.filter((item) => time(item.start) > time(earned.since as string)).slice(-SWITCH_WINDOW);
  const switches = after.filter((item) => item.preference === "requested" && item.requestedBarberId !== null && item.requestedBarberId !== earned.barberId).length;
  return switches >= SWITCHES_TO_LOSE ? SHOP : earned;
}

/** Ya vino a la barbería y con este barbero como mucho una vez: se le está dando la oportunidad. */
export function isNewToBarber(visits: readonly EngineVisit[], barberId: string): boolean {
  const done = completedOf(visits);
  return done.length >= NEW_TO_BARBER_SHOP_VISITS && done.filter((item) => item.barberId === barberId).length <= NEW_TO_BARBER_MAX_WITH;
}

/** Volvió después de estar perdido: la vuelta es su última visita. */
function wonBackOf(done: readonly EngineVisit[], rules: EscalationRules): string | null {
  const last = done.at(-1);
  const before = done.slice(0, -1);
  const previous = before.at(-1);
  if (!last || !previous) return null;
  const gap = (time(last.start) - time(previous.start)) / DAY_MS;
  const rhythm = rhythmOf(before);
  const lostAfter = thresholdsOf(rhythm, rules).lostAt;
  return gap >= lostAfter ? last.start : null;
}

function nextAppointmentOf(visits: readonly EngineVisit[], now: Date): NextAppointment | null {
  const next = visits.filter((item) => item.status === "booked" && time(item.start) > now.getTime()).sort(byStart)[0];
  if (!next) return null;
  return { start: next.start, barberId: next.barberId, newToBarber: next.barberId !== null && isNewToBarber(visits, next.barberId) };
}

/** `rules`: la escalada de la barbería (sus reglas del seguimiento); sin ella, la de siempre. */
export function clientStateOf(visits: readonly EngineVisit[], now: Date = new Date(), rules: EscalationRules = DEFAULT_ESCALATION): ClientState {
  const done = completedOf(visits);
  return {
    stage: stageOf(done),
    completedVisits: done.length,
    cancellations: visits.filter((item) => item.status === "cancelled").length,
    noShows: visits.filter((item) => item.status === "noShow").length,
    firstVisitAt: done[0]?.start ?? null,
    lastVisitAt: done.at(-1)?.start ?? null,
    rhythmDays: rhythmOf(done),
    condition: conditionOf(done, now, rules),
    relationship: relationshipOf(done),
    wonBackAt: wonBackOf(done, rules),
    nextAppointment: nextAppointmentOf(visits, now),
  };
}
