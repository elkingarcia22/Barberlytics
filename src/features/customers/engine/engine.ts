import { DUE_AT, EARN_AFTER, LATE_AT, LEARNING_LATE_DAYS, LEARNING_LOST_DAYS, LOST_AT, NEW_TO_BARBER_MAX_WITH, NEW_TO_BARBER_SHOP_VISITS, RHYTHM_GAPS, RHYTHM_MIN_VISITS, RHYTHM_TRIM_FACTOR, SLIPPING_AT, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT, SWITCHES_TO_LOSE, SWITCH_WINDOW } from "./rules";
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

function kindByRatio(ratio: number): ConditionKind {
  if (ratio >= LOST_AT) return "lost";
  if (ratio >= SLIPPING_AT) return "slipping";
  if (ratio >= LATE_AT) return "late";
  if (ratio >= DUE_AT) return "due";
  return "onRhythm";
}

function kindByDays(days: number): ConditionKind {
  if (days >= LEARNING_LOST_DAYS) return "lost";
  if (days >= LEARNING_LATE_DAYS) return "late";
  return "learning";
}

/** Cómo va contra su ritmo; con una o dos visitas, por días. Una cita agendada no la cambia. */
export function conditionOf(visits: readonly EngineVisit[], now: Date = new Date()): ClientCondition | null {
  const done = completedOf(visits);
  const last = done.at(-1);
  if (!last) return null;
  const days = (now.getTime() - time(last.start)) / DAY_MS;
  const rhythm = rhythmOf(done);
  const expectedAt = new Date(time(last.start) + (rhythm ?? LEARNING_LATE_DAYS) * DAY_MS).toISOString();
  return { kind: rhythm === null ? kindByDays(days) : kindByRatio(days / rhythm), expectedAt };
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
function wonBackOf(done: readonly EngineVisit[]): string | null {
  const last = done.at(-1);
  const before = done.slice(0, -1);
  const previous = before.at(-1);
  if (!last || !previous) return null;
  const gap = (time(last.start) - time(previous.start)) / DAY_MS;
  const rhythm = rhythmOf(before);
  const lostAfter = rhythm === null ? LEARNING_LOST_DAYS : rhythm * LOST_AT;
  return gap >= lostAfter ? last.start : null;
}

function nextAppointmentOf(visits: readonly EngineVisit[], now: Date): NextAppointment | null {
  const next = visits.filter((item) => item.status === "booked" && time(item.start) > now.getTime()).sort(byStart)[0];
  if (!next) return null;
  return { start: next.start, barberId: next.barberId, newToBarber: next.barberId !== null && isNewToBarber(visits, next.barberId) };
}

export function clientStateOf(visits: readonly EngineVisit[], now: Date = new Date()): ClientState {
  const done = completedOf(visits);
  return {
    stage: stageOf(done),
    completedVisits: done.length,
    cancellations: visits.filter((item) => item.status === "cancelled").length,
    noShows: visits.filter((item) => item.status === "noShow").length,
    firstVisitAt: done[0]?.start ?? null,
    lastVisitAt: done.at(-1)?.start ?? null,
    rhythmDays: rhythmOf(done),
    condition: conditionOf(done, now),
    relationship: relationshipOf(done),
    wonBackAt: wonBackOf(done),
    nextAppointment: nextAppointmentOf(visits, now),
  };
}
