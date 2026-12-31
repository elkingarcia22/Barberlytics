import { CONDITION_KEYS, CONDITIONS, STAGE_KEYS, STAGES } from "@/features/customers2/bookModel";
import { CHANNEL_KEYS, THEME_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { SATISFACTION_CHANNELS, type SatisfactionFilters } from "@/features/customers2/satisfaction/satisfactionModel";
import { SATISFACTION_THEMES } from "@/features/customers2/satisfaction/satisfactionTypes";
import { t } from "~/i18n";
import type { ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { Select, Switch } from "~/vaho/selection";

const ANY = "all";

/** Lo que solo filtra la lista de Satisfacción: qué dijo, por dónde contestó y quién es hoy ese cliente. Métricas no se calcula con esto. */
export type AnswerFilters = Pick<SatisfactionFilters, "theme" | "channel" | "stage" | "condition" | "google">;

export const NO_ANSWER_FILTERS: AnswerFilters = { theme: null, channel: null, stage: null, condition: null, google: false };

export interface AnswerFilterState {
  value: AnswerFilters;
  onChange: (value: AnswerFilters) => void;
}

/** Los criterios de elegir uno, en el orden de la web. */
const PICKS = [
  { key: "theme", label: t("book.sat.filter.theme"), any: t("book.sat.filter.anyTheme"), options: SATISFACTION_THEMES.map((id) => ({ value: id, label: t(THEME_KEYS[id]) })) },
  { key: "channel", label: t("book.sat.filter.channel"), any: t("book.sat.filter.anyChannel"), options: SATISFACTION_CHANNELS.map((id) => ({ value: id, label: t(CHANNEL_KEYS[id]) })) },
  { key: "stage", label: t("book.sat.filter.stage"), any: t("book.sat.filter.anyStage"), options: STAGES.map((id) => ({ value: id, label: t(STAGE_KEYS[id]) })) },
  { key: "condition", label: t("book.sat.filter.condition"), any: t("book.sat.filter.anyCondition"), options: CONDITIONS.map((id) => ({ value: id, label: t(CONDITION_KEYS[id]) })) },
] as const;

export const hasAnswerFilters = (value: AnswerFilters): boolean => value.google || PICKS.some(({ key }) => value[key] !== null);

/** Una ficha por cada cosa puesta. */
export function answerChips({ value, onChange }: AnswerFilterState): ActiveFilter[] {
  return [
    ...PICKS.flatMap(({ key, options }) => options.filter((option) => option.value === value[key]).map(({ label }) => ({ id: key, label, onRemove: () => onChange({ ...value, [key]: null }) }))),
    ...(value.google ? [{ id: "google", label: t("book.sat.filter.google"), onRemove: () => onChange({ ...value, google: false }) }] : []),
  ];
}

export function AnswerFilterFields({ value, onChange }: AnswerFilterState) {
  return (
    <>
      {PICKS.map(({ key, label, any, options }) => (
        <Field key={key} label={label}>
          <Select inSheet value={value[key] ?? ANY} onValueChange={(id) => onChange({ ...value, [key]: id === ANY ? null : id })} options={[{ value: ANY, label: any }, ...options]} />
        </Field>
      ))}
      <Switch checked={value.google} onCheckedChange={(google) => onChange({ ...value, google })} label={t("book.sat.filter.google")} description={t("book.sat.filter.googleHint")} />
    </>
  );
}
