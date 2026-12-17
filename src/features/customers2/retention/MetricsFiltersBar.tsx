import { ListFilter } from "@/icons/glyphs/ListFilter";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SOURCE_KEYS } from "@/features/customers/customersUtils";
import type { CustomerSource } from "@/features/customers/loyalty";
import { ANY, PanelSelect } from "../BookFiltersPanel";
import { STAGE_KEYS, UNKNOWN_SOURCE } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import { STAGES, VALUE_TIERS, foldedCountOf, type MetricsFilterKey, type MetricsFilters } from "./metricsFilters";
import type { MetricsSectionId } from "./metricsSections";

const VALUE_KEYS: Readonly<Record<(typeof VALUE_TIERS)[number], AppMessageKey>> = {
  high: "book.met.filters.value.high",
  mid: "book.met.filters.value.mid",
  low: "book.met.filters.value.low",
};

/** Cambia uno o varios filtros de una vez (`null` lo quita): varios cambios seguidos de la URL se pisarían. */
export type OnMetricsFilter = (changes: Partial<Record<MetricsFilterKey, string | null>>) => void;

interface MetricsFiltersProps {
  report: RetentionReport;
  filters: MetricsFilters;
  section: MetricsSectionId;
  onFilter: OnMetricsFilter;
}

/** El nombre que se muestra de cada filtro y de cada valor; en «Los nuevos» barbero y servicio son de la primera visita. */
function useFilterLabels(report: RetentionReport, section: MetricsSectionId) {
  const t = useAppT();
  const firstVisit = section === "nuevos";
  const barberName = (id: string) => report.options.barbers.find((barber) => barber.id === id)?.name ?? report.barbers.find((barber) => barber.id === id)?.name ?? t("book.ret.cohorts.formerBarber");
  const sourceName = (id: string) => (id === UNKNOWN_SOURCE ? t("customers.origin.none") : SOURCE_KEYS[id as CustomerSource] ? t(SOURCE_KEYS[id as CustomerSource]) : id);
  const names: Readonly<Record<MetricsFilterKey, string>> = {
    barber: t(firstVisit ? "book.met.filters.barberFirst" : "book.met.filters.barber"),
    source: t("book.ret.cohorts.view.source"),
    stage: t("book.met.filters.stage"),
    service: t(firstVisit ? "book.met.filters.serviceFirst" : "book.met.filters.service"),
    value: t("book.met.filters.value"),
  };
  const valueOf = (key: MetricsFilterKey, value: string): string => {
    switch (key) {
      case "barber":
        return barberName(value);
      case "source":
        return sourceName(value);
      case "stage":
        return t(STAGE_KEYS[value as (typeof STAGES)[number]]);
      case "value":
        return t(VALUE_KEYS[value as (typeof VALUE_TIERS)[number]]);
      case "service":
        return value;
    }
  };
  return { names, valueOf, sourceName };
}

/**
 * Los filtros de Métricas que van en la barra (docs/CLIENTES_REDISENO.md §4.3): el barbero a la vista, porque es lo que
 * más se mira, y el resto —cómo llegó, etapa, servicio y lo que deja al año— dentro de «Filtros», con su número.
 */
export function MetricsFiltersControls({ report, filters, section, onFilter }: MetricsFiltersProps) {
  const t = useAppT();
  const { names, sourceName } = useFilterLabels(report, section);
  const folded = foldedCountOf(filters);
  const pick = (key: MetricsFilterKey) => (value: string) => onFilter({ [key]: value === ANY ? null : value });
  const { barbers, sources, services } = report.options;
  // Un barbero elegido que ya no sale en la lista (otra sede) se sigue viendo, para poder quitarlo.
  const barberOptions = filters.barber && !barbers.some((barber) => barber.id === filters.barber) ? [...barbers, { id: filters.barber, name: formerBarberName(report, filters.barber, t("book.ret.cohorts.formerBarber")) }] : barbers;
  return (
    <>
      <div className="w-full sm:w-48 xl:shrink-0">
        <SingleSelect
          data-testid="metrics-barber"
          aria-label={names.barber}
          value={filters.barber ?? ANY}
          onValueChange={pick("barber")}
          options={[{ value: ANY, label: t("book.ret.cohorts.anyBarber") }, ...barberOptions.map((barber) => ({ value: barber.id, label: barber.name }))]}
          searchPlaceholder={t("calendar.filters.search")}
          className="min-h-9 px-3 py-1.5"
        />
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" data-testid="metrics-filters-button" className="xl:shrink-0">
            <ListFilter className="text-text-muted" />
            {t("calendar.filters.button")}
            {folded > 0 && <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground">{folded}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 space-y-4 p-3" data-testid="metrics-filters" aria-label={t("book.met.filters.label")}>
          <PanelSelect id="metrics-source" label={names.source} value={filters.source} anyLabel={t("customers.origin.any")} onChange={pick("source")} options={sources.map((id) => ({ value: id, label: sourceName(id) }))} />
          <PanelSelect id="metrics-stage" label={names.stage} value={filters.stage} anyLabel={t("book.met.filters.anyStage")} onChange={pick("stage")} options={STAGES.map((id) => ({ value: id, label: t(STAGE_KEYS[id]) }))} />
          <PanelSelect id="metrics-service" label={names.service} value={filters.service} anyLabel={t("book.met.filters.anyService")} onChange={pick("service")} options={services.map((name) => ({ value: name, label: name }))} />
          <PanelSelect id="metrics-value" label={names.value} value={filters.value} anyLabel={t("book.met.filters.anyValue")} onChange={pick("value")} options={VALUE_TIERS.map((id) => ({ value: id, label: t(VALUE_KEYS[id]) }))} />
          {section === "nuevos" && <p className="text-xs text-text-muted">{t("book.met.filters.firstHint")}</p>}
        </PopoverContent>
      </Popover>
    </>
  );
}

function formerBarberName(report: RetentionReport, id: string, former: string): string {
  return report.barbers.find((barber) => barber.id === id)?.name ?? former;
}

/** Los filtros puestos, como chips con su cruz, y «Quitar filtros» si hay más de uno. */
export function MetricsAppliedFilters({ report, filters, section, onFilter }: MetricsFiltersProps) {
  const t = useAppT();
  const { names, valueOf } = useFilterLabels(report, section);
  const applied = (Object.keys(filters) as MetricsFilterKey[]).filter((key) => filters[key] !== null);
  if (applied.length === 0) return null;
  return (
    <div className="-mt-4 flex flex-wrap items-center gap-2" data-testid="metrics-applied">
      {applied.map((key) => {
        const value = valueOf(key, filters[key] as string);
        return (
          <span key={key} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted py-0.5 pl-2.5 pr-1 text-xs text-text-secondary">
            {names[key]}: <span className="font-medium text-text-primary">{value}</span>
            <Button variant="ghost" size="icon-xs" aria-label={t("book.filter.remove", { name: value })} onClick={() => onFilter({ [key]: null })}>
              <X />
            </Button>
          </span>
        );
      })}
      {applied.length > 1 && (
        <Button variant="ghost" size="sm" onClick={() => onFilter(Object.fromEntries(applied.map((key) => [key, null])))}>
          {t("book.met.filters.clear")}
        </Button>
      )}
    </div>
  );
}
