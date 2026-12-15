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
 * `unreliable` (falla seguido y tiene cita: confirmarla o pedir anticipo), `birthday` (cumple pronto) y
 * `anniversary` (cumple un hito con la barbería: 6 meses, un año…), no.
 */
export type FollowUpReason = "slipping" | "late" | "noSecond" | "lost" | "unreliable" | "firstThanks" | "birthday" | "anniversary" | "visitMilestone" | "expiring";
export const FOLLOW_UP_REASONS: readonly FollowUpReason[] = ["slipping", "late", "noSecond", "lost", "unreliable", "firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"];
/** Los momentos: no salen del ritmo sino de una fecha o de un logro (cumpleaños, aniversario, visita número N). No necesitan hueco que ofrecer. */
export type MomentReason = "firstThanks" | "birthday" | "anniversary" | "visitMilestone" | "expiring";
export const MOMENT_REASONS: readonly MomentReason[] = ["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"];
export const isMomentReason = (reason: FollowUpReason): reason is MomentReason => (MOMENT_REASONS as readonly string[]).includes(reason);
/**
 * Qué parte de la cola se pide. Seguimiento (Clientes) es recuperar: los motivos del ritmo y «falla seguido».
 * Los momentos son de Fidelización y se trabajan allá. `all`, para quien necesita saber el último contacto de
 * cualquier tipo (no escribirle dos veces desde una campaña).
 */
export type FollowUpScope = "recovery" | "moments" | "all";
export const FOLLOW_UP_SCOPES: readonly FollowUpScope[] = ["recovery", "moments", "all"];
/** Los motivos de Seguimiento: todo lo que no es un momento. */
export const RECOVERY_REASONS: readonly FollowUpReason[] = FOLLOW_UP_REASONS.filter((reason) => !isMomentReason(reason));
/** El horario en que sale un motivo: los momentos, el de Fidelización; el resto, el del seguimiento. */
export const quietOf = (rules: Pick<FollowUpRules, "quiet"> & Partial<Pick<FollowUpRules, "moments">>, reason: FollowUpReason | null): QuietRules =>
  reason !== null && isMomentReason(reason) ? (rules.moments?.quiet ?? rules.quiet) : rules.quiet;
/** Si un motivo (o un contacto sin motivo, que es de recuperar) cae en esa parte. */
export const inFollowUpScope = (reason: FollowUpReason | null, scope: FollowUpScope): boolean =>
  scope === "all" || (scope === "moments" ? reason !== null && isMomentReason(reason) : reason === null || !isMomentReason(reason));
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
/** «Cumpleaños»: por defecto entra 7 días antes (hoy incluido); cada barbería elige cuántos. */
export const BIRTHDAY_DAYS = 7;
export const MAX_BIRTHDAY_DAYS = 14;
/** «Aniversario»: entra en la semana en que cumple el hito. */
export const ANNIVERSARY_DAYS = 7;
/** Los hitos que se pueden elegir, en meses desde su primera visita. */
export const ANNIVERSARY_MILESTONES = [3, 6, 12, 24, 36, 60] as const;
/** «Gracias tras su primera visita»: cuántos días después de venir por primera vez (por defecto 3; de 1 a 14). */
export const FIRST_THANKS_DAYS = 3;
export const MAX_FIRST_THANKS_DAYS = 14;
/** Después de esos días, cuánto tiempo sigue en «Por hacer» si nadie le escribe. */
export const FIRST_THANKS_WINDOW = 7;
/** «Algo suyo por vencer»: cuántos días antes de que venza su paquete o su cupón (por defecto 7; de 1 a 30). */
export const EXPIRING_DAYS = 7;
export const MAX_EXPIRING_DAYS = 30;
/** Lo que se vigila: las sesiones de sus paquetes y sus cupones personales. */
export type ExpiringKind = "package" | "coupon";
export const EXPIRING_KINDS: readonly ExpiringKind[] = ["package", "coupon"];
/** «Visita número N»: entra en la semana después de cumplir la visita del hito. */
export const VISIT_MILESTONE_DAYS = 7;
/** Las visitas que se pueden celebrar. */
export const VISIT_MILESTONES = [5, 10, 15, 20, 25, 50, 100] as const;
/** Con «cada 10 después», cada visita múltiplo de este número pasado el último hito. */
export const VISIT_MILESTONE_EVERY = 10;
/** Topes de «Falla seguido»: cuántas faltas y en cuántos días. */
export const UNRELIABLE_MISSES_OPTIONS = [2, 3, 4] as const;
export const UNRELIABLE_DAYS_OPTIONS = [30, 60, 90] as const;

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
  /**
   * Si no responde, lo que lleva cada mensaje siguiente: el 2.º, el 3.º… Vacío, todos llevan lo mismo. Pasados los
   * mensajes sin respuesta de la regla general, se le llama.
   */
  nextOffers: OfferStep[];
  /**
   * El texto del mensaje, escrito por la barbería, con sus campos ({nombre}, {barbero}…). `null`, el de siempre. Lo que
   * lleva (el descuento, el regalo) se suma solo al final.
   */
  message: string | null;
  /** Días desde que entra al motivo hasta que se actúa. */
  afterDays: number;
  /** Sale solo, sin pasar por «Por hacer». */
  auto: boolean;
  /** El mensaje le deja decir «aún no» (un viaje, el pelo, lo que sea): así no se le insiste de más. */
  askContext: boolean;
  /** Quién firma este motivo: como diga la regla general (`inherit`), su barbero o la barbería. */
  sender: PlaySender;
}

/** Lo que lleva un mensaje: la acción y su detalle (porcentaje, regalo o saldo). */
export type OfferStep = Pick<FollowUpPlay, "action" | "discountPct" | "giftServiceId" | "giftProductId" | "creditAmount">;
/** Cuántos mensajes más puede tener la escalera: el 2.º y el 3.º (con tres sin respuesta, se llama). */
export const MAX_NEXT_OFFERS = 2;

/**
 * La regla con la oferta del intento: el primer mensaje lleva la del motivo; si ya se le escribió `attempts` veces sin
 * que volviera, la del escalón que toca (o la última que haya).
 */
export function offerFor(play: FollowUpPlay, attempts: number): FollowUpPlay {
  if (attempts <= 0 || play.nextOffers.length === 0) return play;
  const step = play.nextOffers[Math.min(attempts, play.nextOffers.length) - 1];
  return { ...play, ...step };
}

export type PlaySender = "inherit" | "barber" | "shop";
export const PLAY_SENDERS: readonly PlaySender[] = ["inherit", "barber", "shop"];

/** Los motivos que tienen regla propia: los de ritmo. Falla seguido y cumpleaños son operación, no promoción. */
export type PlayReason = "late" | "noSecond" | "slipping" | "lost";
export const PLAY_REASONS: readonly PlayReason[] = ["late", "noSecond", "slipping", "lost"];

/** La escalada de la reunión: tarde, un recordatorio; sin segunda visita y se está yendo, un descuento; perdido, un servicio de regalo. «Subir la oferta si no responde» viene apagado: se enciende por motivo. */
export const DEFAULT_PLAYS: Readonly<Record<PlayReason, FollowUpPlay>> = {
  late: { action: "reminder", discountPct: 10, afterDays: 0, auto: false, askContext: true, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10, nextOffers: [], message: null },
  noSecond: { action: "discount", discountPct: 10, afterDays: 0, auto: false, askContext: false, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10, nextOffers: [], message: null },
  slipping: { action: "discount", discountPct: 10, afterDays: 0, auto: false, askContext: true, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10, nextOffers: [], message: null },
  lost: { action: "gift", discountPct: 10, afterDays: 0, auto: false, askContext: false, sender: "inherit", giftServiceId: null, giftProductId: null, creditAmount: 10, nextOffers: [], message: null },
};

export const isPlayReason = (reason: FollowUpReason): reason is PlayReason => (PLAY_REASONS as readonly string[]).includes(reason);

type PlaySource = Pick<FollowUpRules, "plays"> & Partial<Pick<FollowUpRules, "expiring" | "firstThanks" | "birthday" | "anniversary" | "visitMilestone">>;

/** La regla de un motivo: la de su ritmo o la de su momento; `null` para falla seguido, que es una llamada. */
export function playOf(rules: PlaySource, reason: FollowUpReason): FollowUpPlay | null {
  if (isPlayReason(reason)) return rules.plays[reason];
  if (reason === "firstThanks") return (rules.firstThanks ?? DEFAULT_FIRST_THANKS).play;
  if (reason === "expiring") return (rules.expiring ?? DEFAULT_EXPIRING).play;
  if (reason === "birthday") return (rules.birthday ?? DEFAULT_BIRTHDAY).play;
  if (reason === "anniversary") return (rules.anniversary ?? DEFAULT_ANNIVERSARY).play;
  if (reason === "visitMilestone") return (rules.visitMilestone ?? DEFAULT_VISIT_MILESTONE).play;
  return null;
}

/** Quién firma un motivo según las reglas: el de su regla, o el general de su módulo si su regla no dice otro. */
export function baseSenderOf(rules: Pick<FollowUpRules, "sender"> & Partial<Pick<FollowUpRules, "moments">> & PlaySource, reason: FollowUpReason): FollowUpRules["sender"] {
  const own = playOf(rules, reason)?.sender ?? "inherit";
  if (own !== "inherit") return own;
  // Un momento hereda la firma de Fidelización; el resto, la del seguimiento.
  return isMomentReason(reason) ? (rules.moments?.sender ?? rules.sender) : rules.sender;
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
  /** Los que cumplen años pronto, si no los felicita ya el mensaje automático. */
  includeBirthday: boolean;
  /** Los que cumplen un hito con la barbería (6 meses, un año…). */
  includeAnniversary: boolean;
  /** Los que tienen algo suyo por vencer (sesiones de un paquete, un cupón): un aviso para que lo usen. */
  includeExpiring: boolean;
  /** Cuántos días antes, qué se vigila y qué se le manda. */
  expiring: ExpiringRules;
  /** Los que acaban de venir por primera vez: un gracias con algo para que vuelvan. */
  includeFirstThanks: boolean;
  /** Cuántos días después de su primera visita entra y qué se le manda. */
  firstThanks: FirstThanksRules;
  /** Cuántos días antes de su cumpleaños entra y qué se le manda. */
  birthday: BirthdayRules;
  /** Qué hitos se celebran y qué se le manda. */
  anniversary: AnniversaryRules;
  /** Los que acaban de cumplir una visita redonda (la 10.ª, la 25.ª…). */
  includeVisitMilestone: boolean;
  /** Qué visitas se celebran y qué se le manda. */
  visitMilestone: VisitMilestoneRules;
  /** Los días y horas en que la barbería escribe, además de la franja legal. */
  quiet: QuietRules;
  /**
   * Los momentos (Fidelización) tienen su propio horario y su propia firma: no dependen de las reglas del
   * seguimiento. Al nacer copian los de siempre.
   */
  moments: MomentScheduleRules;
  /** Lo que llevan los motivos por defecto (General); cada motivo puede tener el suyo. La firma por defecto es `sender`. */
  defaults: PlayDefaults;
  /** Desde cuántas faltas, en cuántos días, se le llama para confirmar su cita. */
  unreliable: UnreliableRules;
  /** Qué se hace con cada motivo de ritmo. */
  plays: Readonly<Record<PlayReason, FollowUpPlay>>;
  /** Cuándo pasa de un motivo al siguiente: días después de «Tarde» y el tope. */
  escalation: FollowUpEscalation;
}

export interface ExpiringRules {
  /** Días antes de que venza. */
  daysBefore: number;
  /** Qué se vigila: paquetes, cupones o los dos. */
  kinds: ExpiringKind[];
  play: FollowUpPlay;
}

export interface FirstThanksRules {
  /** Días después de su primera visita. */
  daysAfter: number;
  play: FollowUpPlay;
}

export interface BirthdayRules {
  /** Cuántos días antes de su cumpleaños entra (0: el mismo día). */
  daysBefore: number;
  play: FollowUpPlay;
}

export interface AnniversaryRules {
  /** Los hitos que se celebran, en meses desde su primera visita. */
  milestones: number[];
  /** Además, cada año después del último hito. */
  everyYear: boolean;
  play: FollowUpPlay;
}

export interface VisitMilestoneRules {
  /** Las visitas que se celebran: la 10.ª, la 25.ª… */
  milestones: number[];
  /** Además, cada 10 visitas después del último hito. */
  everyTen: boolean;
  play: FollowUpPlay;
}

/** Los valores por defecto de los motivos: si sale solo, si deja decir «aún no» y a los cuántos días se manda. */
export interface PlayDefaults {
  auto: boolean;
  askContext: boolean;
  afterDays: number;
}

export const DEFAULT_PLAY_DEFAULTS: PlayDefaults = { auto: false, askContext: true, afterDays: 0 };

/** Los días sin mensajes (0 = domingo) y la hora desde y hasta en que se escribe. */
export interface MomentScheduleRules {
  sender: "barber" | "shop";
  quiet: QuietRules;
}

export interface QuietRules {
  offDays: number[];
  fromHour: number;
  toHour: number;
}

export interface UnreliableRules {
  misses: number;
  days: number;
}

const MOMENT_PLAY: FollowUpPlay = { action: "reminder", discountPct: 10, afterDays: 0, auto: false, askContext: false, sender: "barber", giftServiceId: null, giftProductId: null, creditAmount: 10, nextOffers: [], message: null };
export const DEFAULT_EXPIRING: ExpiringRules = { daysBefore: EXPIRING_DAYS, kinds: ["package", "coupon"], play: MOMENT_PLAY };
export const DEFAULT_FIRST_THANKS: FirstThanksRules = { daysAfter: FIRST_THANKS_DAYS, play: { ...MOMENT_PLAY, action: "discount" } };
export const DEFAULT_BIRTHDAY: BirthdayRules = { daysBefore: BIRTHDAY_DAYS - 1, play: MOMENT_PLAY };
export const DEFAULT_ANNIVERSARY: AnniversaryRules = { milestones: [6, 12, 24], everyYear: true, play: MOMENT_PLAY };
export const DEFAULT_VISIT_MILESTONE: VisitMilestoneRules = { milestones: [10, 25, 50], everyTen: false, play: { ...MOMENT_PLAY, action: "gift" } };
/** Por defecto, nada los domingos y de 9:00 a 19:00; la ley puede cerrar más. */
export const DEFAULT_QUIET: QuietRules = { offDays: [0], fromHour: 9, toHour: 19 };
export const QUIET_HOURS = { min: 6, max: 22 } as const;
export const DEFAULT_UNRELIABLE: UnreliableRules = { misses: UNRELIABLE_MISSES, days: UNRELIABLE_DAYS };

export const DEFAULT_FOLLOW_UP_RULES: FollowUpRules = { sender: "barber", includeSlipping: true, includeLost: true, waitDays: 30, attemptsBeforeCall: 2, holdout: true, includeUnreliable: true, includeBirthday: true, includeAnniversary: true, includeVisitMilestone: true, includeFirstThanks: true, firstThanks: DEFAULT_FIRST_THANKS, includeExpiring: true, expiring: DEFAULT_EXPIRING, birthday: DEFAULT_BIRTHDAY, anniversary: DEFAULT_ANNIVERSARY, visitMilestone: DEFAULT_VISIT_MILESTONE, unreliable: DEFAULT_UNRELIABLE, quiet: DEFAULT_QUIET, moments: { sender: "barber", quiet: DEFAULT_QUIET }, defaults: DEFAULT_PLAY_DEFAULTS, plays: DEFAULT_PLAYS, escalation: DEFAULT_FOLLOW_UP_ESCALATION };

/** Suma meses a una fecha sin pasarse de mes (el 31 de enero más un mes es el 28 o 29 de febrero). */
function addMonths(date: Date, months: number): Date {
  const out = new Date(date.getTime());
  const day = out.getDate();
  out.setDate(1);
  out.setMonth(out.getMonth() + months);
  const last = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
  out.setDate(Math.min(day, last));
  return out;
}

/**
 * El hito que cumple con la barbería en la semana que empieza hoy: los meses desde su primera visita, si es uno de
 * los elegidos o, con `everyYear`, cualquier año después del último. `null` si no le toca.
 */
export function anniversaryOf(firstVisitAt: string | null, now: Date, rules: AnniversaryRules): number | null {
  if (!firstVisitAt) return null;
  const first = new Date(firstVisitAt);
  const last = Math.max(0, ...rules.milestones);
  const candidates = [...rules.milestones];
  if (rules.everyYear) for (let months = 12; months <= 12 * 30; months += 12) if (months > last) candidates.push(months);
  const hit = candidates
    .sort((a, b) => a - b)
    .find((months) => {
      const at = addMonths(first, months).getTime();
      return at >= now.getTime() - DAY_MS && at < now.getTime() + ANNIVERSARY_DAYS * DAY_MS;
    });
  return hit ?? null;
}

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
/** Algo suyo que vence: qué es (para el mensaje), de qué tipo y cuándo. */
export interface ExpiringItem {
  kind: ExpiringKind;
  name: string;
  expiresAt: string;
}

/** Lo primero que le vence dentro de los días elegidos, entre lo que se vigila; `null` si nada. */
export function expiringOf(items: readonly ExpiringItem[], now: Date, rules: ExpiringRules): ExpiringItem | null {
  const limit = now.getTime() + (rules.daysBefore + 1) * DAY_MS;
  return [...items].filter((item) => rules.kinds.includes(item.kind)).filter((item) => new Date(item.expiresAt).getTime() >= now.getTime() - DAY_MS && new Date(item.expiresAt).getTime() < limit).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt))[0] ?? null;
}

export function otherReasonOf({ state, visits, birthdayInDays, rules, now, wallet = [] }: { state: ClientState; visits: readonly EngineVisit[]; birthdayInDays: number | null; rules: FollowUpRules; now: Date; wallet?: readonly ExpiringItem[] }): FollowUpReason | null {
  const unreliable = rules.unreliable ?? DEFAULT_UNRELIABLE;
  if (rules.includeUnreliable && state.nextAppointment !== null && missesIn(visits, now, unreliable.days) >= unreliable.misses) return "unreliable";
  if (rules.includeExpiring && expiringOf(wallet, now, rules.expiring ?? DEFAULT_EXPIRING) !== null) return "expiring";
  if (rules.includeFirstThanks && isFirstThanksDue(visits, now, rules.firstThanks ?? DEFAULT_FIRST_THANKS)) return "firstThanks";
  if (rules.includeBirthday && birthdayInDays !== null && birthdayInDays <= (rules.birthday ?? DEFAULT_BIRTHDAY).daysBefore) return "birthday";
  if (rules.includeAnniversary && anniversaryOf(firstVisitOf(visits), now, rules.anniversary ?? DEFAULT_ANNIVERSARY) !== null) return "anniversary";
  if (rules.includeVisitMilestone && visitMilestoneOf(visits, now, rules.visitMilestone ?? DEFAULT_VISIT_MILESTONE) !== null) return "visitMilestone";
  return null;
}

/**
 * La visita redonda que acaba de cumplir: cuántas lleva, si es uno de los hitos elegidos (o, con `everyTen`, un múltiplo
 * de 10 después del último) y si la última fue hace menos de una semana. `null` si no le toca.
 */
export function visitMilestoneOf(visits: readonly EngineVisit[], now: Date, rules: VisitMilestoneRules): number | null {
  const done = visits.filter((visit) => visit.status === "completed" && new Date(visit.start).getTime() <= now.getTime());
  if (done.length === 0) return null;
  const lastAt = Math.max(...done.map((visit) => new Date(visit.start).getTime()));
  if (now.getTime() - lastAt >= VISIT_MILESTONE_DAYS * DAY_MS) return null;
  const count = done.length;
  const last = Math.max(0, ...rules.milestones);
  const hit = rules.milestones.includes(count) || (rules.everyTen && count > last && count % VISIT_MILESTONE_EVERY === 0);
  return hit ? count : null;
}

/**
 * Si toca darle las gracias por su primera visita: vino una sola vez, hace entre `daysAfter` días y una semana más.
 * El que ya agendó la segunda queda fuera por su cita (no necesita el empujón).
 */
export function isFirstThanksDue(visits: readonly EngineVisit[], now: Date, rules: FirstThanksRules): boolean {
  const done = visits.filter((visit) => visit.status === "completed" && new Date(visit.start).getTime() <= now.getTime());
  if (done.length !== 1) return false;
  const days = (now.getTime() - new Date(done[0].start).getTime()) / DAY_MS;
  return days >= rules.daysAfter && days < rules.daysAfter + FIRST_THANKS_WINDOW;
}

/** Su primera visita cumplida: desde ahí se cuentan los hitos. */
export function firstVisitOf(visits: readonly EngineVisit[]): string | null {
  const done = visits.filter((visit) => visit.status === "completed").map((visit) => visit.start).sort();
  return done[0] ?? null;
}

/** Con estos motivos la cita por delante no lo saca de la cola: al que falla seguido se le llama justo por ella. */
/** El gracias de la primera visita y el aviso de lo que vence sí respetan la cita: si ya agendó, no hace falta. */
export const keepsBooked = (reason: FollowUpReason): boolean => reason === "unreliable" || (isMomentReason(reason) && reason !== "firstThanks" && reason !== "expiring");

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

/** El texto de un mensaje más largo que esto no se guarda: un WhatsApp corto se lee, uno largo no. */
export const MAX_MESSAGE_LENGTH = 600;

/** Los campos que se pueden poner en el texto de un mensaje. */
export const MESSAGE_FIELDS = ["nombre", "barbero", "barberia", "dia", "tiempo", "visitas", "que", "fecha", "oferta"] as const;
/** Las acciones que llevan algo (el descuento, el regalo, el saldo): su línea va en el campo {oferta}. */
export const offerActionOf = (action: FollowUpAction): boolean => action === "discount" || action === "gift" || action === "product" || action === "credit";
export type MessageField = (typeof MESSAGE_FIELDS)[number];

/** Pone en el texto los valores de cada campo ({nombre} → «Andrés»); un campo sin valor se quita. */
export function fillMessage(template: string, values: Partial<Record<MessageField, string>>): string {
  return template
    .replace(/\{(\w+)\}/g, (match, key: string) => ((MESSAGE_FIELDS as readonly string[]).includes(key) ? (values[key as MessageField] ?? "") : match))
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
