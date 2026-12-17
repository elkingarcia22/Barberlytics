import * as React from "react";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Switch } from "@/components/ui/switch";
import { CUSTOMER_SOURCES } from "@/features/customers/loyalty";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import { PROMO_ANSWERS, PROMO_ANSWER_KEYS } from "./touchesLabels";
import { EXPERIENCES, EXPERIENCE_KEYS, MOMENT_FILTERS, PANEL_KEYS, REASON_KEYS, RESTRICTIONS, RESTRICTION_KEYS, UNKNOWN_SOURCE, type BookFilters, type Experience, type MomentFilter } from "./bookModel";

/** El valor del filtro que no filtra (Radix no admite la cadena vacía). */
export const ANY = "any";

export interface BookFiltersPanelProps {
  filters: BookFilters;
  onFilter: <K extends keyof BookFilters>(key: K, value: BookFilters[K]) => void;
  onClear: () => void;
  branchIds: readonly string[];
  wonBackCount: number;
  /** Cuántos responden a las promociones y cuántos no, en la lista sin este filtro. */
  promoCounts: Readonly<Record<"responds" | "ignores", number>>;
  /** Cuántos hay de cada experiencia (Satisfacción), en la lista sin este filtro. */
  experienceCounts: Readonly<Record<Experience, number>>;
  /** Cuántos tienen cada momento abierto (Fidelización); `null` si quien mira no ve los momentos. */
  momentCounts: Readonly<Record<MomentFilter, number>> | null;
  formatCount: (value: number) => string;
}

/**
 * Los filtros de la lista de Clientes 2 que no tienen columna, en un panel flotante como el de la agenda: un botón
 * «Filtros» con cuántos hay puestos y, al abrirlo, un campo por criterio. El motivo y la etiqueta llegan de la franja
 * de hoy o de un grupo y aquí solo se quitan.
 */
export function BookFiltersPanel({ filters, onFilter, onClear, branchIds, wonBackCount, promoCounts, experienceCounts, momentCounts, formatCount }: BookFiltersPanelProps) {
  const t = useAppT();
  const wonBackId = React.useId();
  const active = PANEL_KEYS.filter((key) => filters[key] !== null).length;
  const pick = <K extends keyof BookFilters>(key: K) => (value: string) => onFilter(key, (value === ANY ? null : value) as BookFilters[K]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label={t("book.filter.panel")} data-testid="book-filters-button">
          <ListFilter className="text-text-muted" />
          {t("calendar.filters.button")}
          {active > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground" data-testid="book-filters-count">
              {active}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[min(36rem,var(--radix-popover-content-available-height))] w-80 space-y-4 overflow-y-auto p-3" data-testid="book-filters">
        {branchIds.length > 1 && <PanelSelect id="branch" label={t("book.column.branch")} value={filters.branch} anyLabel={t("book.filter.anyBranch")} onChange={pick("branch")} options={branchIds.map((id) => ({ value: id, label: branchName(id) }))} />}
        <PanelSelect
          id="source"
          label={t("customers.form.source")}
          value={filters.source}
          anyLabel={t("customers.origin.any")}
          onChange={pick("source")}
          options={[...CUSTOMER_SOURCES.map((source) => ({ value: source, label: t(SOURCE_KEYS[source]) })), { value: UNKNOWN_SOURCE, label: t("customers.origin.none") }]}
        />
        <PanelSelect id="restriction" label={t("book.filter.restriction")} value={filters.restriction} anyLabel={t("book.filter.anyRestriction")} onChange={pick("restriction")} options={RESTRICTIONS.map((item) => ({ value: item, label: t(RESTRICTION_KEYS[item]) }))} />

        <PanelSelect id="promo" label={t("book.filter.promo")} value={filters.promo} anyLabel={t("book.filter.anyPromo")} onChange={pick("promo")} options={PROMO_ANSWERS.map((answer) => ({ value: answer, label: t(PROMO_ANSWER_KEYS[answer]), meta: formatCount(promoCounts[answer]) }))} />
        {/* Lo que dicen Satisfacción y Momentos (Fidelización) de cada cliente. */}
        <PanelSelect id="experience" label={t("book.filter.experience")} value={filters.experience} anyLabel={t("book.filter.anyExperience")} onChange={pick("experience")} options={EXPERIENCES.map((id) => ({ value: id, label: t(EXPERIENCE_KEYS[id]), meta: formatCount(experienceCounts[id]) }))} />
        {momentCounts && (
          <PanelSelect
            id="moment"
            label={t("book.filter.moment")}
            value={filters.moment}
            anyLabel={t("book.filter.anyMoment")}
            onChange={pick("moment")}
            options={MOMENT_FILTERS.map((id) => ({ value: id, label: t(id === "some" ? "book.filter.momentAny" : REASON_KEYS[id]), meta: formatCount(momentCounts[id]) }))}
          />
        )}

        <div className="flex items-start justify-between gap-3">
          <label htmlFor={wonBackId} className="min-w-0 space-y-0.5">
            <Text as="span" variant="label" className="block">
              {t("book.filter.wonBack")}
              <span className="ml-1.5 tabular-nums text-text-muted">{formatCount(wonBackCount)}</span>
            </Text>
            <Text as="span" variant="caption" className="block">
              {t("book.wonBackHint")}
            </Text>
          </label>
          <Switch id={wonBackId} checked={filters.wonBack !== null} onCheckedChange={(checked) => onFilter("wonBack", checked ? "yes" : null)} data-testid="book-filter-won-back" />
        </div>

        {/* Lo que llega de la franja de hoy o de un grupo guardado no tiene campo propio: se ve y se quita aquí. */}
        {filters.reason !== null && <AppliedFilter label={t("book.filter.reason")} value={t(REASON_KEYS[filters.reason])} onRemove={() => onFilter("reason", null)} />}
        {filters.tag !== null && <AppliedFilter label={t("book.column.tags")} value={filters.tag} onRemove={() => onFilter("tag", null)} />}

        {active > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear} data-testid="book-filters-clear">
            {t("calendar.filters.clear")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

interface PanelOption {
  value: string;
  label: string;
  /** Cuántos hay con este valor, al lado del nombre. */
  meta?: string;
}

/**
 * Un criterio del panel, con el mismo marcado que los filtros de la agenda (`CalendarFilters`): la etiqueta en
 * `Text` de etiqueta y el campo con las medidas de su `MultiSelect`, aquí en su gemelo de una opción, `SingleSelect`.
 * «Cualquiera» es la primera opción y quita el filtro.
 */
export function PanelSelect({ id, label, value, anyLabel, options, onChange }: { id: string; label: string; value: string | null; anyLabel: string; options: readonly PanelOption[]; onChange: (value: string) => void }) {
  const t = useAppT();
  const fieldId = `book-filter-${id}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block">
        <Text as="span" variant="label">
          {label}
        </Text>
      </label>
      <SingleSelect
        id={fieldId}
        data-testid={fieldId}
        value={value ?? ANY}
        onValueChange={onChange}
        options={[{ value: ANY, label: anyLabel }, ...options.map((option) => ({ value: option.value, label: option.label, meta: option.meta }))]}
        searchPlaceholder={t("calendar.filters.search")}
        className="min-h-9 px-3 py-1.5"
      />
    </div>
  );
}

/** Un filtro que llegó de fuera del panel (la franja, un grupo): dice cuál es y se quita con la cruz. */
function AppliedFilter({ label, value, onRemove }: { label: string; value: string; onRemove: () => void }) {
  const t = useAppT();
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border px-2.5 py-1.5">
      <Text as="span" variant="caption">
        {label}: <span className="font-medium text-text-primary">{value}</span>
      </Text>
      <Button variant="ghost" size="icon-xs" aria-label={t("book.filter.remove", { name: value })} onClick={onRemove}>
        <X />
      </Button>
    </div>
  );
}
