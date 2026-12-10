import { CircleCheck, Search, X } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usesListFilters } from "@/features/customers/groupFilter";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName } from "@/features/customers/customersUtils";
import { CONDITIONS, CONDITION_KEYS, QUEUE_REASONS, REASON_KEYS, STAGES, STAGE_KEYS, fromGroupFilters } from "@/features/customers2/bookModel";
import { SHOWN_STATUSES, STATUS_KEYS } from "@/features/customers2/followUpResultsModel";
import type { BookBarber, BookRow } from "@/features/customers2/types";
import { NO_CRITERIA, hasCriteria, type AudienceCriteria } from "./campaignAudienceModel";
import type { CustomerGroup } from "./campaigns";

const ANY = "any";
/** Cuántas filas se pintan a la vez; «Elegir todos» alcanza también a las que no se pintan. */
const VISIBLE_LIMIT = 120;

export interface CampaignRecipientsStepProps {
  rows: readonly BookRow[];
  /** Los que se ven con los filtros y lo buscado. */
  visible: readonly BookRow[];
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
 * Paso 1 de la campaña: a quiénes. Arriba los filtros de Clientes (y partir de un grupo guardado), luego la lista con
 * los que se ven: se marcan uno a uno o todos los que se ven de una vez. Filtrar no elige a nadie: va a los marcados.
 */
export function CampaignRecipientsStep(props: CampaignRecipientsStepProps) {
  const { rows, visible, barbers, groups, criteria, onCriteria, search, onSearch, selected, onToggle, onToggleVisible, onClear, onlySelected, onOnlySelected, loading } = props;
  const t = useAppT();
  const { formatNumber } = useLocale();
  const branchIds = [...new Set(rows.map((row) => row.branchId))];
  const usableGroups = groups.filter((group) => !usesListFilters(group.filters));
  const shown = onlySelected ? rows.filter((row) => selected.has(row.id)) : visible;
  const allVisibleIn = visible.length > 0 && visible.every((row) => selected.has(row.id));

  const set = <K extends keyof AudienceCriteria>(name: K) => (value: string) => onCriteria({ ...criteria, [name]: value === ANY ? null : value });
  const select = (name: keyof AudienceCriteria, labelKey: AppMessageKey, options: { value: string; label: string }[]) => (
    <SingleSelect value={criteria[name] ?? ANY} onValueChange={set(name)} aria-label={t(labelKey)} options={[{ value: ANY, label: t("campaigns.who.anyOf", { label: t(labelKey) }) }, ...options]} data-testid={`campaign-build-${name}`} />
  );
  const fromGroup = (id: string) => {
    const group = usableGroups.find((item) => item.id === id);
    if (group) onCriteria({ ...fromGroupFilters(group.filters), followUp: null });
  };

  return (
    <div className="space-y-4" data-testid="campaign-recipients">
      <section className="space-y-3" aria-label={t("campaigns.who.filters")}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
            <Input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={t("campaigns.who.search")} aria-label={t("campaigns.who.search")} className="pl-9" data-testid="campaign-search" />
          </div>
          {usableGroups.length > 0 && (
            <SingleSelect
              className="sm:w-52"
              value=""
              onValueChange={fromGroup}
              placeholder={t("campaigns.who.fromGroup")}
              aria-label={t("campaigns.who.fromGroup")}
              options={usableGroups.map((group) => ({ value: group.id, label: group.name }))}
              data-testid="campaign-from-group"
            />
          )}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {select("stage", "book.column.stage", STAGES.map((stage) => ({ value: stage, label: t(STAGE_KEYS[stage]) })))}
          {select("condition", "book.column.condition", CONDITIONS.map((condition) => ({ value: condition, label: t(CONDITION_KEYS[condition]) })))}
          {select("reason", "book.filter.reason", QUEUE_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) })))}
          {select("followUp", "campaigns.build.followUp", SHOWN_STATUSES.map((status) => ({ value: status, label: t(STATUS_KEYS[status]) })))}
          {barbers.length > 0 && select("barber", "campaigns.build.barber", barbers.map((barber) => ({ value: barber.id, label: barber.name })))}
          {branchIds.length > 1 && select("branch", "book.column.branch", branchIds.map((id) => ({ value: id, label: branchName(id) })))}
        </div>
        {(hasCriteria(criteria) || search !== "") && (
          <Button type="button" variant="ghost" size="sm" onClick={() => (onCriteria(NO_CRITERIA), onSearch(""))}>
            <X /> {t("campaigns.who.clearFilters")}
          </Button>
        )}
      </section>

      <section className="space-y-2" aria-label={t("campaigns.who.list")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Text size="sm" weight="medium" data-testid="campaign-selected-count">
            {t("campaigns.who.count", { selected: formatNumber(selected.size), visible: formatNumber(visible.length) })}
          </Text>
          <div className="flex flex-wrap gap-1.5">
            {selected.size > 0 && (
              <Button type="button" size="sm" variant={onlySelected ? "secondary" : "ghost"} onClick={() => onOnlySelected(!onlySelected)} aria-pressed={onlySelected} data-testid="campaign-only-selected">
                {t("campaigns.who.onlySelected")}
              </Button>
            )}
            {!onlySelected && visible.length > 0 && (
              <Button type="button" size="sm" variant="outline" onClick={onToggleVisible} data-testid="campaign-toggle-visible">
                {allVisibleIn ? t("campaigns.who.removeVisible", { count: formatNumber(visible.length) }) : t("campaigns.who.addVisible", { count: formatNumber(visible.length) })}
              </Button>
            )}
            {selected.size > 0 && (
              <Button type="button" size="sm" variant="ghost" onClick={onClear}>
                {t("campaigns.who.clear")}
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <Text size="sm" tone="muted">{t("campaigns.who.loading")}</Text>
        ) : shown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-4" data-testid="campaign-who-empty">
            <Text size="sm" tone="muted">{onlySelected ? t("campaigns.who.noneSelected") : t("campaigns.build.none")}</Text>
          </div>
        ) : (
          <ListItemGroup data-testid="campaign-client-list">
            {shown.slice(0, VISIBLE_LIMIT).map((row) => {
              const isIn = selected.has(row.id);
              return (
                <ListItem
                  key={row.id}
                  size="sm"
                  selected={isIn}
                  onClick={() => onToggle(row.id)}
                  leading={<CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} size="sm" />}
                  title={row.name}
                  description={[t(STAGE_KEYS[row.state.stage]), row.state.condition ? t(CONDITION_KEYS[row.state.condition.kind]) : null].filter(Boolean).join(" · ")}
                  meta={isIn ? <CircleCheck className="size-4 text-primary" aria-label={t("campaigns.who.chosen")} /> : null}
                />
              );
            })}
          </ListItemGroup>
        )}
        {shown.length > VISIBLE_LIMIT && (
          <Text size="xs" tone="muted">
            {t("campaigns.who.more", { shown: formatNumber(VISIBLE_LIMIT), total: formatNumber(shown.length) })}
          </Text>
        )}
      </section>
    </div>
  );
}
