import { baseSenderOf, fillMessage, isMomentReason, isPlayReason, offerActionOf, type FollowUpAction, type MessageField } from "@/features/customers/engine";
import type { AppMessageKey } from "@/app/i18n/types";
import type { CallOutcome, FollowUpReasonId, FollowUpRulesInput, LeftOutReasonId, QueueItem } from "./followUpTypes";

/**
 * Lo que la pantalla de Seguimiento hace con la cola, sin JSX: por qué a alguien se le llama en vez de
 * escribirle, qué mensaje sale y con qué firma, cuánto vale la tanda y hasta cuándo se pausa.
 */

/** Por qué se le llama en vez de escribirle: lo dice la fila, así nadie se pregunta por qué no hay mensaje. */
export type CallWhy = "misses" | "noOffer" | "noConsent" | "attempts";

/** Por qué se le llama de entrada. Volver a llamar o agendar tienen su propio porqué (`task`), no este. */
export function callWhyOf(item: Pick<QueueItem, "channel" | "offer" | "consent" | "reason"> & { task?: QueueItem["task"] }): CallWhy | null {
  if (item.channel !== "call" || (item.task !== undefined && item.task !== "call")) return null;
  if (item.reason === "unreliable") return "misses";
  if (item.reason === "birthday") return "noConsent";
  if (!item.offer) return "noOffer";
  if (!item.consent) return "noConsent";
  return "attempts";
}

export const CALL_WHY_KEYS: Readonly<Record<CallWhy, AppMessageKey>> = { misses: "book.fu.why.misses", noOffer: "book.fu.why.noOffer", noConsent: "book.fu.why.noConsent", attempts: "book.fu.why.attempts" };

const MESSAGE_KEYS: Readonly<Record<FollowUpRulesInput["sender"], Readonly<Record<FollowUpReasonId, AppMessageKey>>>> = {
  barber: { late: "book.msg.barber.late", slipping: "book.msg.barber.slipping", noSecond: "book.msg.barber.noSecond", lost: "book.msg.barber.lost", unreliable: "book.msg.barber.unreliable", birthday: "book.msg.barber.birthday", anniversary: "book.msg.barber.anniversary", visitMilestone: "book.msg.barber.visitMilestone", firstThanks: "book.msg.barber.firstThanks", expiring: "book.msg.barber.expiring" },
  shop: { late: "book.msg.shop.late", slipping: "book.msg.shop.slipping", noSecond: "book.msg.shop.noSecond", lost: "book.msg.shop.lost", unreliable: "book.msg.shop.unreliable", birthday: "book.msg.shop.birthday", anniversary: "book.msg.shop.anniversary", visitMilestone: "book.msg.shop.visitMilestone", firstThanks: "book.msg.shop.firstThanks", expiring: "book.msg.shop.expiring" },
};

/**
 * El texto de siempre de un motivo. Con «Preguntar qué pasó» en un motivo de ritmo es otro: no ofrece hueco, saluda y
 * la pregunta va al final.
 */
export const messageKeyOf = (sender: FollowUpRulesInput["sender"], reason: FollowUpReasonId, action?: string): AppMessageKey => (action === "askWhy" && isPlayReason(reason) ? ASK_WHY_KEYS[sender] : MESSAGE_KEYS[sender][reason]);
const ASK_WHY_KEYS: Readonly<Record<FollowUpRulesInput["sender"], AppMessageKey>> = { barber: "book.msg.barber.askWhy", shop: "book.msg.shop.askWhy" };

/**
 * Quién firma de verdad: si su barbero no tiene el hueco que se ofrece (es de otro), el mensaje sale de la
 * barbería, porque «tengo libre…» no sería cierto.
 */
export function senderFor(rules: Pick<FollowUpRulesInput, "sender"> & Partial<Pick<FollowUpRulesInput, "plays" | "moments" | "expiring" | "firstThanks" | "birthday" | "anniversary" | "visitMilestone">>, item: Pick<QueueItem, "assignee" | "offer" | "reason">): FollowUpRulesInput["sender"] {
  // La firma del motivo (si su regla dice una) o la general de su módulo (los momentos, la de Fidelización).
  const base = rules.plays ? baseSenderOf({ sender: rules.sender, moments: rules.moments, plays: rules.plays, birthday: rules.birthday, anniversary: rules.anniversary, visitMilestone: rules.visitMilestone, firstThanks: rules.firstThanks, expiring: rules.expiring }, item.reason) : rules.sender;
  if (base === "shop") return "shop";
  const mine = item.assignee.barberId;
  if (isMomentReason(item.reason)) return "barber";
  return mine !== null && item.offer !== null && item.offer.barberId !== mine ? "shop" : "barber";
}

/** Una fecha que ya acaba en punto («1:30 p. m.») al final de una frase deja «..»: se queda uno. */
export const tidyText = (text: string): string => text.replace(/(?<!\.)\.\.(?!\.)/g, ".");

export const firstName = (full: string): string => full.trim().split(/\s+/)[0] ?? full;

/** Quién firma: su barbero responsable o, si lo sigue recepción, el del hueco que se le ofrece. */
export function signerOf(item: Pick<QueueItem, "assignee" | "offer">, nameOf: (id: string | null) => string | null): string | null {
  const name = nameOf(item.assignee.barberId) ?? nameOf(item.offer?.barberId ?? null);
  return name ? firstName(name) : null;
}

export const LEFT_OUT_KEYS: Readonly<Record<LeftOutReasonId, AppMessageKey>> = { blocked: "book.fu.left.blocked", discarded: "book.fu.left.discarded", booked: "book.fu.left.booked", paused: "book.fu.left.paused", recent: "book.fu.left.recent", heldOut: "book.fu.left.heldOut", automatic: "book.fu.left.automatic", noConsent: "book.fu.left.noConsent" };

export const OUTCOME_KEYS: Readonly<Record<CallOutcome | "sent" | "heldOut", AppMessageKey>> = {
  booked: "book.fu.outcome.booked",
  noAnswer: "book.fu.outcome.noAnswer",
  declined: "book.fu.outcome.declined",
  later: "book.fu.outcome.later",
  notYet: "book.fu.outcome.notYet",
  sent: "book.fu.outcome.sent",
  heldOut: "book.fu.outcome.heldOut",
};

export const CALL_OUTCOMES: readonly CallOutcome[] = ["booked", "noAnswer", "declined", "later", "notYet"];

/** Lo que dejaría una visita de cada uno si vuelven todos (el barbero no lo recibe). */
export const worthOf = (items: readonly Pick<QueueItem, "ticket">[]): number => items.reduce((sum, item) => sum + (item.ticket ?? 0), 0);

const DAY_MS = 86_400_000;
export const PAUSE_DAYS = { week: 7, month: 30 } as const;

/** Hasta cuándo se pausa: a las 9 de la mañana del día que toque, para que vuelva a la cola con el día. */
export function pauseUntil(days: number, now: Date = new Date()): string {
  const until = new Date(now.getTime() + days * DAY_MS);
  until.setHours(9, 0, 0, 0);
  return until.toISOString();
}

/** El nombre de cada acción del seguimiento, igual en las reglas, «Qué funciona» y la ficha. */
export const FOLLOW_UP_ACTION_KEYS = { reminder: "book.fu.plays.action.reminder", discount: "book.fu.plays.action.discount", gift: "book.fu.plays.action.gift", product: "book.fu.plays.action.product", credit: "book.fu.plays.action.credit", askWhy: "book.fu.plays.action.askWhy" } as const;

/** El hito del aniversario dicho en palabras: «6 meses», «un año», «2 años». */
export function milestoneLabel(t: (key: AppMessageKey, values?: Record<string, string | number>) => string, months: number): string {
  if (months % 12 !== 0) return t("book.fu.milestone.months", { count: months });
  const years = months / 12;
  return years === 1 ? t("book.fu.milestone.year") : t("book.fu.milestone.years", { count: years });
}

/** Lo que vence dicho en palabras para el mensaje: «tu sesión de «Paquete 4 cortes»» o «tu cupón VUELVE123». */
export function expiringLabel(t: (key: AppMessageKey, values?: Record<string, string | number>) => string, item: { kind: "package" | "coupon"; name: string }): string {
  return item.kind === "package" ? t("book.fu.expiring.package", { name: item.name }) : t("book.fu.expiring.coupon", { name: item.name });
}

/** Los valores con que se arma un mensaje, con los nombres que usan las plantillas de siempre. */
export interface MessageValues {
  name: string;
  barber: string;
  shop: string;
  day: string;
  time: string;
  count: number | string;
  what: string;
  date: string;
}

/** Los mismos valores con los nombres de los campos que escribe la barbería ({nombre}, {barbero}…). */
export const fieldValuesOf = (values: MessageValues): Partial<Record<MessageField, string>> => ({ nombre: values.name, barbero: values.barber, barberia: values.shop, dia: values.day, tiempo: values.time, visitas: String(values.count), que: values.what, fecha: values.date });

/** El texto de siempre de un motivo, con sus campos a la vista ({nombre}, {barbero}…): el punto de partida para editarlo. */
export function defaultTemplateOf(t: (key: AppMessageKey, values?: Record<string, string | number>) => string, sender: FollowUpRulesInput["sender"], reason: FollowUpReasonId, action?: string): string {
  return t(messageKeyOf(sender, reason, action), { name: "{nombre}", barber: "{barbero}", shop: "{barberia}", day: "{dia}", time: "{tiempo}", count: "{visitas}", what: "{que}", date: "{fecha}" });
}

/** El cuerpo del mensaje: el texto propio del motivo con sus campos, o el de siempre. */
export function baseMessageOf(t: (key: AppMessageKey, values?: Record<string, string | number>) => string, custom: string | null, sender: FollowUpRulesInput["sender"], reason: FollowUpReasonId, values: MessageValues, action?: string): string {
  return custom ? fillMessage(custom, fieldValuesOf(values)) : t(messageKeyOf(sender, reason, action), values as unknown as Record<string, string | number>);
}

type T = (key: AppMessageKey, values?: Record<string, string | number>) => string;
type MessagePlay = { action: FollowUpAction; askContext: boolean; message: string | null };

/** La salida de «aún no», como texto: va dentro del mensaje y se edita como lo demás. */
export const contextLineOf = (t: T, sender: FollowUpRulesInput["sender"]): string => t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context");

/**
 * El mensaje entero de un motivo, con sus campos: el que escribió la barbería o el de siempre, que es el saludo, el
 * campo {oferta} si lleva algo (el descuento, el regalo, el saldo), la pregunta si es «Preguntar qué pasó» y la salida
 * de «aún no» si la regla la pide. Todo es texto editable menos los campos entre llaves.
 */
export function messageTemplateOf(t: T, sender: FollowUpRulesInput["sender"], reason: FollowUpReasonId, play: MessagePlay | null): string {
  if (play?.message) return play.message;
  const action = play?.action;
  const parts = [defaultTemplateOf(t, sender, reason, action), action && offerActionOf(action) ? "{oferta}" : null, action === "askWhy" ? t("book.fu.play.line.askWhy") : null, isPlayReason(reason) && play?.askContext && action !== "askWhy" ? contextLineOf(t, sender) : null];
  return parts.filter(Boolean).join(" ");
}

/** El mensaje como le llega: los campos con sus valores; si lleva algo y el texto no tiene {oferta}, se suma al final. */
export function renderMessage(template: string, values: MessageValues, offerLine: string | null): string {
  const filled = fillMessage(template, { ...fieldValuesOf(values), oferta: offerLine ?? "" });
  return tidyText(offerLine && !template.includes("{oferta}") ? `${filled} ${offerLine}` : filled);
}

/**
 * Al cambiar la regla, el texto propio sigue a la configuración: si la acción pasa a llevar algo, se suma {oferta}; si
 * deja de llevarlo, se quita; «Dejarle decir aún no» pone o quita su frase; y pasar a «Preguntar qué pasó» (o salir de
 * ella) vuelve al texto de siempre, porque es otro mensaje. Sin texto propio no hay nada que tocar.
 */
export function followMessage(t: T, sender: FollowUpRulesInput["sender"], play: MessagePlay, patch: Partial<MessagePlay>): Partial<MessagePlay> {
  if (!play.message || patch.message !== undefined) return patch;
  // Pasar a «Preguntar qué pasó» o salir de ella es otro mensaje: vuelve al de siempre de la opción nueva.
  if (patch.action && patch.action !== play.action && (patch.action === "askWhy" || play.action === "askWhy")) return { ...patch, message: null };
  let message = play.message;
  if (patch.action && patch.action !== play.action) {
    if (offerActionOf(patch.action) && !message.includes("{oferta}")) message = `${message} {oferta}`;
    if (!offerActionOf(patch.action)) message = message.replace(/\s*\{oferta\}/g, "");
  }
  if (patch.askContext !== undefined && patch.askContext !== play.askContext) {
    const line = contextLineOf(t, sender);
    message = patch.askContext ? `${message} ${line}` : message.replace(line, "").trim();
  }
  return { ...patch, message: message.trim() };
}
