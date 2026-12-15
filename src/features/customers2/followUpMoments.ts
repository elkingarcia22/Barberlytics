import type { AppMessageKey } from "@/app/i18n/types";
import { milestoneLabel } from "./followUpModel";
import type { FollowUpRulesInput } from "./followUpTypes";

/** Los momentos de las reglas: no salen del ritmo sino de una fecha o de sus faltas. */
export type MomentId = "expiring" | "firstThanks" | "birthday" | "anniversary" | "visitMilestone" | "unreliable";
export const MOMENT_IDS: readonly MomentId[] = ["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring", "unreliable"];
/**
 * Los momentos que son de fidelidad (una fecha suya, algo que se le vence): se configuran en Fidelización desde el
 * 2026-12-14. «Falla seguido» no es un gusto sino un problema de agenda: se queda en las reglas del seguimiento.
 */
export type LoyaltyMomentId = Exclude<MomentId, "unreliable">;
export const LOYALTY_MOMENT_IDS: readonly LoyaltyMomentId[] = ["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"];

type Translate = (key: AppMessageKey, values?: Record<string, string | number>) => string;

/** Una lista dicha como se dice: «6 meses, un año y 2 años». */
function joinList(t: Translate, items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} ${t("book.fu.rulesModal.and")} ${items[items.length - 1]}`;
}

/** Cuándo entra cada momento, con sus números. */
export function momentEnterText(t: Translate, moment: MomentId, rules: FollowUpRulesInput): string {
  if (moment === "firstThanks") return t("book.fu.rulesModal.moment.firstThanks.enter", { count: rules.firstThanks.daysAfter });
  if (moment === "expiring") return rules.expiring.kinds.length === 0 ? t("book.fu.rulesModal.moment.expiring.none") : t("book.fu.rulesModal.moment.expiring.enter", { count: rules.expiring.daysBefore });
  if (moment === "birthday") return rules.birthday.daysBefore === 0 ? t("book.fu.rulesModal.moment.birthday.enterToday") : t("book.fu.rulesModal.moment.birthday.enter", { count: rules.birthday.daysBefore });
  if (moment === "unreliable") return t("book.fu.rulesModal.moment.unreliable.enter", { misses: rules.unreliable.misses, days: rules.unreliable.days });
  if (moment === "visitMilestone") {
    const visits = rules.visitMilestone.milestones.map((count) => t("book.fu.rulesModal.moment.visitMilestone.nth", { count }));
    if (visits.length === 0) return t("book.fu.rulesModal.moment.anniversary.enterNone");
    return t("book.fu.rulesModal.moment.visitMilestone.enter", { list: joinList(t, visits) }) + (rules.visitMilestone.everyTen ? ` ${t("book.fu.rulesModal.moment.visitMilestone.enterEvery")}` : "");
  }
  const list = rules.anniversary.milestones.map((months) => milestoneLabel(t, months));
  if (list.length === 0) return t("book.fu.rulesModal.moment.anniversary.enterNone");
  return t("book.fu.rulesModal.moment.anniversary.enter", { list: joinList(t, list) });
}

/** Si el momento entra a «Por hacer» según las reglas. */
export function momentIncluded(rules: FollowUpRulesInput, moment: MomentId): boolean {
  if (moment === "firstThanks") return rules.includeFirstThanks;
  if (moment === "expiring") return rules.includeExpiring;
  if (moment === "birthday") return rules.includeBirthday;
  if (moment === "anniversary") return rules.includeAnniversary;
  if (moment === "visitMilestone") return rules.includeVisitMilestone;
  return rules.includeUnreliable;
}
