import type { ClientStage, ClientState, EngineVisit } from "./types";

/**
 * Las reglas del seguimiento (docs/CLIENTES_REDISENO.md §4.2): quién entra en la cola y por qué, a quién se
 * deja fuera, si se le escribe o se le llama, quién lo sigue y a quién se aparta para medir. Sin React: lo usan
 * la cola del servidor de prueba y la franja de la lista.
 */

/**
 * Por qué alguien entra en la cola, en el orden en que duele no hacerlo. Los cuatro primeros salen de su ritmo;
 * `unreliable` (falla seguido y tiene cita: confirmarla o pedir anticipo) y `birthday` (cumple esta semana), no.
 */
export type FollowUpReason = "slipping" | "late" | "noSecond" | "lost" | "unreliable" | "birthday";
export const FOLLOW_UP_REASONS: readonly FollowUpReason[] = ["slipping", "late", "noSecond", "lost", "unreliable", "birthday"];
/** Los motivos que salen de su ritmo: son los que cuenta la franja de la lista. */
export const RHYTHM_REASONS: readonly FollowUpReason[] = ["slipping", "late", "noSecond", "lost"];

/**
 * Por qué se le deja fuera hoy aunque tenga motivo. `automatic`: al que cumple años ya lo felicita el mensaje
 * automático; `noConsent`: un saludo de cumpleaños es promoción y no aceptó promociones.
 */
/** `discarded`: alguien decidió no seguirlo más (no quiere, queja); vuelve solo si se reabre a mano. */
export type LeftOutReason = "blocked" | "discarded" | "booked" | "paused" | "recent" | "heldOut" | "automatic" | "noConsent";

/** «Falla seguido» (artefacto *Barberlytics Clients*): dos faltas o más —no vino o canceló— en los últimos 60 días. */
export const UNRELIABLE_MISSES = 2;
export const UNRELIABLE_DAYS = 60;
/** «Cumpleaños»: cumple en los próximos 7 días (hoy incluido). */
export const BIRTHDAY_DAYS = 7;

const DAY_MS = 86_400_000;

export type FollowUpChannel = "message" | "call";

export interface FollowUpAssignee {
  /** Su barbero, si se ganó la relación; si no, recepción. */
  kind: "barber" | "desk";
  barberId: string | null;
}

export interface FollowUpRules {
  /** De quién sale el mensaje: firmado por su barbero (las respuestas le llegan a él) o por la barbería. */
  sender: "barber" | "shop";
  /** Los que llevan el doble de su ritmo sin venir: siempre los aprueba el dueño. */
  includeSlipping: boolean;
  /** Los perdidos: otro mensaje, para recuperarlos. */
  includeLost: boolean;
  /** Días entre dos mensajes al mismo cliente. */
  waitDays: 14 | 30 | 45;
  /** Mensajes sin respuesta antes de pasar a llamada. */
  attemptsBeforeCall: 1 | 2 | 3;
  /** Apartar a uno de cada cinco parecidos para saber si el mensaje sirvió. */
  holdout: boolean;
  /** Los que fallan seguido y tienen cita: una llamada para confirmarla o pedir anticipo. */
  includeUnreliable: boolean;
  /** Los que cumplen años esta semana, si no los felicita ya el mensaje automático. */
  includeBirthday: boolean;
}

export const DEFAULT_FOLLOW_UP_RULES: FollowUpRules = { sender: "barber", includeSlipping: true, includeLost: true, waitDays: 30, attemptsBeforeCall: 2, holdout: true, includeUnreliable: true, includeBirthday: true };

/** El motivo de un cliente según su condición y las reglas, sin mirar si tiene cita (eso es «dejado fuera»). */
export function followUpReasonOf(state: ClientState, rules: FollowUpRules): FollowUpReason | null {
  const kind = state.condition?.kind;
  if (kind === "slipping") return rules.includeSlipping ? "slipping" : null;
  if (kind === "late") return state.completedVisits < 3 ? "noSecond" : "late";
  if (kind === "lost") return rules.includeLost ? "lost" : null;
  return null;
}

/** Faltas (no vino o canceló) en los últimos `days` días. */
export function missesIn(visits: readonly EngineVisit[], now: Date, days: number = UNRELIABLE_DAYS): number {
  const from = now.getTime() - days * DAY_MS;
  return visits.filter((visit) => (visit.status === "noShow" || visit.status === "cancelled") && new Date(visit.start).getTime() >= from && new Date(visit.start).getTime() <= now.getTime()).length;
}

/**
 * Los motivos que no salen del ritmo, para quien no tiene uno de ritmo: falla seguido con cita por delante, o
 * cumple años esta semana (`birthdayInDays`: días que faltan, `null` si no lo dejó).
 */
export function otherReasonOf({ state, visits, birthdayInDays, rules, now }: { state: ClientState; visits: readonly EngineVisit[]; birthdayInDays: number | null; rules: FollowUpRules; now: Date }): FollowUpReason | null {
  if (rules.includeUnreliable && state.nextAppointment !== null && missesIn(visits, now) >= UNRELIABLE_MISSES) return "unreliable";
  if (rules.includeBirthday && birthdayInDays !== null && birthdayInDays < BIRTHDAY_DAYS) return "birthday";
  return null;
}

/** Con estos motivos la cita por delante no lo saca de la cola: al que falla seguido se le llama justo por ella. */
export const keepsBooked = (reason: FollowUpReason): boolean => reason === "unreliable" || reason === "birthday";

interface LeftOutInput {
  state: ClientState;
  blocked: boolean;
  discarded?: boolean;
  pausedUntil: string | null;
  lastContactAt: string | null;
  /** Cuándo se le apartó para medir: espera lo mismo que si se le hubiera escrito, o la medida no sirve. */
  heldOutAt?: string | null;
  /** Con cita por delante sigue en la cola (falla seguido, cumpleaños). */
  ignoreBooking?: boolean;
  now: Date;
  waitDays: number;
}

export function leftOutReasonOf({ state, blocked, discarded = false, pausedUntil, lastContactAt, heldOutAt = null, ignoreBooking = false, now, waitDays }: LeftOutInput): LeftOutReason | null {
  const within = (at: string | null) => at !== null && now.getTime() - new Date(at).getTime() < waitDays * DAY_MS;
  if (blocked) return "blocked";
  if (discarded) return "discarded";
  if (!ignoreBooking && state.nextAppointment !== null) return "booked";
  if (pausedUntil !== null && new Date(pausedUntil).getTime() > now.getTime()) return "paused";
  if (within(lastContactAt)) return "recent";
  if (within(heldOutAt)) return "heldOut";
  return null;
}

/** Sin permiso de promociones, sin celular o tras los mensajes sin respuesta que diga la regla, se le llama. */
export function channelOf({ consent, hasPhone, attempts, attemptsBeforeCall }: { consent: boolean; hasPhone: boolean; attempts: number; attemptsBeforeCall: number }): FollowUpChannel {
  return consent && hasPhone && attempts < attemptsBeforeCall ? "message" : "call";
}

export function assigneeOf(state: ClientState): FollowUpAssignee {
  return state.relationship.kind === "barber" && state.relationship.barberId ? { kind: "barber", barberId: state.relationship.barberId } : { kind: "desk", barberId: null };
}

function hashOf(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index++) hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  return hash;
}

const HOLDOUT_EVERY = 5;

/**
 * El grupo de control: uno de cada cinco al azar en cada tanda, siempre el mismo para el mismo cliente y la
 * misma tanda. Nunca un VIP, nunca dos veces seguidas.
 */
export function isHeldOut({ clientId, batchId, stage, heldOutLastTime, enabled }: { clientId: string; batchId: string; stage: ClientStage; heldOutLastTime: boolean; enabled: boolean }): boolean {
  if (!enabled || stage === "vip" || heldOutLastTime) return false;
  return hashOf(`${batchId}:${clientId}`) % HOLDOUT_EVERY === 0;
}
