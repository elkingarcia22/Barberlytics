import * as React from "react";
import { ListFilter, X } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CUSTOMER_SOURCES } from "@/features/customers/loyalty";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import { CONDITIONS, CONDITION_KEYS, REASON_KEYS, RESTRICTIONS, RESTRICTION_KEYS, STAGES, STAGE_KEYS, UNKNOWN_SOURCE, type BookFilters } from "./bookModel";
import type { BookBarber, BookConditionKind, BookStage } from "./types";

/** El valor del filtro que no filtra (Radix no admite la cadena vacía). */
const ANY = "any";

export interface BookFiltersPanelProps {
  filters: BookFilters;
  onFilter: <K extends keyof BookFilters>(key: K, value: BookFilters[K]) => void;
  onClear: () => void;
  stageCounts: Readonly<Record<BookStage, number>>;
  conditionCounts: Readonly<Record<BookConditionKind, number>>;
  /** Los barberos con clientes; vacío para quien solo ve los suyos. */
  barbers: readonly BookBarber[];
  branchIds: readonly string[];
  wonBackCount: number;
  formatCount: (value: number) => string;
}

/**
 * Todos los filtros de la lista de Clientes 2 en un panel flotante, como los de la agenda: un botón «Filtros» con
 * cuántos hay puestos y, al abrirlo, un campo por criterio. Las columnas filtran también desde su encabezado; los dos
 * caminos escriben la misma URL. El motivo y la etiqueta llegan de la franja de hoy o de un grupo y aquí solo se quitan.
 */
export function BookFiltersPanel({ filters, onFilter, onClear, stageCounts, conditionCounts, barbers, branchIds, wonBackCount, formatCount }: BookFiltersPanelProps) {
  const t = useAppT();
  const wonBackId = React.useId();
  const active = Object.values(filters).filter((value) => value !== null).length;
  const pick = <K extends keyof BookFilters>(key: K) => (value: string) => onFilter(key, (value === ANY ? null : value) as BookFilters[K]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" aria-label={t("book.filter.panel")} data-testid="book-filters-button">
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
        <PanelSelect id="stage" label={t("book.column.stage")} value={filters.stage} anyLabel={t("book.filter.anyStage")} onChange={pick("stage")} options={STAGES.filter((stage) => stage !== "none" || stageCounts.none > 0).map((stage) => ({ value: stage, label: t(STAGE_KEYS[stage]), meta: formatCount(stageCounts[stage]) }))} />
        <PanelSelect id="condition" label={t("book.column.condition")} value={filters.condition} anyLabel={t("book.filter.anyCondition")} onChange={pick("condition")} options={CONDITIONS.map((kind) => ({ value: kind, label: t(CONDITION_KEYS[kind]), meta: formatCount(conditionCounts[kind]) }))} />
        <PanelSelect
          id="relationship"
          label={t("book.column.relationship")}
          value={filters.relationship}
          anyLabel={t("book.filter.anyRelationship")}
          onChange={pick("relationship")}
          options={[
            { value: "shop", label: t("book.relationship.shop") },
            { value: "barber", label: t("book.filter.barberOwned") },
          ]}
        />
        {barbers.length > 0 && <PanelSelect id="barber" label={t("customers.column.barber")} value={filters.barber} anyLabel={t("book.filter.anyBarber")} onChange={pick("barber")} options={barbers.map((barber) => ({ value: barber.id, label: barber.name }))} />}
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

/** Un criterio del panel: su nombre arriba y un desplegable de un solo valor con «Cualquiera» para quitarlo. */
function PanelSelect({ id, label, value, anyLabel, options, onChange }: { id: string; label: string; value: string | null; anyLabel: string; options: readonly PanelOption[]; onChange: (value: string) => void }) {
  const fieldId = `book-filter-${id}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block">
        <Text as="span" variant="label">
          {label}
        </Text>
      </label>
      <Select value={value ?? ANY} onValueChange={onChange}>
        <SelectTrigger id={fieldId} size="sm" className="w-full" data-testid={fieldId}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>{anyLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
              {option.meta !== undefined && <span className="ml-1.5 tabular-nums text-text-muted">{option.meta}</span>}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
