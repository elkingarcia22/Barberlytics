import { useAppT } from "@/app/i18n";
import { AppliedFilter, FILTER_ANY, FilterPanel, FilterPanelSelect, FilterPanelSwitch, type ConditionField, type FilterPanelOption } from "@/components/filters";
import { CUSTOMER_SOURCES } from "@/features/customers/loyalty";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import { BookConditionsEntry } from "./BookConditionsDrawer";
import { PROMO_ANSWERS, PROMO_ANSWER_KEYS } from "./touchesLabels";
import { EXPERIENCES, EXPERIENCE_KEYS, MOMENT_FILTERS, PANEL_KEYS, REASON_KEYS, RESTRICTIONS, RESTRICTION_KEYS, UNKNOWN_SOURCE, type BookFilters, type Experience, type MomentFilter } from "./bookModel";

/** El valor del filtro que no filtra; el del sistema. */
export const ANY = FILTER_ANY;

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
  /** Los datos por los que se puede poner una condición. */
  conditionFields: readonly ConditionField[];
  /** Abre el cajón donde se arman: lo monta la página, porque este panel se cierra al abrirlo. */
  onOpenConditions: () => void;
}

/**
 * Los filtros de la lista de Clientes 2 que no tienen columna, en un panel flotante como el de la agenda: un botón
 * «Filtros» con cuántos hay puestos y, al abrirlo, un campo por criterio. El motivo y la etiqueta llegan de la franja
 * de hoy o de un grupo y aquí solo se quitan.
 */
export function BookFiltersPanel({ filters, onFilter, onClear, branchIds, wonBackCount, promoCounts, experienceCounts, momentCounts, formatCount, conditionFields, onOpenConditions }: BookFiltersPanelProps) {
  const t = useAppT();
  const active = PANEL_KEYS.filter((key) => filters[key] !== null).length;
  const pick = <K extends keyof BookFilters>(key: K) => (value: string) => onFilter(key, (value === ANY ? null : value) as BookFilters[K]);

  return (
    <FilterPanel count={active} onClear={onClear} label={t("calendar.filters.button")} ariaLabel={t("book.filter.panel")} clearLabel={t("calendar.filters.clear")} testId="book-filters">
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

        <FilterPanelSwitch label={t("book.filter.wonBack")} count={formatCount(wonBackCount)} hint={t("book.wonBackHint")} checked={filters.wonBack !== null} onCheckedChange={(checked) => onFilter("wonBack", checked ? "yes" : null)} testId="book-filter-won-back" />

        {/* Lo que llega de la franja de hoy o de un grupo guardado no tiene campo propio: se ve y se quita aquí. */}
        {filters.reason !== null && <AppliedFilter label={t("book.filter.reason")} value={t(REASON_KEYS[filters.reason])} removeLabel={t("book.filter.remove", { name: t(REASON_KEYS[filters.reason]) })} onRemove={() => onFilter("reason", null)} />}
        {filters.tag !== null && <AppliedFilter label={t("book.column.tags")} value={filters.tag} removeLabel={t("book.filter.remove", { name: filters.tag })} onRemove={() => onFilter("tag", null)} />}

        <BookConditionsEntry value={filters.conditions} fields={conditionFields} onOpen={onOpenConditions} onRemove={() => onFilter("conditions", null)} />

    </FilterPanel>
  );
}

/**
 * Un criterio del panel con el identificador de la lista (`book-filter-{id}`). Recibe `ANY` al elegir «Cualquiera»,
 * como esperan los `pick` de cada panel; por dentro es el `FilterPanelSelect` del sistema.
 */
export function PanelSelect({ id, label, value, anyLabel, options, onChange }: { id: string; label: string; value: string | null; anyLabel: string; options: readonly FilterPanelOption[]; onChange: (value: string) => void }) {
  const t = useAppT();
  return <FilterPanelSelect id={`book-filter-${id}`} label={label} value={value} anyLabel={anyLabel} options={options} onChange={(next) => onChange(next ?? ANY)} searchPlaceholder={t("calendar.filters.search")} />;
}
