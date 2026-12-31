import type { AppMessageKey } from "@/app/i18n/types";
import type { FollowUpAction } from "@/features/customers/engine";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import { momentIncluded, type MomentId } from "./followUpMoments";
import type { FollowUpPlayInput, FollowUpRulesInput, OfferStepInput, PlayReasonId } from "./followUpTypes";

/** Las reglas del seguimiento y de los momentos dichas en palabras, sin JSX: las usan la web y la app. */

/** El interruptor de cada momento dentro de las reglas. */
export const MOMENT_INCLUDE = { expiring: "includeExpiring", firstThanks: "includeFirstThanks", birthday: "includeBirthday", anniversary: "includeAnniversary", visitMilestone: "includeVisitMilestone", unreliable: "includeUnreliable" } as const;

/**
 * Cada motivo firma con su barbero o con la barbería. Las reglas viejas decían «como en general»: al abrir quedan con la
 * firma que tenía la general, así se ve y se guarda lo que de verdad sale.
 */
export function withOwnSenders(rules: FollowUpRulesInput): FollowUpRulesInput {
  const own = (play: FollowUpPlayInput): FollowUpPlayInput => (play.sender === "inherit" ? { ...play, sender: rules.sender } : play);
  return {
    ...rules,
    plays: { late: own(rules.plays.late), noSecond: own(rules.plays.noSecond), slipping: own(rules.plays.slipping), lost: own(rules.plays.lost) },
    firstThanks: { ...rules.firstThanks, play: own(rules.firstThanks.play) },
    expiring: { ...rules.expiring, play: own(rules.expiring.play) },
    birthday: { ...rules.birthday, play: own(rules.birthday.play) },
    anniversary: { ...rules.anniversary, play: own(rules.anniversary.play) },
    visitMilestone: { ...rules.visitMilestone, play: own(rules.visitMilestone.play) },
  };
}
type Translate = (key: AppMessageKey, values?: Record<string, string | number>) => string;

/** Lo que dice la regla de un motivo, en una línea: «Descuento del 10 % · a los 3 días · sale solo». */
export function summaryOf(t: Translate, play: FollowUpPlayInput, included: boolean, moment?: "greeting" | "notice"): string {
  if (!included) return t("book.fu.rulesModal.excluded");
  const action = moment && play.action === "reminder" ? t(moment === "notice" ? "book.fu.rulesModal.moment.notice" : "book.fu.rulesModal.action.greeting") : actionLabelOf(t, play);
  const when = moment ? null : play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays });
  const signer = play.sender === "shop" ? t("book.fu.rulesModal.signedShop") : null;
  const last = play.nextOffers[play.nextOffers.length - 1];
  const rises = !moment && last ? t("book.fu.rulesModal.escalate.summary", { what: actionLabelOf(t, last).toLocaleLowerCase() }) : null;
  return [action, when?.toLocaleLowerCase(), rises, play.auto ? t("book.fu.rulesModal.chip.auto").toLocaleLowerCase() : t("book.fu.rulesModal.chip.manualShort"), signer].filter(Boolean).join(" · ");
}

/** La acción en pocas palabras: «10 % de descuento», «Saldo a favor», «Servicio de regalo». */
export const actionLabelOf = (t: Translate, play: Pick<FollowUpPlayInput, "action" | "discountPct">): string => (play.action === "discount" ? t("book.fu.plays.summary.discount", { pct: play.discountPct }) : t(FOLLOW_UP_ACTION_KEYS[play.action]));

export const includedOf = (rules: FollowUpRulesInput, reason: PlayReasonId) => (reason === "slipping" ? rules.includeSlipping : reason === "lost" ? rules.includeLost : true);

/** Lo que hace un momento en una línea: su regla, o la llamada de «falla seguido». */
export function momentSummaryOf(t: Translate, rules: FollowUpRulesInput, id: MomentId): string {
  if (id === "unreliable") return momentIncluded(rules, id) ? t("book.fu.rulesModal.moment.unreliable.summary", { misses: rules.unreliable.misses, days: rules.unreliable.days }) : t("book.fu.rulesModal.excluded");
  return summaryOf(t, id === "expiring" ? rules.expiring.play : id === "firstThanks" ? rules.firstThanks.play : id === "birthday" ? rules.birthday.play : id === "anniversary" ? rules.anniversary.play : rules.visitMilestone.play, momentIncluded(rules, id), id === "expiring" ? "notice" : "greeting");
}

/** El escalón que se propone al sumar uno: un paso más fuerte que lo último que lleva, entre lo que el motivo permite. */
export function nextStepOf(last: OfferStepInput, actions: readonly FollowUpAction[]): OfferStepInput {
  if (last.action === "discount") return { ...last, discountPct: Math.min(100, last.discountPct + 5) };
  if ((last.action === "reminder" || last.action === "askWhy") && actions.includes("discount")) return { ...last, action: "discount", discountPct: 10 };
  return { ...last, action: actions.includes("gift") ? "gift" : last.action };
}
