import type * as React from "react";

import { ANNIVERSARY_MILESTONES, EXPIRING_KINDS, MAX_BIRTHDAY_DAYS, MAX_EXPIRING_DAYS, MAX_FIRST_THANKS_DAYS, VISIT_MILESTONES } from "@/features/customers/engine/index";
import { milestoneLabel } from "@/features/customers2/followUpModel";
import type { LoyaltyMomentId } from "@/features/customers2/followUpMoments";
import type { FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { t } from "~/i18n";
import { Field } from "~/vaho/forms";
import { Switch, ToggleGroup } from "~/vaho/selection";

import { QuickNumber } from "./OfferFields";

interface MomentEnterProps {
  moment: LoyaltyMomentId;
  rules: FollowUpRulesInput;
  onRules: React.Dispatch<React.SetStateAction<FollowUpRulesInput>>;
}

/** Cuándo entra cada momento: sus días antes o después, o los hitos que se celebran. */
export function MomentEnter({ moment, rules, onRules }: MomentEnterProps) {
  const set = <K extends LoyaltyMomentId>(key: K, patch: Partial<FollowUpRulesInput[K]>) => onRules((current) => ({ ...current, [key]: { ...current[key], ...patch } }));
  const days = t("book.fu.rulesModal.daysSuffix");
  if (moment === "firstThanks") return <QuickNumber label={t("book.fu.rulesModal.moment.firstThanks.daysAfter")} hint={t("book.fu.rulesModal.moment.firstThanks.daysHint")} value={rules.firstThanks.daysAfter} min={1} max={MAX_FIRST_THANKS_DAYS} suffix={days} unit="día" onChange={(daysAfter) => set("firstThanks", { daysAfter })} />;
  if (moment === "birthday") return <QuickNumber label={t("book.fu.rulesModal.moment.birthday.daysBefore")} value={rules.birthday.daysBefore} min={0} max={MAX_BIRTHDAY_DAYS} suffix={days} unit="día" onChange={(daysBefore) => set("birthday", { daysBefore })} />;
  if (moment === "expiring") {
    return (
      <>
        <QuickNumber label={t("book.fu.rulesModal.moment.expiring.daysBefore")} value={rules.expiring.daysBefore} min={1} max={MAX_EXPIRING_DAYS} suffix={days} unit="día" onChange={(daysBefore) => set("expiring", { daysBefore })} />
        <Picks label={t("book.fu.rulesModal.moment.expiring.kinds")} values={EXPIRING_KINDS} picked={rules.expiring.kinds} text={(kind) => t(`book.fu.rulesModal.moment.expiring.kind.${kind}`)} onPicked={(kinds) => set("expiring", { kinds })} />
      </>
    );
  }
  if (moment === "visitMilestone") {
    return (
      <>
        <Picks label={t("book.fu.rulesModal.moment.visitMilestone.milestones")} values={VISIT_MILESTONES} picked={rules.visitMilestone.milestones} text={(count) => t("book.fu.rulesModal.moment.visitMilestone.chip", { count })} onPicked={(milestones) => set("visitMilestone", { milestones })} />
        <Switch label={t("book.fu.rulesModal.moment.visitMilestone.everyTen")} description={t("book.fu.rulesModal.moment.visitMilestone.everyTenHint")} checked={rules.visitMilestone.everyTen} onCheckedChange={(everyTen) => set("visitMilestone", { everyTen })} />
      </>
    );
  }
  return (
    <>
      <Picks label={t("book.fu.rulesModal.moment.anniversary.milestones")} values={ANNIVERSARY_MILESTONES} picked={rules.anniversary.milestones} text={(months) => milestoneLabel(t, months)} onPicked={(milestones) => set("anniversary", { milestones })} />
      <Switch label={t("book.fu.rulesModal.moment.anniversary.everyYear")} description={t("book.fu.rulesModal.moment.anniversary.everyYearHint")} checked={rules.anniversary.everyYear} onCheckedChange={(everyYear) => set("anniversary", { everyYear })} />
    </>
  );
}

/** Varias opciones que se marcan a la vez; se guardan siempre en su orden. */
function Picks<T extends string | number>({ label, values, picked, text, onPicked }: { label: string; values: readonly T[]; picked: readonly (string | number)[]; text: (value: T) => string; onPicked: (values: T[]) => void }) {
  return (
    <Field label={label}>
      <ToggleGroup type="multiple" aria-label={label} value={picked.map(String)} onValueChange={(next) => onPicked(values.filter((value) => next.includes(String(value))))} options={values.map((value) => ({ value: String(value), label: text(value) }))} />
    </Field>
  );
}
