import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import {
  MAX_SURVEY_MESSAGE,
  SURVEY_CHANNELS,
  SURVEY_COOLDOWN_DAYS,
  SURVEY_DELAY_HOURS,
  SURVEY_LOW_RATINGS,
  SURVEY_NOTIFY,
  SURVEY_REMINDER_DAYS,
  SURVEY_RESPOND_HOURS,
  type SurveySettings,
} from "@/features/customers2/satisfaction/satisfactionTypes";
import { googleLinkMissing, surveyIssuesOf, surveyPreviewOf, surveyValid } from "@/features/loyalty/surveySettingsModel";
import { useSaveSurveySettings, useSurveySettings } from "~/data/loyalty";
import { t } from "~/i18n";
import { Alert } from "~/vaho/feedback";
import { Field, Input, SettingsBlock, SettingsRow, SettingsSwitch, Textarea } from "~/vaho/forms";
import { SegmentedControl, Select, ToggleGroup } from "~/vaho/selection";

import { isChanged, SettingsGate, SettingsSheet } from "./SettingsSheet";
import { MessageBubble } from "./MessageBubble";
import { cooldownText, delayText, reminderText, SURVEY_PART_HINT, SURVEY_PART_TITLE, surveyPartFrom, type SurveyPart } from "./settingsText";

/** `t()` cambia lo que va entre llaves: para enseñarlo tal cual hay que dárselo. */
const FIELDS = { nombre: "{nombre}", barbero: "{barbero}", barberia: "{barberia}", enlace: "{enlace}" } as const;

/** Una parte de la encuesta: cuándo sale, qué pregunta, qué pasa con las malas o la reseña en Google. */
export function SurveySheet() {
  const part = surveyPartFrom(useLocalSearchParams<{ parte: string }>().parte);
  const query = useSurveySettings();
  return (
    <SettingsGate query={query} missing={!part}>
      {(saved) => (part ? <SurveyForm part={part} saved={saved} /> : null)}
    </SettingsGate>
  );
}

type SetSetting = <K extends keyof SurveySettings>(key: K, value: SurveySettings[K]) => void;
interface PartProps {
  value: SurveySettings;
  set: SetSetting;
}

function SurveyForm({ part, saved }: { part: SurveyPart; saved: SurveySettings }) {
  const save = useSaveSurveySettings();
  const [value, setValue] = React.useState(saved);
  const set: SetSetting = (key, next) => setValue((current) => ({ ...current, [key]: next }));
  const Part = PARTS[part];
  return (
    <SettingsSheet title={t(SURVEY_PART_TITLE[part])} description={t(SURVEY_PART_HINT[part])} dirty={isChanged(value, saved)} invalid={!surveyValid(value)} pending={save.isPending} onSave={() => save.mutateAsync(value)}>
      <Part value={value} set={set} />
    </SettingsSheet>
  );
}

/** Una lista corta de números dicha en palabras. */
function Choice<T extends number>({ value, values, label, onChange }: { value: T; values: readonly T[]; label: (value: T) => string; onChange: (value: T) => void }) {
  return <Select inSheet value={String(value)} onValueChange={(next) => onChange(Number(next) as T)} options={values.map((item) => ({ value: String(item), label: label(item) }))} />;
}

function When({ value, set }: PartProps) {
  return (
    <>
      <Field label={t("loyalty.survey.channel")} description={t("loyalty.survey.channelHint")}>
        <SegmentedControl aria-label={t("loyalty.survey.channel")} value={value.channel} onValueChange={(next) => set("channel", next as SurveySettings["channel"])} options={SURVEY_CHANNELS.map((id) => ({ value: id, label: t(`loyalty.survey.channel.${id}`) }))} />
      </Field>
      <Field label={t("loyalty.survey.delay")} description={t("loyalty.survey.delayHint")}>
        <Choice value={value.delayHours} values={SURVEY_DELAY_HOURS} label={delayText} onChange={(next) => set("delayHours", next)} />
      </Field>
      <Field label={t("loyalty.survey.reminder")} description={t("loyalty.survey.reminderHint")}>
        <Choice value={value.reminderDays} values={SURVEY_REMINDER_DAYS} label={reminderText} onChange={(next) => set("reminderDays", next)} />
      </Field>
      <Field label={t("loyalty.survey.cooldown")} description={t("loyalty.survey.cooldownHint")}>
        <Choice value={value.cooldownDays} values={SURVEY_COOLDOWN_DAYS} label={cooldownText} onChange={(next) => set("cooldownDays", next)} />
      </Field>
    </>
  );
}

function Questions({ value, set }: PartProps) {
  const issue = surveyIssuesOf(value).message;
  const sample = { name: t("loyalty.survey.sample.name"), barber: t("loyalty.survey.sample.barber"), shop: t("loyalty.survey.sample.shop"), link: t("loyalty.survey.sample.link") };
  return (
    <>
      <SettingsBlock title="Las preguntas">
        <SettingsRow label={t("loyalty.survey.stars")} hint={t("loyalty.survey.starsHint")} value={t("loyalty.survey.always")} />
        <SettingsSwitch label={t("loyalty.survey.nps")} hint={t("loyalty.survey.npsHint")} checked={value.askNps} onCheckedChange={(next) => set("askNps", next)} testID="encuesta-nps" />
        <SettingsSwitch label={t("loyalty.survey.comment")} hint={t("loyalty.survey.commentHint")} checked={value.askComment} onCheckedChange={(next) => set("askComment", next)} testID="encuesta-comentario" />
      </SettingsBlock>
      <Field label={t("loyalty.survey.message")} description={t("loyalty.survey.messageHint", FIELDS)} error={issue ? t(issue, FIELDS) : undefined}>
        <Textarea value={value.message} onChangeText={(next) => set("message", next)} maxLength={MAX_SURVEY_MESSAGE} minRows={4} testID="encuesta-mensaje" />
      </Field>
      {issue ? null : <MessageBubble label={t("loyalty.survey.preview")}>{surveyPreviewOf(value.message, sample)}</MessageBubble>}
    </>
  );
}

function Low({ value, set }: PartProps) {
  return (
    <>
      <Field label={t("loyalty.survey.lowRating")} description={value.askNps ? t("loyalty.survey.lowRatingHintNps") : undefined}>
        <Choice value={value.lowRating} values={SURVEY_LOW_RATINGS} label={(stars) => t("loyalty.survey.lowRating.option", { count: stars })} onChange={(next) => set("lowRating", next)} />
      </Field>
      <Field label={t("loyalty.survey.respond")} description={t("loyalty.survey.respondHint")}>
        <SegmentedControl aria-label={t("loyalty.survey.respond")} value={String(value.respondHours)} onValueChange={(next) => set("respondHours", Number(next) as SurveySettings["respondHours"])} options={SURVEY_RESPOND_HOURS.map((hours) => ({ value: String(hours), label: t("loyalty.survey.hours", { count: hours }) }))} />
      </Field>
      <Field label={t("loyalty.survey.notify")} description={t("loyalty.survey.notifyHint")}>
        <ToggleGroup type="multiple" aria-label={t("loyalty.survey.notify")} value={value.notify} onValueChange={(next) => set("notify", SURVEY_NOTIFY.filter((role) => next.includes(role)))} options={SURVEY_NOTIFY.map((role) => ({ value: role, label: t(`loyalty.survey.notify.${role}`) }))} />
      </Field>
    </>
  );
}

function Google({ value, set }: PartProps) {
  const issue = surveyIssuesOf(value).googleUrl;
  return (
    <View className="gap-5">
      <SettingsBlock title={t("loyalty.survey.group.google")}>
        <SettingsSwitch label={t("loyalty.survey.google")} hint={t("loyalty.survey.googleHint")} checked={value.googleInvite} onCheckedChange={(next) => set("googleInvite", next)} testID="encuesta-google" />
      </SettingsBlock>
      {value.googleInvite ? (
        <Field label={t("loyalty.survey.googleUrl")} description={t("loyalty.survey.googleUrlHint")} error={issue ? t(issue) : undefined}>
          <Input value={value.googleUrl} onChangeText={(next) => set("googleUrl", next.trim())} inputMode="url" autoCapitalize="none" autoCorrect={false} placeholder="https://g.page/r/…" testID="encuesta-google-enlace" />
        </Field>
      ) : null}
      {googleLinkMissing(value) ? <Alert tone="warning" title={t("loyalty.survey.warn.googleMissing")} /> : null}
    </View>
  );
}

const PARTS: Readonly<Record<SurveyPart, React.ComponentType<PartProps>>> = { when: When, questions: Questions, low: Low, google: Google };
