import * as React from "react";

import { SENTIMENT_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { SENTIMENTS, type Sentiment } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { barbersOf, servicesOf } from "@/features/loyalty/summary/opinionView";
import { dayDate, dayKeyOf, NO_SUMMARY_FILTERS, type SummaryFilters } from "@/features/loyalty/summary/summaryFilters";
import { useNow } from "~/agenda/useNow";
import { t } from "~/i18n";
import { DateRangePicker } from "~/vaho/date";
import { EmptyState } from "~/vaho/feedback";
import { FilterChip, FilterSheet, type ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { MultiSelect, Select } from "~/vaho/selection";

import { AnswerFilterFields, answerChips, NO_ANSWER_FILTERS, type AnswerFilterState } from "./answerFilters";

const ANY = "all";
const PRESET_DAYS = [30, 90] as const;

export interface LoyaltyFilterState {
  filters: SummaryFilters;
  onFilters: (filters: SummaryFilters) => void;
}

/** El primer día de los últimos `days`, contando hoy. */
const daysAgo = (now: Date, days: number): string => dayKeyOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)));

interface LoyaltyFiltersProps extends LoyaltyFilterState {
  /** Lo que contestaron en la sucursal, sin filtrar: de ahí salen los barberos y los servicios. */
  items: readonly SatisfactionResponse[];
  resultCount: number;
  noun: string;
  nounPlural: string;
  /** Lo que solo filtra Satisfacción. Sin él (Métricas), ni se ofrece ni se enseña. */
  answers?: AnswerFilterState;
}

/**
 * Los filtros de Satisfacción y de Métricas: periodo, barbero, servicio y sentimiento valen en las dos; los de la
 * respuesta, solo en la primera (como en la web). El periodo va a la vista, el resto en una hoja y, al lado, lo que está puesto, que se quita de un toque. Va dentro de una fila que se desliza.
 */
export function LoyaltyFilters({ filters, onFilters, items, resultCount, noun, nounPlural, answers }: LoyaltyFiltersProps) {
  const now = useNow();
  const update = (patch: Partial<SummaryFilters>) => onFilters({ ...filters, ...patch });
  const barbers = barbersOf(items);
  const services = servicesOf(items);
  const barber = barbers.find(({ id }) => id === filters.barberId);
  const active: ActiveFilter[] = [
    ...(filters.barberId ? [{ id: "barber", label: barber?.name ?? t("book.sat.filter.barber"), onRemove: () => update({ barberId: null }) }] : []),
    ...filters.services.map((name) => ({ id: `service-${name}`, label: name, onRemove: () => update({ services: filters.services.filter((item) => item !== name) }) })),
    ...(filters.sentiment ? [{ id: "sentiment", label: t(SENTIMENT_KEYS[filters.sentiment]), onRemove: () => update({ sentiment: null }) }] : []),
    ...(answers ? answerChips(answers) : []),
  ];
  const clear = () => {
    onFilters({ ...NO_SUMMARY_FILTERS, from: filters.from, to: filters.to });
    answers?.onChange(NO_ANSWER_FILTERS);
  };
  const isDefault = !filters.from && !filters.to;
  const preset = isDefault ? ANY : (PRESET_DAYS.find((days) => !filters.to && filters.from === daysAgo(now, days)) ?? null);

  return (
    <>
      <DateRangePicker
        label="Periodo"
        presets={[{ id: ANY, label: t("loyalty.filters.range") }, ...PRESET_DAYS.map((days) => ({ id: String(days), label: `Últimos ${days} días` }))]}
        preset={preset === null ? null : String(preset)}
        onPresetChange={(id) => update({ from: id === ANY ? null : daysAgo(now, Number(id)), to: null })}
        value={isDefault ? null : { from: filters.from ? dayDate(filters.from) : undefined, to: filters.to ? dayDate(filters.to) : undefined }}
        onValueChange={(range) => update({ from: range?.from ? dayKeyOf(range.from) : null, to: range?.to ? dayKeyOf(range.to) : null })}
        maxDate={now}
      />
      <FilterSheet label={t("calendar.filters.button")} count={active.length} resultCount={resultCount} noun={noun} nounPlural={nounPlural} onClear={clear}>
        {barbers.length > 1 ? (
          <Field label={t("book.sat.filter.barber")}>
            <Select inSheet value={filters.barberId ?? ANY} onValueChange={(id) => update({ barberId: id === ANY ? null : id })} options={[{ value: ANY, label: t("metrics.allBarbers") }, ...barbers.map(({ id, name }) => ({ value: id, label: name }))]} />
          </Field>
        ) : null}
        {services.length > 1 ? (
          <Field label={t("book.sat.filter.services")}>
            <MultiSelect inSheet value={[...filters.services]} onValueChange={(next) => update({ services: next })} options={services.map((name) => ({ value: name, label: name }))} placeholder={t("book.v2.visits.allServices")} />
          </Field>
        ) : null}
        <Field label={t("book.sat.filter.sentiment")}>
          <Select inSheet value={filters.sentiment ?? ANY} onValueChange={(id) => update({ sentiment: id === ANY ? null : (id as Sentiment) })} options={[{ value: ANY, label: t("book.sat.filter.anySentiment") }, ...SENTIMENTS.map((id) => ({ value: id, label: t(SENTIMENT_KEYS[id]) }))]} />
        </Field>
        {answers ? <AnswerFilterFields {...answers} /> : null}
      </FilterSheet>
      {active.map((filter) => (
        <FilterChip key={filter.id} filter={filter} />
      ))}
    </>
  );
}

/** Los filtros no dejaron a nadie: se dice y se deshace desde ahí. */
export function NothingFiltered({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      icon="filter"
      title="Nadie calificó con estos filtros"
      description="Quita alguno o elige otro periodo."
      action={
        <Button variant="outline" onPress={onClear}>
          {t("calendar.filters.clear")}
        </Button>
      }
    />
  );
}
