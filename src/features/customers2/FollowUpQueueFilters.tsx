import * as React from "react";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import { DateRangePicker } from "@/components/date";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { branchName } from "@/features/customers/customersUtils";
import { ANY, PanelSelect } from "./BookFiltersPanel";
import { CONSENTS, QUEUE_PANEL_KEYS, RHYTHMS, RHYTHM_KEYS, VISIT_BUCKETS, VISIT_KEYS, panelFilterCount, type QueueFilters } from "./followUpQueueModel";

type SetFilter = <K extends keyof QueueFilters>(key: K, value: QueueFilters[K]) => void;

/** `AAAA-MM-DD` en hora local: lo que guarda la URL. */
const toDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const fromDay = (day: string | null): Date | undefined => {
  if (day === null) return undefined;
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
};

export interface QueueDateFilterProps {
  from: string | null;
  to: string | null;
  onChange: (from: string | null, to: string | null) => void;
  /** Lo que se lee sin fecha y el nombre del filtro (para quitarlo); por defecto, los de la última visita. */
  placeholder?: string;
  label?: string;
  testId?: string;
}

/**
 * La fecha de la tanda, a la vista en la cabecera de la tabla: el rango de la última visita. Un extremo solo
 * vale («desde el 1 de noviembre»); la cruz lo quita.
 */
export function QueueDateFilter({ from, to, onChange, placeholder, label, testId = "follow-up-date-filter" }: QueueDateFilterProps) {
  const t = useAppT();
  const value = from === null && to === null ? null : { from: fromDay(from), to: fromDay(to) };
  return (
    <div className="flex items-center gap-1" data-testid={testId}>
      <DateRangePicker
        size="sm"
        /* Al ancho de lo que dice («Última visita» o el rango): fijo, con una fila marcada la cabecera saltaba de línea. */
        className="w-full sm:w-auto sm:max-w-44"
        placeholder={placeholder ?? t("book.fu.filter.anyDate")}
        value={value}
        onChange={(range) => onChange(range?.from ? toDay(range.from) : null, range?.to ? toDay(range.to) : null)}
      />
      {value !== null && (
        <Button variant="ghost" size="icon-sm" aria-label={t("book.filter.remove", { name: label ?? t("book.fu.filter.lastVisit") })} onClick={() => onChange(null, null)}>
          <X />
        </Button>
      )}
    </div>
  );
}

export interface QueueFiltersPanelProps {
  filters: QueueFilters;
  onFilter: SetFilter;
  branchIds: readonly string[];
}

/**
 * Los filtros de la tanda que no tienen columna, en el panel flotante de siempre: sede, ritmo, visitas,
 * promociones, si hay hueco que ofrecerle y si ya se le escribió. Los de columna se ponen y se quitan en su
 * encabezado.
 */
export function QueueFiltersPanel({ filters, onFilter, branchIds }: QueueFiltersPanelProps) {
  const t = useAppT();
  const active = panelFilterCount(filters);
  const pick =
    <K extends "branch" | "rhythm" | "visits" | "consent">(key: K) =>
    (value: string) =>
      onFilter(key, (value === ANY ? null : value) as QueueFilters[K]);
  const clear = () => {
    for (const key of QUEUE_PANEL_KEYS) onFilter(key, null);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label={t("book.fu.filter.panel")} data-testid="follow-up-filters-button">
          <ListFilter className="text-text-muted" />
          {t("calendar.filters.button")}
          {active > 0 && <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground">{active}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[min(36rem,var(--radix-popover-content-available-height))] w-80 space-y-4 overflow-y-auto p-3" data-testid="follow-up-filters">
        {branchIds.length > 1 && <PanelSelect id="fu-branch" label={t("book.column.branch")} value={filters.branch} anyLabel={t("book.filter.anyBranch")} onChange={pick("branch")} options={branchIds.map((id) => ({ value: id, label: branchName(id) }))} />}
        <PanelSelect id="fu-rhythm" label={t("book.fu.filter.rhythm")} value={filters.rhythm} anyLabel={t("book.fu.filter.anyRhythm")} onChange={pick("rhythm")} options={RHYTHMS.map((id) => ({ value: id, label: t(RHYTHM_KEYS[id]) }))} />
        <PanelSelect id="fu-visits" label={t("book.fu.filter.visits")} value={filters.visits} anyLabel={t("book.fu.filter.anyVisits")} onChange={pick("visits")} options={VISIT_BUCKETS.map((id) => ({ value: id, label: t(VISIT_KEYS[id]) }))} />
        <PanelSelect
          id="fu-consent"
          label={t("book.fu.filter.consent")}
          value={filters.consent}
          anyLabel={t("book.fu.filter.anyConsent")}
          onChange={pick("consent")}
          options={CONSENTS.map((id) => ({ value: id, label: t(id === "yes" ? "book.fu.filter.consentYes" : "book.fu.why.noConsent") }))}
        />
        <PanelSwitch id="fu-crossed" label={t("book.fu.filter.crossed")} hint={t("book.fu.filter.crossedHint")} checked={filters.crossed !== null} onChange={(checked) => onFilter("crossed", checked ? "yes" : null)} />
        <PanelSwitch id="fu-complaint" label={t("book.fu.filter.complaint")} hint={t("book.fu.filter.complaintHint")} checked={filters.complaint !== null} onChange={(checked) => onFilter("complaint", checked ? "yes" : null)} />
        <PanelSwitch id="fu-offer" label={t("book.fu.filter.offer")} hint={t("book.fu.filter.offerHint")} checked={filters.offer !== null} onChange={(checked) => onFilter("offer", checked ? "yes" : null)} />
        <PanelSwitch id="fu-tried" label={t("book.fu.filter.tried")} hint={t("book.fu.filter.triedHint")} checked={filters.tried !== null} onChange={(checked) => onFilter("tried", checked ? "yes" : null)} />
        {active > 0 && (
          <Button variant="ghost" size="sm" onClick={clear} data-testid="follow-up-filters-clear">
            {t("calendar.filters.clear")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function PanelSwitch({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const fieldId = React.useId();
  return (
    <div className="flex items-start justify-between gap-3">
      <label htmlFor={fieldId} className="min-w-0 space-y-0.5">
        <Text as="span" variant="label" className="block">
          {label}
        </Text>
        <Text as="span" variant="caption" className="block">
          {hint}
        </Text>
      </label>
      <Switch id={fieldId} checked={checked} onCheckedChange={onChange} data-testid={`follow-up-filter-${id}`} />
    </div>
  );
}
