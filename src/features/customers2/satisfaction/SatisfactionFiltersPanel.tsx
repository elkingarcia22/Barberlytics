import { useAppT } from "@/app/i18n";
import { MultiSelect } from "@/components/forms";
import { Text } from "@/components/typography";
import { ANY, PanelSelect } from "../BookFiltersPanel";
import { CONDITIONS, CONDITION_KEYS, STAGES, STAGE_KEYS } from "../bookModel";
import type { BookConditionKind, BookStage } from "../types";
import { PanelSwitch } from "../FollowUpQueueFilters";
import { CHANNEL_KEYS, SENTIMENT_KEYS, THEME_KEYS } from "./satisfactionLabels";
import { NO_SATISFACTION_FILTERS, SATISFACTION_CHANNELS, SENTIMENTS, panelFilterCount, type SatisfactionFilters, type Sentiment } from "./satisfactionModel";
import { SATISFACTION_THEMES, type SatisfactionResponse, type SatisfactionTheme } from "./satisfactionTypes";
import { FilterPanel } from "@/components/filters";

export interface SatisfactionFiltersPanelProps {
  filters: SatisfactionFilters;
  onChange: (changes: Partial<SatisfactionFilters>) => void;
  barbers: readonly { value: string; label: string }[];
  services: readonly string[];
}

/**
 * Los filtros de la tabla, en el panel flotante de siempre: barbero, servicios, lo que menciona, cómo suena el
 * comentario, por dónde contestó y si dejó la reseña en Google. El periodo va a la vista, al lado.
 */
export function SatisfactionFiltersPanel({ filters, onChange, barbers, services }: SatisfactionFiltersPanelProps) {
  const t = useAppT();
  const active = panelFilterCount(filters);
  const clear = () => onChange({ barber: null, services: [], theme: null, sentiment: null, channel: null, google: NO_SATISFACTION_FILTERS.google, stage: null, condition: null });

  return (
    <FilterPanel count={active} onClear={clear} label={t("calendar.filters.button")} ariaLabel={t("book.sat.filter.panel")} clearLabel={t("calendar.filters.clear")} testId="satisfaction-filters">
        {barbers.length > 1 && (
          <PanelSelect id="sat-barber" label={t("book.sat.filter.barber")} value={filters.barber} anyLabel={t("book.v2.explorer.allBarbers")} onChange={(value) => onChange({ barber: value === ANY ? null : value })} options={barbers} />
        )}
        {services.length > 1 && (
          <div className="space-y-1.5">
            <Text as="span" variant="label" className="block">
              {t("book.sat.filter.services")}
            </Text>
            <MultiSelect
              className="min-h-9 w-full px-3 py-1.5"
              ariaLabel={t("book.sat.filter.services")}
              placeholder={t("book.v2.visits.allServices")}
              options={services.map((name) => ({ value: name, label: name }))}
              value={[...filters.services]}
              onValueChange={(next) => onChange({ services: next })}
              data-testid="satisfaction-filter-services"
            />
          </div>
        )}
        <PanelSelect
          id="sat-theme"
          label={t("book.sat.filter.theme")}
          value={filters.theme}
          anyLabel={t("book.sat.filter.anyTheme")}
          onChange={(value) => onChange({ theme: value === ANY ? null : (value as SatisfactionTheme) })}
          options={SATISFACTION_THEMES.map((id) => ({ value: id, label: t(THEME_KEYS[id]) }))}
        />
        <PanelSelect
          id="sat-sentiment"
          label={t("book.sat.filter.sentiment")}
          value={filters.sentiment}
          anyLabel={t("book.sat.filter.anySentiment")}
          onChange={(value) => onChange({ sentiment: value === ANY ? null : (value as Sentiment) })}
          options={SENTIMENTS.map((id) => ({ value: id, label: t(SENTIMENT_KEYS[id]) }))}
        />
        <PanelSelect
          id="sat-channel"
          label={t("book.sat.filter.channel")}
          value={filters.channel}
          anyLabel={t("book.sat.filter.anyChannel")}
          onChange={(value) => onChange({ channel: value === ANY ? null : (value as SatisfactionResponse["channel"]) })}
          options={SATISFACTION_CHANNELS.map((id) => ({ value: id, label: t(CHANNEL_KEYS[id]) }))}
        />
        {/* El cliente según Clientes: quién es hoy y cómo va su ritmo. */}
        <PanelSelect id="sat-stage" label={t("book.sat.filter.stage")} value={filters.stage} anyLabel={t("book.sat.filter.anyStage")} onChange={(value) => onChange({ stage: value === ANY ? null : (value as BookStage) })} options={STAGES.map((id) => ({ value: id, label: t(STAGE_KEYS[id]) }))} />
        <PanelSelect
          id="sat-condition"
          label={t("book.sat.filter.condition")}
          value={filters.condition}
          anyLabel={t("book.sat.filter.anyCondition")}
          onChange={(value) => onChange({ condition: value === ANY ? null : (value as BookConditionKind) })}
          options={CONDITIONS.map((id) => ({ value: id, label: t(CONDITION_KEYS[id]) }))}
        />
        <PanelSwitch id="sat-google" label={t("book.sat.filter.google")} hint={t("book.sat.filter.googleHint")} checked={filters.google} onChange={(checked) => onChange({ google: checked })} />
    </FilterPanel>
  );
}
