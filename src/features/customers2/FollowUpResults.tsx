import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CalendarPlus, Eye, Reply, Trash2 } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail, type RailActionSpec } from "@/components/action-rail";
import { DataListBlock } from "@/components/blocks";
import { MetricCard } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import type { TableActionsPlacement } from "@/components/data-display/table-config";
import { EmptyState } from "@/components/feedback";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { shareOf } from "./bookModel";
import { QueueDateFilter } from "./FollowUpQueueFilters";
import { useResponseLabel, useResultsTable, useStatusDetail } from "./followUpResultsCells";
import {
  REPLIES,
  REPLY_KEYS,
  RESULTS_DIR_PARAM,
  RESULTS_PARAM,
  RESULTS_SORT_PARAM,
  SHOWN_STATUSES,
  STATUS_CHIP_KEYS,
  STATUS_KEYS,
  STATUS_VARIANT,
  hasResultsFilters,
  matchesResult,
  matchesResultExceptStatus,
  nextResultsSort,
  parseResultsFilters,
  parseResultsSort,
  shownStatusOf,
  sortResults,
  summaryOf,
  type ResultsFilters,
  type ResultsSortKey,
  type ShownStatus,
} from "./followUpResultsModel";
import type { FollowUpResults as Results, ResultCase } from "./followUpTypes";
import { useFollowUpActions } from "./useFollowUpActions";

const PAGE_SIZE = 20;

export interface FollowUpResultsProps {
  data: Results;
  /** Quien gestiona ve cifras; el barbero, solo sus clientes y lo que pasó, sin cifras. */
  showSummary: boolean;
  onOpen: (clientId: string) => void;
  blocked: boolean;
}

/**
 * «Resultados» (docs/SEGUIMIENTO_REDISENO.md): las mismas personas de «Por hacer» después del contacto, cada una
 * con su estado —esperando, volvió, no volvió o apartada para medir—. Arriba, las cifras de lo que se ve:
 * cuántos volvieron con el contacto frente a los apartados, y lo que dejaron.
 */
export function FollowUpResults({ data, showSummary, onOpen, blocked }: FollowUpResultsProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatNumber } = useLocale();
  const responseLabel = useResponseLabel();
  const statusDetail = useStatusDetail();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [placement, setPlacement] = React.useState<TableActionsPlacement>("rail");
  const clear = () => setSelected(new Set());
  const actions = useFollowUpActions(clear);
  const showMoney = data.cases.some((item) => item.revenue !== null);

  const setParams = (patch: Readonly<Record<string, string | null>>) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value === null) params.delete(key);
          else params.set(key, value);
        }
        return params;
      },
      { replace: true },
    );
    clear();
  };
  const filters = parseResultsFilters(searchParams);
  const setFilter = <K extends keyof ResultsFilters>(key: K, value: ResultsFilters[K]) => setParams({ [RESULTS_PARAM[key]]: value });
  const clearFilters = () => setParams(Object.fromEntries(Object.values(RESULTS_PARAM).map((key) => [key, null])));
  const sort = parseResultsSort(searchParams);
  const sortBy = (key: ResultsSortKey) => {
    const next = nextResultsSort(sort, key);
    setParams({ [RESULTS_SORT_PARAM]: next.key, [RESULTS_DIR_PARAM]: next.dir });
  };

  /* Los chips de estado y las cifras cuentan sobre lo filtrado menos el estado: cambiar de chip no las mueve. */
  const base = data.cases.filter((item) => matchesResultExceptStatus(item, filters));
  const rows = sortResults(
    data.cases.filter((item) => matchesResult(item, filters)),
    sort,
  );
  const statusCounts = Object.fromEntries(SHOWN_STATUSES.map((status) => [status, base.filter((item) => shownStatusOf(item) === status).length])) as Record<ShownStatus, number>;
  const single = selected.size === 1 ? rows.find((item) => item.id === [...selected][0]) : undefined;
  const marked = rows.filter((item) => selected.has(item.id) && !item.heldOut);

  /** Anotar lo que respondieron los marcados: a cada uno por el canal con el que se le contactó. */
  const reply = (outcome: (typeof REPLIES)[number]) => {
    for (const channel of ["whatsapp", "call"] as const) {
      const group = marked.filter((item) => (item.channel === "call" ? "call" : "whatsapp") === channel);
      if (group.length > 0) actions.log(group, outcome, channel);
    }
  };

  const railActions: RailActionSpec[] = [
    { id: "detail", label: t("book.fu.action.detail"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && onOpen(single.clientId) },
    { id: "book", label: t("book.fu.action.book"), icon: <CalendarPlus className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && navigate(`/calendario?cliente=${single.clientId}`) },
    ...REPLIES.map(
      (outcome, index) =>
        ({
          id: `reply-${outcome}`,
          label: `${t("book.res.action.reply")}: ${t(REPLY_KEYS[outcome])}`,
          icon: <Reply className="size-5" strokeWidth={2} />,
          scope: ["bulk", "single"],
          overflow: index > 0,
          countInLabel: true,
          blockedReason: marked.length === 0 ? t("book.res.contact.heldOut") : null,
          onSelect: () => reply(outcome),
        }) satisfies RailActionSpec,
    ),
    { id: "discard", label: t("book.fu.action.discard"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], tone: "danger", overflow: true, countInLabel: true, onSelect: () => actions.discard(marked) },
  ];

  const { columns, cells } = useResultsTable({ items: base, filters, setFilter, sort, onSort: sortBy, showMoney, onOpen: (item) => onOpen(item.clientId) });

  if (data.cases.length === 0) return <EmptyState icon="chart" title={t("book.res.empty.title")} description={t("book.res.empty.hint")} />;

  return (
    <section aria-label={t("book.res.title")} className="mb-section flex flex-col gap-stack" data-testid="follow-up-results">
      {showSummary && <ResultsSummaryCards cases={base} windowDays={data.windowDays} />}
      <div role="group" aria-label={t("book.res.status.group")} className="flex flex-wrap gap-1.5" data-testid="follow-up-statuses">
        <Button size="xs" variant={filters.status === null ? "default" : "outline"} aria-pressed={filters.status === null} onClick={() => setFilter("status", null)}>
          {t("book.res.status.all")} <span className="tabular-nums opacity-70">{formatNumber(base.length)}</span>
        </Button>
        {SHOWN_STATUSES.filter((status) => statusCounts[status] > 0 || filters.status === status).map((status) => (
          <Button key={status} size="xs" variant={filters.status === status ? "default" : "outline"} aria-pressed={filters.status === status} onClick={() => setFilter("status", filters.status === status ? null : status)}>
            {t(STATUS_CHIP_KEYS[status])} <span className="tabular-nums opacity-70">{formatNumber(statusCounts[status])}</span>
          </Button>
        ))}
      </div>
      <DataListBlock
        tableId="clientes-2-resultados"
        title={t("book.res.title")}
        noun={t("customers.noun")}
        gender="m"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(item) => item.id}
        getRowLabel={(item) => item.name}
        searchBy={(item) => `${item.name} · ${item.by}`}
        searchPlaceholder={t("customers.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        onActionsPlacementChange={setPlacement}
        recordActions={railActions}
        actions={<QueueDateFilter from={filters.from} to={filters.to} placeholder={t("book.res.filter.date")} label={t("book.res.column.contact")} testId="follow-up-results-date" onChange={(from, to) => setParams({ [RESULTS_PARAM.from]: from, [RESULTS_PARAM.to]: to })} />}
        emptyState={
          <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-text-muted">
            <p>{t("book.emptyFiltered")}</p>
            {hasResultsFilters(filters) && (
              <Button size="sm" variant="outline" onClick={clearFilters}>
                {t("book.clearFilters")}
              </Button>
            )}
          </div>
        }
        renderListItem={(item, state) => {
          const status = shownStatusOf(item);
          return (
            <ListItem
              leading={
                <span className="flex items-center gap-3">
                  {state.checkbox}
                  <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
                </span>
              }
              title={
                <button type="button" onClick={() => onOpen(item.clientId)} className="truncate text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  {item.name}
                </button>
              }
              description={[responseLabel(item), statusDetail(item)].filter(Boolean).join(" · ")}
              actions={
                <>
                  <Badge variant={STATUS_VARIANT[status]}>{t(STATUS_KEYS[status])}</Badge>
                  {state.menu}
                </>
              }
              selected={state.selected}
            />
          );
        }}
      />
      {placement === "rail" && (
        <ShellRailSlot>
          <DataListActionRail selectedCount={selected.size} onClearSelection={clear} actions={railActions} gender="m" isBlocked={blocked} />
        </ShellRailSlot>
      )}
    </section>
  );
}

/** Las cifras de lo que se ve: contactados, cuántos volvieron, los apartados para comparar y lo que dejaron. */
function ResultsSummaryCards({ cases, windowDays }: { cases: readonly ResultCase[]; windowDays: number }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const summary = summaryOf(cases);
  const percent = (part: number, total: number) => formatNumber(shareOf(part, total), { maximumFractionDigits: 0 });
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="follow-up-results-summary">
        <MetricCard label={t("book.res.metric.contacted")} value={formatNumber(summary.contacted)} tone="brand" icon="users" />
        <MetricCard label={t("book.res.metric.returned")} value={t("book.res.metric.share", { count: formatNumber(summary.returned), percent: percent(summary.returned, summary.contacted) })} tone="positive" icon="check" />
        <MetricCard
          label={t("book.res.metric.heldOut")}
          value={summary.heldOut === 0 ? "—" : t("book.res.metric.share", { count: formatNumber(summary.heldOutReturned), percent: percent(summary.heldOutReturned, summary.heldOut) })}
          caption={summary.heldOut === 0 ? undefined : t("book.res.metric.ofTotal", { returned: formatNumber(summary.heldOutReturned), count: formatNumber(summary.heldOut) })}
          hint={t("book.res.metric.heldOutHint")}
          tone="neutral"
          icon="users"
        />
        {summary.revenue !== null && <MetricCard label={t("book.res.metric.revenue")} value={formatMoney(summary.revenue)} tone="brand" icon="chart" />}
      </div>
      <Text size="xs" tone="muted">
        {t("book.res.hint", { days: windowDays })}
      </Text>
    </div>
  );
}
