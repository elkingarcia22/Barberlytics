import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Cake, CalendarX, CheckCircle2, HeartPulse, Send, TriangleAlert, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot, ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail } from "@/components/action-rail";
import { DataListBlock } from "@/components/blocks";
import { MetricCard, MetricDial, MetricRing, getChartTheme } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import type { TableActionsPlacement, TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { AttentionAction, AttentionStrip } from "@/components/feedback";
import { Breadcrumbs } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useBranchId } from "@/features/team/teamUtils";
import { CustomerFormDrawer } from "@/features/customers/CustomerFormDrawer";
import { CustomerGroupsBar } from "@/features/customers/CustomerGroupsBar";
import type { GroupFilters } from "@/features/customers/groupFilter";
import { CampaignDrawer } from "@/features/marketing/CampaignDrawer";
import { useActiveGroup } from "@/features/marketing/campaigns";
import { useAccess } from "@/features/access";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CUSTOMER_SOURCES } from "@/features/customers/loyalty";
import { useCustomersQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { SOURCE_KEYS, branchName, downloadCsv, formatAgo, maskPhone } from "@/features/customers/customersUtils";
import { CONDITIONS, CONDITION_KEYS, NO_FILTERS, RESTRICTIONS, RESTRICTION_KEYS, PARAM, REASON_HINT_KEYS, REASON_KEYS, STAGES, STAGE_KEYS, DIR_PARAM, SORT_PARAM, nextSort, parseSort, sortRows, type BookSortKey, TODAY_REASONS, UNKNOWN_SOURCE, barberOf, bookCsvRows, fromGroupFilters, toGroupFilters, countByCondition, countByReason, countByStage, hasFilters, matches, paramValue, parseFilters, rhythmLabel, shareOf, type BookFilters, type TodayReason } from "./bookModel";
import { BookListDialogs, type BookListDialog } from "./BookListDialogs";
import { bookListActions } from "./bookListActions";
import { BookPeek } from "./BookPeek";
import { ConditionBadge, RelationshipBadge, StageBadge, StateMarks } from "./bookShared";
import { CONDITION_STYLE, useBarberNames } from "./bookStyle";
import { bookKeys, useBookQuery } from "./queries";
import type { BookConditionKind, BookResponse, BookRow, BookStage } from "./types";

const PAGE_SIZE = 10;
/** El valor del filtro que no filtra (Radix no admite la cadena vacía). */
const ANY = "any";
const PEEK_PARAM = "ver";
const RELATIONSHIP_OPTIONS = ["shop", "barber"] as const;

/** Un valor del filtro de una columna con cuántos lo tienen, alineado a la derecha. */
function CountedOption({ label, count }: { label: string; count: string }) {
  return (
    <span className="flex w-full items-center justify-between gap-3">
      {label}
      <span className="tabular-nums text-text-muted">{count}</span>
    </span>
  );
}
const NEXT_DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const ringColor = getChartTheme().color[0];
const REASON_ICON = { slipping: CONDITION_STYLE.slipping.icon, late: CONDITION_STYLE.late.icon, noSecond: CONDITION_STYLE.learning.icon, lost: CONDITION_STYLE.lost.icon, unreliable: CalendarX, birthday: Cake } as const;
const REASON_TONE = { slipping: "warning", late: "warning", noSecond: "brand", lost: "negative", unreliable: "negative", birthday: "brand" } as const;

/**
 * «Clientes 2»: la lista del módulo nuevo (docs/CLIENTES_REDISENO.md §4.1), en prueba junto a la actual.
 *
 * Cada cliente lleva cuatro datos que antes se mezclaban en un solo segmento: en qué etapa está (cuántas
 * veces vino), de quién es la relación, cómo va contra su propio ritmo y qué restricciones tiene. Arriba,
 * las etapas; después las tres cifras de toda la barbería —que nunca filtran—, quién pasó su ventana y no
 * tiene cita, y la lista. Los filtros y el vistazo viven en la URL.
 */
export function BookPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const query = useBookQuery();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, t("book.title")]} />
      </ShellHeaderSlot>
      <PageHeader title={t("book.title")} description={t("book.description")} />
      <QueryBoundary
        query={query}
        loading={
          <div className="space-y-section" data-testid="book-loading">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <div className="grid gap-stack lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-[168px] rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        }
      >
        {(data) => <BookHome data={data} />}
      </QueryBoundary>
    </div>
  );
}

function useBookColumns(showMoney: boolean, showContact: boolean): readonly TableColumnSpec[] {
  const t = useAppT();
  return React.useMemo(() => {
    const columns: TableColumnSpec[] = [
      { id: "select", label: t("column.selection"), fixed: true },
      { id: "customer", label: t("book.column.customer") },
      { id: "stage", label: t("book.column.stage") },
      { id: "relationship", label: t("book.column.relationship") },
      { id: "condition", label: t("book.column.condition") },
      { id: "visits", label: t("book.column.visits") },
      { id: "lastVisit", label: t("book.column.lastVisit") },
      { id: "rhythm", label: t("book.column.rhythm"), hiddenByDefault: true },
      { id: "branch", label: t("book.column.branch") },
      { id: "ltv", label: t("book.column.ltv") },
      { id: "tags", label: t("book.column.tags"), hiddenByDefault: true },
    ];
    return columns.filter((column) => (column.id !== "ltv" || showMoney) && (column.id !== "tags" || showContact));
  }, [t, showMoney, showContact]);
}

function BookHome({ data }: { data: BookResponse }) {
  const t = useAppT();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const perms = useCustomerPermissions();
  const branchId = useBranchId();
  const formatMoney = useMoney();
  const { formatNumber, formatDate, formatRelativeTime } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [creating, setCreating] = React.useState(false);
  const [dialog, setDialog] = React.useState<BookListDialog | null>(null);
  const [campaigning, setCampaigning] = React.useState(false);
  // WhatsApp a varios usa la ficha de Clientes (el mismo cliente): se piden para tenerla a mano.
  const legacy = useCustomersQuery();
  const access = useAccess();
  const manages = access.role === "owner" || access.role === "admin";
  const [placement, setPlacement] = React.useState<TableActionsPlacement>("rail");
  const nameOf = useBarberNames(data.barbers);
  const { showContact, showMoney } = perms;

  const rows = data.items;
  const filters = parseFilters(searchParams);
  const peekId = searchParams.get(PEEK_PARAM);
  const peekRow = rows.find((row) => row.id === peekId) ?? null;
  const setParams = (next: Readonly<Record<string, string | null>>) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        for (const [key, value] of Object.entries(next)) {
          if (value) params.set(key, value);
          else params.delete(key);
        }
        return params;
      },
      { replace: true }
    );
  const setFilter = <K extends keyof BookFilters>(key: K, value: BookFilters[K]) => {
    setParams({ [PARAM[key]]: paramValue(key, value) });
    setSelected(new Set());
  };
  const groupFilters = toGroupFilters(filters);
  const activeGroup = useActiveGroup(groupFilters);
  /* Un grupo guardado pone todos sus filtros en la URL y quita los demás. */
  const applyGroup = (group: GroupFilters) => {
    const next = fromGroupFilters(group);
    setParams(Object.fromEntries((Object.keys(PARAM) as (keyof BookFilters)[]).map((key) => [PARAM[key], paramValue(key, next[key])])));
  };
  const clearFilters = () => setParams(Object.fromEntries(Object.values(PARAM).map((key) => [key, null])));
  const openPeek = (id: string | null) => setParams({ [PEEK_PARAM]: id });

  const counts = React.useMemo(() => countByStage(rows), [rows]);
  const filtered = React.useMemo(() => rows.filter((row) => matches(row, filters)), [rows, filters]);
  const sort = parseSort(searchParams);
  // Sin useMemo: el compilador de React ya lo memoiza, y ordenar la lista de una barbería es barato.
  const sorted = sortRows(filtered, sort, nameOf, branchName);
  const sortBy = (key: BookSortKey) => {
    const next = nextSort(sort, key);
    setParams({ [SORT_PARAM]: next.key, [DIR_PARAM]: next.dir });
  };
  /* Lo que lleva cada encabezado que ordena: si manda, hacia dónde, y el mismo estilo que los demás títulos. */
  const sortProps = (key: BookSortKey) => ({ sortActive: sort?.key === key, sortDirection: sort?.key === key ? sort.dir : undefined, onSort: () => sortBy(key), labelStyle: "inherit" as const });
  // La franja cuenta sobre la etapa elegida, igual que la lista; las cifras de arriba, no.
  const reasonPool = React.useMemo(() => rows.filter((row) => matches(row, { ...NO_FILTERS, stage: filters.stage })), [rows, filters.stage]);
  const reasons = React.useMemo(() => countByReason(reasonPool), [reasonPool]);
  // «Cómo va» cuenta dentro de la etapa elegida: «de los VIP, cuántos van tarde».
  const conditionCounts = React.useMemo(() => countByCondition(reasonPool), [reasonPool]);
  const wonBackCount = React.useMemo(() => reasonPool.filter((row) => row.state.wonBackAt !== null).length, [reasonPool]);
  const branchIds = React.useMemo(() => [...new Set(rows.map((row) => row.branchId))].sort((a, b) => branchName(a).localeCompare(branchName(b), "es")), [rows]);
  const pending = TODAY_REASONS.reduce((sum, reason) => sum + reasons[reason], 0);
  const barbers = React.useMemo(() => data.barbers.filter((barber) => rows.some((row) => barberOf(row) === barber.id)), [data.barbers, rows]);

  const columns = useBookColumns(showMoney, showContact);
  const relationshipLabel = (value: "shop" | "barber") => (value === "shop" ? t("book.relationship.shop") : t("book.filter.barberOwned"));
  const formatCount = (value: number) => formatNumber(value);
  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const cells: TableColumnCells<BookRow> = {
    customer: {
      head: <SortOnlyHeader label={t("book.column.customer")} {...sortProps("customer")} />,
      cell: (row) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} />
          <span className="flex min-w-0 flex-col items-start">
            <span className="flex items-center gap-inline">
              <button type="button" onClick={() => openPeek(row.id)} aria-label={t("book.openPeek", { name: row.name })} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {row.name}
              </button>
              {showContact && row.medicalNotes > 0 && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex text-status-warning" aria-label={t("customers.medicalFlag")}>
                      <HeartPulse className="size-3.5" strokeWidth={2.5} aria-hidden />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{t("customers.medicalFlag")}</TooltipContent>
                </Tooltip>
              )}
            </span>
            {showContact && <span className="text-xs tabular-nums text-text-muted">{maskPhone(row.phone)}</span>}
          </span>
        </span>
      ),
    },
    stage: {
      head: (
        <FilterSortHeader
          single
          label={t("book.column.stage")}
          options={STAGES.filter((stage) => stage !== "none" || counts.none > 0)}
          selected={new Set(filters.stage ? [filters.stage] : [])}
          optionLabel={(value) => <CountedOption label={t(STAGE_KEYS[value as BookStage])} count={formatCount(counts[value as BookStage])} />}
          onToggleFilter={(value) => setFilter("stage", filters.stage === value ? null : (value as BookStage))}
          onClearFilter={() => setFilter("stage", null)}
          {...sortProps("stage")}
        />
      ),
      cell: (row) => <StageBadge stage={row.state.stage} /> },
    relationship: {
      head: <FilterSortHeader single label={t("book.column.relationship")} options={RELATIONSHIP_OPTIONS} selected={new Set(filters.relationship ? [filters.relationship] : [])} optionLabel={(value) => relationshipLabel(value as "shop" | "barber")} onToggleFilter={(value) => setFilter("relationship", filters.relationship === value ? null : (value as "shop" | "barber"))} onClearFilter={() => setFilter("relationship", null)} {...sortProps("relationship")} />,
      cell: (row) => <RelationshipBadge row={row} nameOf={nameOf} /> },
    condition: {
      head: (
        <FilterSortHeader
          single
          label={t("book.column.condition")}
          options={CONDITIONS}
          selected={new Set(filters.condition ? [filters.condition] : [])}
          optionLabel={(value) => <CountedOption label={t(CONDITION_KEYS[value as BookConditionKind])} count={formatCount(conditionCounts[value as BookConditionKind])} />}
          onToggleFilter={(value) => setFilter("condition", filters.condition === value ? null : (value as BookConditionKind))}
          onClearFilter={() => setFilter("condition", null)}
          {...sortProps("condition")}
        />
      ),
      cell: (row) => (
        <span className="flex flex-col items-start gap-1">
          <span className="flex flex-wrap items-center gap-1">
            {row.state.condition ? <ConditionBadge kind={row.state.condition.kind} /> : <span className="text-text-muted">—</span>}
            <StateMarks row={row} nameOf={nameOf} />
          </span>
          {row.state.nextAppointment && <span className="text-xs text-text-muted">{t("book.next", { date: formatDate(new Date(row.state.nextAppointment.start), NEXT_DATE) })}</span>}
        </span>
      ),
    },
    visits: { head: <SortOnlyHeader align="right" label={t("book.column.visits")} {...sortProps("visits")} />, headClassName: "text-right", cell: (row) => formatCount(row.state.completedVisits), cellClassName: "text-right tabular-nums" },
    lastVisit: {
      head: <SortOnlyHeader label={t("book.column.lastVisit")} {...sortProps("lastVisit")} />,
      cell: (row) => (row.state.lastVisitAt === null ? <span className="text-text-muted">{t("book.neverVisited")}</span> : <span className="text-text-secondary">{formatAgo(row.state.lastVisitAt, formatRelativeTime)}</span>),
    },
    rhythm: {
      head: <SortOnlyHeader label={t("book.column.rhythm")} {...sortProps("rhythm")} />,
      cell: (row) => {
        if (row.state.rhythmDays === null) return <span className="text-text-muted">{t("book.rhythm.none")}</span>;
        const label = rhythmLabel(row.state.rhythmDays);
        return t(label.key, { count: label.count });
      },
      cellClassName: "text-text-secondary",
    },
    branch: {
      head: branchIds.length > 1 ? <FilterSortHeader single label={t("book.column.branch")} options={branchIds} selected={new Set(filters.branch ? [filters.branch] : [])} optionLabel={branchName} onToggleFilter={(value) => setFilter("branch", filters.branch === value ? null : value)} onClearFilter={() => setFilter("branch", null)} {...sortProps("branch")} /> : <SortOnlyHeader label={t("book.column.branch")} {...sortProps("branch")} />,
      cell: (row) => branchName(row.branchId), cellClassName: "text-text-secondary" },
    ltv: { head: <SortOnlyHeader align="right" label={t("book.column.ltv")} {...sortProps("ltv")} />, headClassName: "text-right", cell: (row) => (row.ltv === 0 ? <span className="text-text-muted">—</span> : formatMoney(row.ltv)), cellClassName: "text-right tabular-nums font-medium text-text-primary" },
    tags: { head: t("book.column.tags"), cell: (row) => row.tags.join(", ") || "—", cellClassName: "text-text-secondary" },
  };

  const single = selected.size === 1 ? rows.find((row) => row.id === [...selected][0]) : undefined;
  /* Se descarga lo que se ve: los mismos filtros y el mismo recorte por rol que la pantalla. */
  const exportList = () => {
    const csv = bookCsvRows(t, sorted, nameOf, { showContact, showMoney });
    downloadCsv(`clientes-${new Date().toISOString().slice(0, 10)}.csv`, csv.header, csv.rows);
    toast.success(t("customers.export.done"), { description: t("customers.export.doneHint", { count: csv.rows.length }) });
  };
  const legacyOf = (ids: ReadonlySet<string>) => (legacy.data?.items ?? []).filter((customer) => ids.has(customer.id));
  const actions = bookListActions(
    t,
    {
      create: () => setCreating(true),
      importList: () => setDialog({ kind: "import" }),
      exportList,
      peek: () => single && openPeek(single.id),
      open: () => single && navigate(`/clientes-2/${single.id}`),
      book: () => single && navigate(`/calendario?cliente=${single.id}`),
      note: () => single && setDialog({ kind: "note", row: single }),
      block: () => single && setDialog({ kind: "block", row: single }),
      remove: () => single && setDialog({ kind: "delete", row: single }),
      whatsapp: showContact && legacy.data ? () => setDialog({ kind: "whatsapp", customers: legacyOf(selected) }) : undefined,
      tag: perms.canEdit && perms.scope === "all" ? () => setDialog({ kind: "tag", ids: [...selected] }) : undefined,
      campaign: manages ? () => setCampaigning(true) : undefined,
      campaigns: manages ? () => navigate("/clientes/campanas") : undefined,
      privacyRequests: perms.canLogPrivacy ? () => setDialog({ kind: "privacy" }) : undefined,
    },
    single ? { blocked: single.restrictions.includes("blocked") } : undefined,
    perms
  );

  const pickReason = (reason: TodayReason) => setFilter("reason", filters.reason === reason ? null : reason);
  const shop = data.shop;
  const scope = perms.scope === "all" ? t("book.shop.scope") : t("book.shop.scopeOwn");
  const second = shareOf(shop.returned, shop.matureNew);
  const steady = shareOf(shop.steady, shop.withRhythm);
  const barberLabel = (id: string) => nameOf(id) ?? id;
  const sourceLabel = (value: string) => (value === UNKNOWN_SOURCE ? t("customers.origin.none") : t(SOURCE_KEYS[value as keyof typeof SOURCE_KEYS] ?? "customers.origin.none"));
  /* Los chips dicen todo lo que filtra la lista, venga de la barra, de una columna, de la franja o de un grupo. */
  const chip = (id: keyof BookFilters, label: string, value: string | null): ActiveFilter[] => (value === null ? [] : [{ id, label, value, onRemove: () => setFilter(id, null) }]);
  const activeFilters: ActiveFilter[] = [
    ...chip("stage", t("book.column.stage"), filters.stage && t(STAGE_KEYS[filters.stage])),
    ...chip("condition", t("book.column.condition"), filters.condition && t(CONDITION_KEYS[filters.condition])),
    ...chip("relationship", t("book.column.relationship"), filters.relationship && relationshipLabel(filters.relationship)),
    ...chip("branch", t("book.column.branch"), filters.branch && branchName(filters.branch)),
    ...chip("barber", t("customers.column.barber"), filters.barber && barberLabel(filters.barber)),
    ...chip("source", t("customers.form.source"), filters.source && sourceLabel(filters.source)),
    ...chip("restriction", t("book.filter.restriction"), filters.restriction && t(RESTRICTION_KEYS[filters.restriction])),
    ...chip("wonBack", t("book.filter.wonBack"), filters.wonBack && t("book.filter.wonBackOnly")),
    ...chip("reason", t("book.filter.reason"), filters.reason && t(REASON_KEYS[filters.reason])),
    ...chip("tag", t("book.column.tags"), filters.tag),
  ];

  return (
    <div className="flex min-w-0 flex-col">
      <section aria-label={t("book.shop.aria")} className="mb-section shrink-0">
        <div className="mb-stack flex flex-wrap items-baseline gap-x-2">
          <h2 className="shrink-0 text-sm font-semibold text-text-secondary">{scope}</h2>
          <p className="min-w-0 text-xs text-text-muted">{t("book.shop.unfiltered")}</p>
        </div>
        <div className={showMoney ? "grid gap-stack lg:grid-cols-3" : "grid gap-stack lg:grid-cols-2"} data-testid="book-shop">
          <MetricCard
            label={t("book.shop.second")}
            value={formatPercent(second)}
            caption={`${t("book.shop.secondCaption", { returned: formatCount(shop.returned), total: formatCount(shop.matureNew) })}`}
            hint={t("book.shop.secondHint")}
            tone="brand"
            icon="users"
            chart={<MetricRing value={second} color={ringColor} ariaLabel={`${t("book.shop.second")}: ${formatPercent(second)}`} />}
          />
          {showMoney && <MetricCard label={t("book.shop.ltv")} value={formatMoney(shop.avgLtv)} caption={`${t("book.shop.ltvCaption", { count: formatCount(shop.visited) })}`} hint={t("book.shop.ltvHint")} tone="positive" icon="chart" />}
          <MetricCard
            label={t("book.shop.steady")}
            value={formatPercent(steady)}
            caption={`${t("book.shop.steadyCaption", { steady: formatCount(shop.steady), total: formatCount(shop.withRhythm) })}`}
            hint={t("book.shop.steadyHint")}
            tone="warning"
            icon="calendar"
            chart={<MetricDial value={steady} ariaLabel={`${t("book.shop.steady")}: ${formatPercent(steady)}`} />}
          />
        </div>
      </section>

      {/* En el celular, quién necesita algo hoy va primero: es lo que se hace, no lo que se lee. */}
      <AttentionStrip
        className="mb-section shrink-0 max-sm:order-first"
        label={t("book.today.aria")}
        tone={pending === 0 ? "positive" : "warning"}
        icon={pending === 0 ? CheckCircle2 : TriangleAlert}
        title={pending === 0 ? t("book.today.calmTitle") : t("book.today.title", { count: formatCount(pending) })}
        detail={pending === 0 ? t("book.today.calmDetail") : t("book.today.detail")}
      >
        {TODAY_REASONS.map((reason) =>
          reasons[reason] === 0 && filters.reason !== reason ? null : <AttentionAction key={reason} icon={REASON_ICON[reason]} label={t(REASON_KEYS[reason])} hint={t(REASON_HINT_KEYS[reason])} value={reasons[reason]} tone={REASON_TONE[reason]} active={filters.reason === reason} onClick={() => pickReason(reason)} />
        )}
        {pending > 0 && (
          <Button size="sm" variant="outline" onClick={() => navigate(`/clientes-2/seguimiento${filters.reason ? `?motivo=${filters.reason}` : ""}`)} data-testid="book-go-follow-ups">
            <Send /> {t("book.fu.go")}
          </Button>
        )}
      </AttentionStrip>

      <div className="mb-stack shrink-0" data-testid="book-filters">
        <FilterBar
          filters={
            <>
              {perms.scope === "all" && barbers.length > 0 && (
                <Select value={filters.barber ?? ANY} onValueChange={(value) => setFilter("barber", value === ANY ? null : value)}>
                  <SelectTrigger size="sm" className="w-auto min-w-40" aria-label={t("customers.column.barber")} data-testid="book-filter-barber">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ANY}>{t("book.filter.anyBarber")}</SelectItem>
                    {barbers.map((barber) => (
                      <SelectItem key={barber.id} value={barber.id}>
                        {barber.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Select value={filters.source ?? ANY} onValueChange={(value) => setFilter("source", value === ANY ? null : value)}>
                <SelectTrigger size="sm" className="w-auto min-w-40" aria-label={t("customers.form.source")} data-testid="book-filter-source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ANY}>{t("customers.origin.any")}</SelectItem>
                  {CUSTOMER_SOURCES.map((source) => (
                    <SelectItem key={source} value={source}>
                      {t(SOURCE_KEYS[source])}
                    </SelectItem>
                  ))}
                  <SelectItem value={UNKNOWN_SOURCE}>{t("customers.origin.none")}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filters.restriction ?? ANY} onValueChange={(value) => setFilter("restriction", value === ANY ? null : (value as BookFilters["restriction"]))}>
                <SelectTrigger size="sm" className="w-auto min-w-40" aria-label={t("book.filter.restriction")} data-testid="book-filter-restriction">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ANY}>{t("book.filter.anyRestriction")}</SelectItem>
                  {RESTRICTIONS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {t(RESTRICTION_KEYS[item])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(wonBackCount > 0 || filters.wonBack !== null) && (
                <Button size="sm" variant={filters.wonBack ? "default" : "outline"} aria-pressed={filters.wonBack !== null} onClick={() => setFilter("wonBack", filters.wonBack ? null : "yes")} data-testid="book-filter-won-back">
                  <Undo2 /> {t("book.filter.wonBack")} <span className="tabular-nums opacity-70">{formatCount(wonBackCount)}</span>
                </Button>
              )}
            </>
          }
          activeFilters={activeFilters}
          onClearFilters={clearFilters}
        />
      </div>

      <CustomerGroupsBar list="book" testId="book-groups" filters={groupFilters} onApply={applyGroup} canManage={perms.canEdit && perms.scope === "all"} />

      <DataListBlock
        tableId="clientes-2-lista"
        title={t("book.listTitle")}
        noun={t("customers.noun")}
        gender="m"
        rows={sorted}
        columns={[...columns]}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} ${showContact ? `· ${row.phone}` : ""} · ${branchName(row.branchId)} · ${row.tags.join(" · ")}`}
        searchPlaceholder={t("customers.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        onActionsPlacementChange={setPlacement}
        recordActions={actions}
        emptyState={
          <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-text-muted">
            <p>{hasFilters(filters) ? t("book.emptyFiltered") : t("book.emptySearch")}</p>
            {hasFilters(filters) && (
              <Button size="sm" variant="outline" onClick={clearFilters}>
                {t("book.clearFilters")}
              </Button>
            )}
          </div>
        }
        renderListItem={(row, state) => (
          <ListItem
            leading={
              <span className="flex items-center gap-3">
                {state.checkbox}
                <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} />
              </span>
            }
            title={
              <button type="button" onClick={() => openPeek(row.id)} className="text-left font-semibold hover:underline">
                {row.name}
              </button>
            }
            description={[row.state.lastVisitAt ? formatAgo(row.state.lastVisitAt, formatRelativeTime) : t("book.neverVisited"), branchName(row.branchId)].join(" · ")}
            actions={
              <>
                <StageBadge stage={row.state.stage} />
                {row.state.condition && <ConditionBadge kind={row.state.condition.kind} />}
                {state.menu}
              </>
            }
            selected={state.selected}
          />
        )}
      />

      {placement === "rail" && (
        <ShellRailSlot>
          <DataListActionRail selectedCount={selected.size} onClearSelection={() => setSelected(new Set())} actions={actions} gender="m" isBlocked={creating || campaigning || dialog !== null || peekRow !== null} />
        </ShellRailSlot>
      )}

      <BookListDialogs
        dialog={dialog}
        branchId={branchId}
        onClose={() => {
          setDialog(null);
          setSelected(new Set());
        }}
      />
      {campaigning && <CampaignDrawer onClose={() => setCampaigning(false)} groupId={activeGroup?.id ?? null} filters={groupFilters} audienceLabel={activeGroup?.name ?? t("customers.groups.current", { count: filtered.length })} />}
      <BookPeek row={peekRow} onClose={() => openPeek(null)} nameOf={nameOf} showContact={showContact} showMoney={showMoney} formatMoney={formatMoney} />
      <CustomerFormDrawer
        open={creating}
        onOpenChange={setCreating}
        branchId={branchId}
        onCreated={(customer) => {
          void queryClient.invalidateQueries({ queryKey: bookKeys.all });
          navigate(`/clientes-2/${customer.id}`);
        }}
      />
    </div>
  );
}
