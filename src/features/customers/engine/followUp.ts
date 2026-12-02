import { thresholdsOf } from "./engine";
import { DEFAULT_FOLLOW_UP_ESCALATION, escalationOf, type FollowUpEscalation } from "./rules";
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

/**
 * Qué se hace con cada motivo de ritmo (reunión con Gilbert del 2026-12-01): entre más grave, más fuerte. Un
 * recordatorio, un descuento, un servicio de regalo (`gift`), un producto de regalo, saldo a favor o, en vez de
 * ofrecer, preguntarle qué pasó (`askWhy`); a los cuántos días de entrar al
 * motivo; si sale solo (automático) o lo aprueba el dueño; y si el mensaje pregunta si se está dejando crecer el pelo
 * o anda de viaje.
 */
export type FollowUpAction = "reminder" | "discount" | "gift" | "product" | "credit" | "askWhy";
export const FOLLOW_UP_ACTIONS: readonly FollowUpAction[] = ["reminder", "discount", "gift", "product", "credit", "askWhy"];
/** Atajos del descuento; se puede escribir cualquier porcentaje entre 1 y `MAX_DISCOUNT_PCT`. */
export const DISCOUNT_OPTIONS = [5, 10, 15, 20, 25, 30] as const;
export const MAX_DISCOUNT_PCT = 100;
/** Atajos del saldo a favor que se le deja, en la moneda de la barbería; se puede escribir cualquier monto. */
export const CREDIT_OPTIONS = [5, 10, 20, 30] as const;
/** El saldo más alto que se puede escribir a mano. */
export const MAX_CREDIT_AMOUNT = 1000;
/** Atajos para «Cuándo se manda»; se puede escribir cualquier número de días hasta `MAX_AFTER_DAYS`. */
export const AFTER_DAYS_OPTIONS = [0, 3, 7, 14] as const;
export const MAX_AFTER_DAYS = 60;

export interface FollowUpPlay {
  action: FollowUpAction;
  /** El descuento, cuando la acción es `discount`. */
  discountPct: number;
  /** El servicio que se regala, cuando la acción es `gift`; `null`, el corte de siempre del cliente. */
  giftServiceId: string | null;
  /** El producto que se regala, cuando la acción es `product`; `null`, aún sin elegir. */
  giftProductId: string | null;
  /** El saldo a favor, cuando la acción es `credit`. */
  creditAmount: number;
  /** Días desde que entra al motivo hasta que se actúa. */
  afterDays: number;
  /** Sale solo, sin pasar por «Por hacer». */
  auto: boolean;
  /** El mensaje le deja decir «aún no» (un viaje, el pelo, lo que sea): así no se le insiste de más. */
  askContext: boolean;
  /** Quién firma este motivo: como diga la regla general (`inherit`), su barbero o la barbería. */
  sender: PlaySender;
}

export type PlaySender = "inherit" | "barber" | "shop";
export const PLAY_SENDERS: readonly PlaySender[] = ["inherit", "barber", "shop"];

/** Los motivos que tienen regla propia: los de ritmo. Falla seguido y cumpleaños son operación, no promoción. */
export type PlayReason = "late" | "noSecond" | "slipping" | "lost";
export const PLAY_REASONS: readonly PlayReason[] = ["late", "noSecond", "slipping", "lost"];

/** La escalada de la reunión: tarde, un recordatorio; sin segunda visita y se está yendo, un descuento; perdido, un servicio de regalo. */
export const DEFAULT_PLAYS: Readonly<Record<PlayReason, FollowUpPlay>> = {
  late: { action: "reminder", discountPct: 10, afterDays: 0, auto: false, askContext: true, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10 },
  noSecond: { action: "discount", discountPct: 10, afterDays: 0, auto: false, askContext: false, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10 },
  slipping: { action: "discount", discountPct: 10, afterDays: 0, auto: false, askContext: true, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10 },
  lost: { action: "gift", discountPct: 10, afterDays: 0, auto: false, askContext: false, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10 },
};

export const isPlayReason = (reason: FollowUpReason): reason is PlayReason => (PLAY_REASONS as readonly string[]).includes(reason);

/** La regla de un motivo; `null` para los que no la tienen (falla seguido, cumpleaños). */
export const playOf = (rules: Pick<FollowUpRules, "plays">, reason: FollowUpReason): FollowUpPlay | null => (isPlayReason(reason) ? rules.plays[reason] : null);

/** Quién firma un motivo según las reglas: el de su regla, o el general si su regla no dice otro. */
export function baseSenderOf(rules: Pick<FollowUpRules, "sender" | "plays">, reason: FollowUpReason): FollowUpRules["sender"] {
  const own = playOf(rules, reason)?.sender ?? "inherit";
  return own === "inherit" ? rules.sender : own;
}

/** Cuándo entró al motivo: el día en que cruzó su umbral (tarde, se está yendo o perdido) según su ritmo. */
export function reasonEnteredAt(reason: PlayReason, lastVisitAt: string, rhythmDays: number | null, escalation?: FollowUpEscalation): Date {
  const limits = thresholdsOf(rhythmDays, escalationOf(escalation));
  const days = reason === "slipping" ? (limits.slippingAt ?? limits.lateAt) : reason === "lost" ? limits.lostAt : limits.lateAt;
  return new Date(new Date(lastVisitAt).getTime() + days * DAY_MS);
}

/** Si ya toca actuar: pasaron los días que dice su regla desde que entró al motivo. */
export function isPlayDue(play: FollowUpPlay, reason: PlayReason, lastVisitAt: string | null, rhythmDays: number | null, now: Date, escalation?: FollowUpEscalation): boolean {
  if (play.afterDays === 0 || lastVisitAt === null) return true;
  return now.getTime() >= reasonEnteredAt(reason, lastVisitAt, rhythmDays, escalation).getTime() + play.afterDays * DAY_MS;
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
  /** Qué se hace con cada motivo de ritmo. */
  plays: Readonly<Record<PlayReason, FollowUpPlay>>;
  /** Cuándo pasa de un motivo al siguiente: días después de «Tarde» y el tope. */
  escalation: FollowUpEscalation;
}

export const DEFAULT_FOLLOW_UP_RULES: FollowUpRules = { sender: "barber", includeSlipping: true, includeLost: true, waitDays: 30, attemptsBeforeCall: 2, holdout: true, includeUnreliable: true, includeBirthday: true, plays: DEFAULT_PLAYS, escalation: DEFAULT_FOLLOW_UP_ESCALATION };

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
