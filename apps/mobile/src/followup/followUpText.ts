import { formatDistanceToNowStrict } from "date-fns";

import { offerActionOf, offerFor, playOf } from "@/features/customers/engine/index";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import type { FollowUpWay, MoveId, MoveWhy } from "@/features/customers2/followUpCaseModel";
import { CALL_WHY_KEYS, callWhyOf, expiringLabel, firstName, FOLLOW_UP_ACTION_KEYS, messageTemplateOf, milestoneLabel, OUTCOME_KEYS, renderMessage, senderFor, signerOf, type CallWhy } from "@/features/customers2/followUpModel";
import { REPLY_KEYS, shownStatusOf, STATUS_KEYS, windowDayOf, type CaseMode, type ShownStatus } from "@/features/customers2/followUpResultsModel";
import type { CallOutcome, FollowUpsResponse, QueueItem, QueueTask, ResultCase } from "@/features/customers2/followUpTypes";
import { rhythmText, shortDay } from "~/customers/customerText";
import type { GiftNames } from "~/data/followUps";
import { t } from "~/i18n";
import type { StatusStyle } from "~/vaho/data-display";
import { DATE_FNS, DATE_LOCALE } from "~/vaho/date/dateText";
import type { PanelCardTone } from "~/vaho/panel";

/** Cómo se dice el seguimiento en la app: los mismos nombres, porqués y mensajes que en la web. */

const ago = (iso: string): string => formatDistanceToNowStrict(new Date(iso), { addSuffix: true, ...DATE_FNS });
const intl = (iso: string, options: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat(DATE_LOCALE, options).format(new Date(iso));
/** «sábado, 26 de diciembre, 10:30 a. m.» */
const longMoment = (iso: string): string => intl(iso, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const longDay = (iso: string): string => intl(iso, { weekday: "long", day: "numeric", month: "long" });

export const reasonText = (reason: ResultCase["reason"]): string | null => (reason ? t(REASON_KEYS[reason]) : null);

export const TASK_VOCABULARY: Readonly<Record<QueueTask, StatusStyle>> = {
  reschedule: { variant: "positive", icon: "calendarAdd", label: t("book.fu.task.reschedule") },
  callBack: { variant: "warning", icon: "phone", label: "Volver a llamar" },
  call: { variant: "outline", icon: "phone", label: t("book.fu.task.call") },
  write: { variant: "info", icon: "chat", label: t("book.fu.task.write") },
};
export const PAUSED_STYLE: StatusStyle = { variant: "neutral", icon: "pause", label: "Pausado" };

export const RESULT_VOCABULARY: Readonly<Record<ShownStatus, StatusStyle>> = {
  waiting: { variant: "info", icon: "clock", label: t(STATUS_KEYS.waiting) },
  returned: { variant: "positive", icon: "success", label: t(STATUS_KEYS.returned) },
  notReturned: { variant: "negative", icon: "close", label: t(STATUS_KEYS.notReturned) },
  heldOut: { variant: "outline", label: t(STATUS_KEYS.heldOut) },
};

const callWhyText = (why: CallWhy, item: Pick<QueueItem, "misses" | "attempts"> | null): string => t(CALL_WHY_KEYS[why], { count: (why === "misses" ? item?.misses : item?.attempts) ?? 0 });

/** Por qué está en la lista: lo que hay que saber antes de llamar o de agendar. */
export function taskWhy(item: QueueItem): string {
  if (item.pausedUntil) return t("book.fu.pausedUntil", { date: shortDay(item.pausedUntil) });
  switch (item.task) {
    case "reschedule":
      return item.note ?? t(item.response === "booked" ? "book.fu.taskWhy.booked" : "book.fu.taskWhy.later");
    case "callBack":
      if (item.contactedAt) return t("book.fu.taskWhy.callBack", { ago: ago(item.contactedAt) });
      break;
    case "call": {
      if (item.complaint) return t("book.fu.taskWhy.complaint", { rating: item.complaint.rating });
      const why = callWhyOf(item);
      if (why) return callWhyText(why, item);
      break;
    }
  }
  return lastVisitText(item);
}

export const lastVisitText = ({ lastVisitAt }: Pick<QueueItem, "lastVisitAt">): string => (lastVisitAt ? t("book.fu.lastVisit", { ago: ago(lastVisitAt) }) : "Aún no viene");
export const rhythmAndVisit = (item: QueueItem): string => `${rhythmText(item.rhythmDays)} · ${lastVisitText(item)}`;

export function resultDetail(item: ResultCase, now: Date): string {
  const status = shownStatusOf(item);
  if (status === "returned") return item.returnedAt ? t("book.res.detail.returned", { date: shortDay(item.returnedAt) }) : "";
  if (status === "waiting") return t("book.res.detail.waiting", { ...windowDayOf(item, now) });
  return new Date(item.againAt) <= now ? t("book.res.detail.again") : t("book.res.detail.notReturned", { date: shortDay(item.againAt) });
}

export const responseText = (item: Pick<ResultCase, "response" | "channel">): string | null => (item.response ? t((item.channel === "call" ? OUTCOME_KEYS : REPLY_KEYS)[item.response]) : null);

/* --- El caso --- */

export const MODE_LOOK: Readonly<Record<Exclude<CaseMode, "none">, { label: string; tone: PanelCardTone }>> = {
  todo: { label: t("book.fu.queueTitle"), tone: "warning" },
  paused: { label: "Pausado", tone: "info" },
  discarded: { label: t("book.fu.left.discarded"), tone: "danger" },
  waiting: { label: t(STATUS_KEYS.waiting), tone: "info" },
  returned: { label: t(STATUS_KEYS.returned), tone: "success" },
  notReturned: { label: t(STATUS_KEYS.notReturned), tone: "danger" },
  heldOut: { label: t(STATUS_KEYS.heldOut), tone: "info" },
};

export const wayText = (way: FollowUpWay): string => (way === "call" ? t("book.case.way.call") : way === "message" ? t("book.case.way.message") : t(FOLLOW_UP_ACTION_KEYS[way]));

/** Qué sigue, en una línea, según el punto del caso. */
export function caseLead(mode: CaseMode, item: QueueItem | null, latest: ResultCase | null, canWrite: boolean): string {
  switch (mode) {
    case "todo": {
      if (!item) return "";
      if (item.complaint) return t("book.case.next.complaint");
      if (item.task === "reschedule") return t(item.response === "booked" ? "book.case.next.booked" : "book.case.next.later");
      if (item.task === "callBack" && item.contactedAt) return `${taskWhy(item)} y no contestó: toca llamar.`;
      const why = callWhyOf(item);
      if (why) {
        const text = callWhyText(why, item);
        return t("book.case.next.call", { why: text.charAt(0).toLowerCase() + text.slice(1) });
      }
      if (!canWrite) return t("book.case.next.writeOwner");
      return item.offer ? t("book.case.next.write", { day: longMoment(item.offer.start) }) : t("book.case.next.writePlain");
    }
    case "paused":
      return item?.pausedUntil ? t("book.case.next.paused", { date: shortDay(item.pausedUntil) }) : "";
    case "waiting":
      if (latest?.response === "later") return t("book.case.next.later");
      if (latest?.response === "booked") return t("book.case.next.booked");
      return latest ? t("book.case.next.waiting", { date: shortDay(latest.windowEndsAt) }) : "";
    case "returned":
      return t("book.case.next.returned");
    case "notReturned":
      return latest ? t("book.case.next.notReturned", { date: shortDay(latest.againAt) }) : "";
    case "heldOut":
      return latest ? t("book.case.next.heldOut", { date: shortDay(latest.againAt) }) : "";
    case "discarded":
      return t("book.case.next.discarded");
    case "none":
      return "Ahora no hay nada que hacer con este cliente.";
  }
}

/** Lo que añade a la línea de arriba el porqué de lo recomendado; lo que solo la repite no sale. */
export function extraWhy(why: MoveWhy | undefined, id: MoveId | undefined, lastNote: string | null): string | undefined {
  if (!why || !id) return undefined;
  switch (why.kind) {
    case "works":
      return t("book.case.why.works", { way: wayText(why.way), returned: why.returned, tries: why.tries });
    case "noReply":
      return t("book.case.why.noReply", { count: why.days });
    case "giveUp":
      return t("book.case.why.giveUp", { count: why.count });
    case "complaint":
      return t("book.case.why.complaint", { rating: why.rating });
    case "declined":
      return t("book.case.why.declined");
    case "later":
    case "booked":
      return lastNote ? `«${lastNote}»` : undefined;
    default:
      return undefined;
  }
}

/* --- Lo que se anota --- */

export type ContactChannel = "call" | "whatsapp";
export const outcomeText = (outcome: CallOutcome, channel: ContactChannel): string => t((channel === "call" ? OUTCOME_KEYS : REPLY_KEYS)[outcome]);

/* --- El mensaje --- */

/** Si algún mensaje regala algo: su nombre sale del catálogo y hay que tenerlo antes de mandar. */
export function needsGiftNames(data: FollowUpsResponse, items: readonly QueueItem[]): boolean {
  return items.some((item) => {
    const base = playOf(data.rules, item.reason);
    const action = base ? offerFor(base, item.attempts).action : null;
    return action === "gift" || action === "product";
  });
}

/** El mensaje como le va a llegar, con la firma, el hueco y lo que la regla le suma. El mismo que arma la web. */
export function previewOf(data: FollowUpsResponse, item: QueueItem, gifts: GiftNames, formatMoney: (value: number) => string): string {
  const sender = senderFor(data.rules, item);
  const nameOf = (id: string | null) => data.barbers.find((barber) => barber.id === id)?.name ?? null;
  const base = playOf(data.rules, item.reason);
  const play = base ? offerFor(base, item.attempts) : null;
  const giftLine = (id: string | null) => t("book.fu.play.line.gift", { gift: (id ? gifts.get(id)?.toLocaleLowerCase() : undefined) ?? t("book.fu.play.giftDefault") });
  const lineOf = (): string | null => {
    if (!play || !offerActionOf(play.action)) return null;
    if (play.action === "discount") return t("book.fu.play.line.discount", { pct: play.discountPct });
    if (play.action === "credit") return t("book.fu.play.line.credit", { amount: formatMoney(play.creditAmount) });
    return giftLine(play.action === "gift" ? play.giftServiceId : play.giftProductId);
  };
  const values = {
    name: firstName(item.name),
    barber: signerOf(item, nameOf) ?? data.shopName,
    shop: data.shopName,
    day: item.offer ? longMoment(item.offer.start) : "",
    time: milestoneLabel(t, item.milestoneMonths ?? 12),
    count: item.completedVisits,
    what: item.expiring ? expiringLabel(t, item.expiring) : "",
    date: item.expiring ? longDay(item.expiring.expiresAt) : "",
  };
  return renderMessage(messageTemplateOf(t, sender, item.reason, play), values, lineOf());
}
