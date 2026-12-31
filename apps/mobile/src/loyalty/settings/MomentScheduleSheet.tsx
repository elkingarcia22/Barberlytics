import * as React from "react";
import { View } from "react-native";

import { QUIET_HOURS } from "@/features/customers/engine/index";
import type { FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { useMomentRules, useSaveMomentRules } from "~/data/loyalty";
import { t } from "~/i18n";
import { Field } from "~/vaho/forms";
import { SegmentedControl, Select, ToggleGroup } from "~/vaho/selection";

import { isChanged, SettingsGate, SettingsSheet } from "./SettingsSheet";
import { DAY_SHORT_KEY, hourText, SENDER_KEY, WEEK_ORDER } from "./settingsText";

const HOURS = Array.from({ length: QUIET_HOURS.max - QUIET_HOURS.min + 1 }, (_, index) => QUIET_HOURS.min + index);

/** Los días, las horas y la firma de los momentos. Es aparte del seguimiento. */
export function MomentScheduleSheet() {
  const query = useMomentRules();
  return <SettingsGate query={query}>{(rules) => <ScheduleForm rules={rules} />}</SettingsGate>;
}

function ScheduleForm({ rules }: { rules: FollowUpRulesInput }) {
  const save = useSaveMomentRules();
  const [value, setValue] = React.useState(rules.moments);
  const { quiet, sender } = value;
  const setQuiet = (patch: Partial<typeof quiet>) => setValue((current) => ({ ...current, quiet: { ...current.quiet, ...patch } }));
  // Siempre queda al menos un día con mensajes.
  const setDays = (days: readonly string[]) => (days.length > 0 ? setQuiet({ offDays: WEEK_ORDER.filter((day) => !days.includes(String(day))).sort((a, b) => a - b) }) : undefined);
  const hours = (keep: (hour: number) => boolean) => HOURS.filter(keep).map((hour) => ({ value: String(hour), label: hourText(hour) }));
  return (
    <SettingsSheet title="Horario y firma" description={t("loyalty.moments.settings.scheduleHint")} dirty={isChanged(value, rules.moments)} pending={save.isPending} onSave={() => save.mutateAsync({ ...rules, moments: value })}>
      <Field label={t("book.fu.rulesModal.quiet.days")} description={t("book.fu.rulesModal.quiet.legal")}>
        <ToggleGroup type="multiple" aria-label={t("book.fu.rulesModal.quiet.days")} value={WEEK_ORDER.filter((day) => !quiet.offDays.includes(day)).map(String)} onValueChange={setDays} options={WEEK_ORDER.map((day) => ({ value: String(day), label: t(DAY_SHORT_KEY[day]) }))} />
      </Field>
      <View className="flex-row gap-3">
        <Field label={t("book.fu.rulesModal.quiet.from")} className="flex-1">
          <Select inSheet value={String(quiet.fromHour)} onValueChange={(next) => setQuiet({ fromHour: Number(next) })} options={hours((hour) => hour < quiet.toHour)} />
        </Field>
        <Field label={t("book.fu.rulesModal.quiet.to")} className="flex-1">
          <Select inSheet value={String(quiet.toHour)} onValueChange={(next) => setQuiet({ toHour: Number(next) })} options={hours((hour) => hour > quiet.fromHour)} />
        </Field>
      </View>
      <Field label={t("book.fu.rulesModal.tab.sender")} description={t("loyalty.moments.settings.senderHint")}>
        <SegmentedControl aria-label={t("book.fu.rulesModal.tab.sender")} value={sender} onValueChange={(next) => setValue((current) => ({ ...current, sender: next === "shop" ? "shop" : "barber" }))} options={(["barber", "shop"] as const).map((id) => ({ value: id, label: t(SENDER_KEY[id]) }))} />
      </Field>
    </SettingsSheet>
  );
}
