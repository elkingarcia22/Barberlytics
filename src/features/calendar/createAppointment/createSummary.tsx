import * as React from "react";
import { startOfDay } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DatePicker } from "@/components/date";
import { Field } from "@/components/forms";
import { Text } from "@/components/typography";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { REPEAT_KEYS, repeatRuleSchema, type RepeatRule } from "../types";
import type { CreateDraft } from "./useCreateDraft";
import { PanelBox } from "@/components/panel";

/** Lo que casi nunca se toca: sin cita previa, repetir y la nota para el barbero. */
export function ExtrasCard({ draft, className }: { draft: CreateDraft; className?: string }) {
  const t = useAppT();
  const { current } = useLocale();
  const walkInId = React.useId();
  return (
    <PanelBox as="section" divided className={className} data-testid="create-extras">
      <div className="flex items-start justify-between gap-4">
        <label htmlFor={walkInId} className="min-w-0 space-y-0.5">
          <Text as="span" size="sm" weight="medium" className="block">
            {t("calendar.create.walkInSwitch")}
          </Text>
          <Text as="span" size="ui" tone="muted" className="block">
            {t("calendar.createV.walkInShort")}
          </Text>
        </label>
        <Switch id={walkInId} checked={draft.walkIn} onCheckedChange={draft.setWalkIn} data-testid="create-appointment-walkin" />
      </div>
      <div>
        <Field label={t("calendar.create.repeat")}>
          <Select value={draft.repeat} onValueChange={(value) => draft.setRepeat(value as RepeatRule)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {repeatRuleSchema.options.map((option) => (
                <SelectItem key={option} value={option}>
                  {t(REPEAT_KEYS[option])}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        {draft.repeat !== "none" && (
          <DatePicker
            className="mt-3"
            label={t("calendar.createV.repeatUntil")}
            placeholder={t("calendar.createV.repeatUntilPick")}
            value={draft.repeatUntil}
            onChange={(value) => draft.setRepeatUntil(value ?? null)}
            minDate={startOfDay(draft.start ?? draft.now)}
            locale={current.intl}
          />
        )}
      </div>
      <div>
        <Field label={t("calendar.create.notes")}>
          <Textarea value={draft.notes} onChange={(event) => draft.setNotes(event.target.value)} rows={2} placeholder={t("calendar.createV.notesPlaceholder")} />
        </Field>
      </div>
    </PanelBox>
  );
}
