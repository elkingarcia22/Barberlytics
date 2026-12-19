import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import { EmptyState, LoadingRegion, SkeletonList } from "@/components/feedback";
import { FilterPanel } from "@/components/filters";
import { SearchField } from "@/components/search";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { usesListFilters } from "@/features/customers/groupFilter";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName } from "@/features/customers/customersUtils";
import { PanelSelect } from "@/features/customers2/BookFiltersPanel";
import { BookConditionsDrawer, BookConditionsEntry } from "@/features/customers2/BookConditionsDrawer";
import { useBookConditionFields } from "@/features/customers2/useBookConditionFields";
import { CONDITIONS, CONDITION_KEYS, EXPERIENCES, EXPERIENCE_KEYS, QUEUE_REASONS, REASON_KEYS, STAGES, STAGE_KEYS, fromGroupFilters } from "@/features/customers2/bookModel";
import { SHOWN_STATUSES, STATUS_KEYS } from "@/features/customers2/followUpResultsModel";
import type { BookBarber, BookRow } from "@/features/customers2/types";
import { NO_CRITERIA, type AudienceCriteria } from "./campaignAudienceModel";
import type { CustomerGroup } from "./campaigns";

const ANY = "any";
/** Cuántas filas se pintan a la vez; la casilla de arriba alcanza también a las que no se pintan. */
const VISIBLE_LIMIT = 120;
const FILTER_KEYS = ["stage", "condition", "reason", "followUp", "experience", "barber", "branch", "tag", "source", "relationship", "wonBack", "restriction", "conditions"] as const satisfies readonly (keyof AudienceCriteria)[];

export interface CampaignRecipientsStepProps {
  rows: readonly BookRow[];
  /** Los que se ven con los filtros y lo buscado. */
  visible: readonly BookRow[];
  /** Los que pasan los demás filtros, para contar cuántos cumplen las condiciones mientras se arman. */
  conditionRows: readonly BookRow[];
  barbers: readonly BookBarber[];
  groups: readonly CustomerGroup[];
  criteria: AudienceCriteria;
  onCriteria: (criteria: AudienceCriteria) => void;
  search: string;
  onSearch: (search: string) => void;
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onToggleVisible: () => void;
  onClear: () => void;
  onlySelected: boolean;
  onOnlySelected: (only: boolean) => void;
  loading: boolean;
}

/**
 * Paso 1 de la campaña: a quiénes. El buscador con el botón «Filtros» al lado (los de Clientes en su panel, como en la
 * lista), una casilla para elegir a todos los que se ven y la lista con una casilla por cliente a la izquierda (`SelectableRow`).
 * Filtrar no elige a nadie: la campaña va a los marcados.
 */
export function CampaignRecipientsStep(props: CampaignRecipientsStepProps) {
  const { rows, visible, conditionRows, barbers, groups, criteria, onCriteria, search, onSearch, selected, onToggle, onToggleVisible, onClear, onlySelected, onOnlySelected, loading } = props;
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [conditioning, setConditioning] = React.useState(false);
  // Las campañas son del dueño y el administrador: ven el dinero y el contacto.
  const conditionFields = useBookConditionFields({ rows, barbers, showMoney: true, showContact: true });
  const branchIds = [...new Set(rows.map((row) => row.branchId))];
  const usableGroups = groups.filter((group) => !usesListFilters(group.filters));
  const shown = onlySelected ? rows.filter((row) => selected.has(row.id)) : visible;
  const visibleIn = visible.filter((row) => selected.has(row.id)).length;
  const allState: boolean | "indeterminate" = visible.length > 0 && visibleIn === visible.length ? true : visibleIn > 0 ? "indeterminate" : false;
  const active = FILTER_KEYS.filter((key) => criteria[key] !== null).length;

  const set = (name: keyof AudienceCriteria) => (value: string) => onCriteria({ ...criteria, [name]: value === ANY ? null : value });
  const panel = (name: Exclude<keyof AudienceCriteria, "conditions">, labelKey: AppMessageKey, options: { value: string; label: string }[]) => (
    <PanelSelect id={`campaign-${name}`} label={t(labelKey)} value={criteria[name]} anyLabel={t("campaigns.build.any")} onChange={set(name)} options={options} />
  );
  const fromGroup = (id: string) => {
    const group = usableGroups.find((item) => item.id === id);
    if (group) onCriteria({ ...fromGroupFilters(group.filters), followUp: null });
  };

  return (
    <div className="space-y-4" data-testid="campaign-recipients">
      {conditioning && <BookConditionsDrawer value={criteria.conditions} fields={conditionFields} rows={conditionRows} onApply={(conditions) => onCriteria({ ...criteria, conditions })} onClose={() => setConditioning(false)} />}
      <div className="flex gap-2">
        <SearchField size="sm" className="flex-1" value={search} onChange={onSearch} placeholder={t("campaigns.who.search")} data-testid="campaign-search" />
        <FilterPanel count={active} onClear={() => onCriteria(NO_CRITERIA)} label={t("calendar.filters.button")} ariaLabel={t("campaigns.who.filters")} clearLabel={t("calendar.filters.clear")} testId="campaign-filters">
          {usableGroups.length > 0 && (
            <div className="space-y-1.5">
              <Text as="span" variant="label" className="block">
                {t("campaigns.who.fromGroup")}
              </Text>
              <SingleSelect value="" onValueChange={fromGroup} placeholder={t("campaigns.who.fromGroupHint")} options={usableGroups.map((group) => ({ value: group.id, label: group.name }))} className="min-h-9 px-3 py-1.5" data-testid="campaign-from-group" />
            </div>
          )}
          {panel("stage", "book.column.stage", STAGES.map((stage) => ({ value: stage, label: t(STAGE_KEYS[stage]) })))}
          {panel("condition", "book.column.condition", CONDITIONS.map((condition) => ({ value: condition, label: t(CONDITION_KEYS[condition]) })))}
          {panel("reason", "book.filter.reason", QUEUE_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) })))}
          {panel("followUp", "campaigns.build.followUp", SHOWN_STATUSES.map((status) => ({ value: status, label: t(STATUS_KEYS[status]) })))}
          {panel("experience", "book.filter.experience", EXPERIENCES.map((id) => ({ value: id, label: t(EXPERIENCE_KEYS[id]) })))}
          {barbers.length > 0 && panel("barber", "campaigns.build.barber", barbers.map((barber) => ({ value: barber.id, label: barber.name })))}
          {branchIds.length > 1 && panel("branch", "book.column.branch", branchIds.map((id) => ({ value: id, label: branchName(id) })))}
          <BookConditionsEntry value={criteria.conditions} fields={conditionFields} onOpen={() => setConditioning(true)} onRemove={() => onCriteria({ ...criteria, conditions: null })} />
        </FilterPanel>
      </div>

      {/* La casilla de todos va a la izquierda, en la misma columna que la de cada fila. */}
      <div className="flex items-center gap-3 px-2">
        <span className="flex size-6 shrink-0 items-center justify-center">
          <Checkbox checked={allState} onCheckedChange={onToggleVisible} disabled={onlySelected || visible.length === 0} aria-label={t("campaigns.who.allVisible", { count: formatNumber(visible.length) })} className="size-6 rounded-md" data-testid="campaign-toggle-visible" />
        </span>
        <Text as="span" size="sm" weight="medium" className="min-w-0 flex-1 truncate" data-testid="campaign-selected-count">
          {t("campaigns.who.count", { selected: formatNumber(selected.size), visible: formatNumber(visible.length) })}
        </Text>
        {selected.size > 0 && (
          <div className="flex shrink-0 gap-1">
            <Button type="button" size="sm" variant={onlySelected ? "secondary" : "ghost"} onClick={() => onOnlySelected(!onlySelected)} aria-pressed={onlySelected} data-testid="campaign-only-selected">
              {t("campaigns.who.onlySelected")}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onClear}>
              {t("campaigns.who.clear")}
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingRegion label={t("campaigns.who.loading")}>
          <SkeletonList rows={6} />
        </LoadingRegion>
      ) : shown.length === 0 ? (
        <EmptyState variant={onlySelected ? "inline" : "filtered"} title={onlySelected ? t("campaigns.who.noneSelected") : t("campaigns.build.none")} data-testid="campaign-who-empty" />
      ) : (
        <div role="group" aria-label={t("campaigns.who.list")} className="flex flex-col gap-0.5" data-testid="campaign-client-list">
          {shown.slice(0, VISIBLE_LIMIT).map((row) => (
            <SelectableRow key={row.id} role="checkbox" markPosition="start" checked={selected.has(row.id)} label={row.name} leading={<CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} />} onClick={() => onToggle(row.id)}>
              <Text as="span" weight="medium" className="truncate">
                {row.name}
              </Text>
              <Text as="span" size="xs" tone="muted" className="truncate">
                {[t(STAGE_KEYS[row.state.stage]), row.state.condition ? t(CONDITION_KEYS[row.state.condition.kind]) : null].filter(Boolean).join(" · ")}
              </Text>
            </SelectableRow>
          ))}
        </div>
      )}
      {shown.length > VISIBLE_LIMIT && (
        <Text size="xs" tone="muted">
          {t("campaigns.who.more", { shown: formatNumber(VISIBLE_LIMIT), total: formatNumber(shown.length) })}
        </Text>
      )}
    </div>
  );
}
