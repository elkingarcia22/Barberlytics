import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DateRangePicker } from "@/components/date";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SENTIMENTS, type Sentiment } from "@/features/customers2/satisfaction/satisfactionModel";
import { SENTIMENT_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { NO_SUMMARY_FILTERS, dayDate, dayKeyOf, hasSummaryFilters, type SummaryFilters } from "./summaryFilters";
import { FilterBar } from "@/components/filters";

const ALL = "__all";

export interface SummaryFilterBarProps {
  filters: SummaryFilters;
  onChange: (filters: SummaryFilters) => void;
  barbers: readonly { id: string; name: string }[];
  services: readonly string[];
  /** De cuántas respuestas y visitas salen las cifras con los filtros puestos. */
  scoped: { answers: number; visits: number } | null;
}

/**
 * La barra de filtros del Resumen, la misma de Métricas en la ficha: «Filtros» a la izquierda y, a la derecha, el
 * periodo, el barbero, los servicios y cómo suena el comentario. Con algo puesto, una línea dice de cuánto salen las cifras y deja quitarlo todo.
 */
export function SummaryFilterBar({ filters, onChange, barbers, services, scoped }: SummaryFilterBarProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const update = (patch: Partial<SummaryFilters>) => onChange({ ...filters, ...patch });
  // El rango a medio elegir (solo el inicio) vive aparte: las cifras cambian cuando el rango está completo.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const shownRange = draft ?? { from: filters.from ? dayDate(filters.from) : undefined, to: filters.to ? dayDate(filters.to) : undefined };
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraft(range);
    setDraft(null);
    update({ from: range?.from ? dayKeyOf(range.from) : null, to: range?.to ? dayKeyOf(range.to) : null });
  };
  const clear = () => {
    setDraft(null);
    onChange(NO_SUMMARY_FILTERS);
  };
  return (
    <FilterBar
      aria-label={t("loyalty.filters.label")}
      data-testid="loyalty-filters"
      title={t("calendar.filters.button")}
      filters={
        <>
          <DateRangePicker className="w-full sm:w-52" placeholder={t("loyalty.filters.range")} value={shownRange} onChange={pickRange} />
          {barbers.length > 1 && (
            <SingleSelect
              className="h-10 w-full sm:w-52"
              options={[{ value: ALL, label: t("book.v2.explorer.allBarbers") }, ...barbers.map((barber) => ({ value: barber.id, label: barber.name }))]}
              value={filters.barberId ?? ALL}
              onValueChange={(value) => update({ barberId: value === ALL ? null : value })}
              searchPlaceholder={t("book.v2.explorer.searchBarber")}
              aria-label={t("book.v2.explorer.barber")}
              data-testid="loyalty-filter-barber"
            />
          )}
          {services.length > 1 && (
            <MultiSelect
              className="min-h-10 w-full py-1.5 sm:w-48"
              ariaLabel={t("book.v2.visits.services")}
              placeholder={t("book.v2.visits.allServices")}
              options={services.map((name) => ({ value: name, label: name }))}
              value={[...filters.services]}
              onValueChange={(next) => update({ services: next })}
              data-testid="loyalty-filter-services"
            />
          )}
          <SingleSelect
            className="h-10 w-full sm:w-52"
            options={[{ value: ALL, label: t("book.sat.filter.anySentiment") }, ...SENTIMENTS.map((id) => ({ value: id, label: t(SENTIMENT_KEYS[id]) }))]}
            value={filters.sentiment ?? ALL}
            onValueChange={(value) => update({ sentiment: value === ALL ? null : (value as Sentiment) })}
            aria-label={t("loyalty.filters.sentiment")}
            data-testid="loyalty-filter-sentiment"
          />
        </>
      }
      summary={
        hasSummaryFilters(filters) && scoped ? (
          <span data-testid="loyalty-scoped">
            {scoped.answers === 0 && scoped.visits === 0 ? t("loyalty.filters.scopedNone") : t("loyalty.filters.scoped", { answers: formatNumber(scoped.answers), visits: formatNumber(scoped.visits) })}
            {filters.sentiment !== null && ` ${t("loyalty.filters.sentimentNote")}`}
          </span>
        ) : undefined
      }
      onClearFilters={clear}
      clearLabel={t("calendar.filters.clear")}
      clearTestId="loyalty-filters-clear"
    />
  );
}
