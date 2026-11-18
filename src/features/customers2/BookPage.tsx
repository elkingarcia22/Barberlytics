import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Cake, CalendarX, CheckCircle2, HeartPulse, Send, TriangleAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot, ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail } from "@/components/action-rail";
import { DataListBlock } from "@/components/blocks";
import { MetricCard, MetricDial, MetricRing, getChartTheme } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import type { TableActionsPlacement, TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { AttentionAction, AttentionStrip } from "@/components/feedback";
import { Breadcrumbs } from "@/components/navigation";
import { OptionTile } from "@/components/selection";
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
import { CONDITIONS, CONDITION_KEYS, NO_FILTERS, PARAM, REASON_HINT_KEYS, REASON_KEYS, STAGES, STAGE_HINT_KEYS, STAGE_KEYS, TODAY_REASONS, UNKNOWN_SOURCE, barberOf, bookCsvRows, fromGroupFilters, toGroupFilters, countByReason, countByStage, hasFilters, matches, paramValue, parseFilters, rhythmLabel, shareOf, tagCountsOf, type BookFilters, type TodayReason } from "./bookModel";
import { BookListDialogs, type BookListDialog } from "./BookListDialogs";
import { bookListActions } from "./bookListActions";
import { BookPeek } from "./BookPeek";
import { ConditionBadge, RelationshipBadge, StageBadge, StateMarks } from "./bookShared";
import { CONDITION_STYLE, useBarberNames } from "./bookStyle";
import { bookKeys, useBookQuery } from "./queries";
import type { BookResponse, BookRow, BookStage } from "./types";

const PAGE_SIZE = 10;
/* En el móvil las etapas son una fila que se desliza; desde `sm`, una rejilla con todas a la vista. */
const TILE_CLASS = "w-44 shrink-0 sm:w-auto";
const ALL = "todos";
/** El valor del filtro que no filtra (Radix no admite la cadena vacía). */
const ANY = "any";
const PEEK_PARAM = "ver";
/** Cuántas etiquetas se ven como filtro; las demás se buscan escribiendo. */
const MAX_TAGS = 12;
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
  // La franja cuenta sobre la etapa elegida, igual que la lista; las cifras de arriba, no.
  const reasonPool = React.useMemo(() => rows.filter((row) => matches(row, { ...NO_FILTERS, stage: filters.stage })), [rows, filters.stage]);
  const reasons = React.useMemo(() => countByReason(reasonPool), [reasonPool]);
  const pending = TODAY_REASONS.reduce((sum, reason) => sum + reasons[reason], 0);
  const tags = React.useMemo(() => tagCountsOf(rows.filter((row) => matches(row, { ...NO_FILTERS, stage: filters.stage }))), [rows, filters.stage]);
  const barbers = React.useMemo(() => data.barbers.filter((barber) => rows.some((row) => barberOf(row) === barber.id)), [data.barbers, rows]);

  const columns = useBookColumns(showMoney, showContact);
  const formatCount = (value: number) => formatNumber(value);
  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const cells: TableColumnCells<BookRow> = {
    customer: {
      head: t("book.column.customer"),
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
    stage: { head: t("book.column.stage"), cell: (row) => <StageBadge stage={row.state.stage} /> },
    relationship: { head: t("book.column.relationship"), cell: (row) => <RelationshipBadge row={row} nameOf={nameOf} /> },
    condition: {
      head: t("book.column.condition"),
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
    visits: { head: t("book.column.visits"), headClassName: "text-right", cell: (row) => formatCount(row.state.completedVisits), cellClassName: "text-right tabular-nums" },
    lastVisit: {
      head: t("book.column.lastVisit"),
      cell: (row) => (row.state.lastVisitAt === null ? <span className="text-text-muted">{t("book.neverVisited")}</span> : <span className="text-text-secondary">{formatAgo(row.state.lastVisitAt, formatRelativeTime)}</span>),
    },
    rhythm: {
      head: t("book.column.rhythm"),
      cell: (row) => {
        if (row.state.rhythmDays === null) return <span className="text-text-muted">{t("book.rhythm.none")}</span>;
        const label = rhythmLabel(row.state.rhythmDays);
        return t(label.key, { count: label.count });
      },
      cellClassName: "text-text-secondary",
    },
    branch: { head: t("book.column.branch"), cell: (row) => branchName(row.branchId), cellClassName: "text-text-secondary" },
    ltv: { head: t("book.column.ltv"), headClassName: "text-right", cell: (row) => (row.ltv === 0 ? <span className="text-text-muted">—</span> : formatMoney(row.ltv)), cellClassName: "text-right tabular-nums font-medium text-text-primary" },
    tags: { head: t("book.column.tags"), cell: (row) => row.tags.join(", ") || "—", cellClassName: "text-text-secondary" },
  };

  const single = selected.size === 1 ? rows.find((row) => row.id === [...selected][0]) : undefined;
  /* Se descarga lo que se ve: los mismos filtros y el mismo recorte por rol que la pantalla. */
  const exportList = () => {
    const csv = bookCsvRows(t, filtered, nameOf, { showContact, showMoney });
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

  const pickStage = (value: string) => setFilter("stage", value === ALL ? null : (value as BookStage));
  const pickReason = (reason: TodayReason) => setFilter("reason", filters.reason === reason ? null : reason);
  const stageHint = filters.stage === null ? t("book.stage.allHint") : t(STAGE_HINT_KEYS[filters.stage]);
  const visibleStages = STAGES.filter((stage) => stage !== "none" || counts.none > 0);
  const shop = data.shop;
  const scope = perms.scope === "all" ? t("book.shop.scope") : t("book.shop.scopeOwn");
  const second = shareOf(shop.returned, shop.matureNew);
  const steady = shareOf(shop.steady, shop.withRhythm);

  return (
    <div className="flex min-w-0 flex-col">
      <section aria-label={t("book.stages")} className="mb-section shrink-0">
        <div className="mb-stack flex flex-wrap items-baseline gap-x-2">
          <h2 className="shrink-0 text-sm font-semibold text-text-secondary">{t("book.stages")}</h2>
          <p className="min-w-0 text-xs text-text-muted" data-testid="book-stage-hint">
            {stageHint} {t("book.stagesHint")}
          </p>
        </div>
        <div role="radiogroup" aria-label={t("book.stages")} className="-mx-1 flex gap-stack overflow-x-auto px-1 pb-1 [scrollbar-width:thin] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:p-0 xl:grid-cols-6">
          <OptionTile compact className={TILE_CLASS} option={{ value: ALL, label: t("book.stage.all"), badge: formatCount(rows.length), icon: Users }} selected={filters.stage === null} onSelect={pickStage} />
          {visibleStages.map((stage) => (
            <OptionTile key={stage} compact className={TILE_CLASS} option={{ value: stage, label: t(STAGE_KEYS[stage]), badge: formatCount(counts[stage]) }} selected={filters.stage === stage} onSelect={pickStage} />
          ))}
        </div>
      </section>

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
      <div className="mb-section flex shrink-0 flex-col gap-2 max-sm:order-first">
      <AttentionStrip
        className="shrink-0"
        label={t("book.today.aria")}
        tone={pending === 0 ? "positive" : "warning"}
        icon={pending === 0 ? CheckCircle2 : TriangleAlert}
        title={pending === 0 ? t("book.today.calmTitle") : t("book.today.title", { count: formatCount(pending) })}
        detail={pending === 0 ? t("book.today.calmDetail") : t("book.today.detail")}
      >
        {TODAY_REASONS.map((reason) =>
          reasons[reason] === 0 && filters.reason !== reason ? null : <AttentionAction key={reason} icon={REASON_ICON[reason]} label={t(REASON_KEYS[reason])} hint={t(REASON_HINT_KEYS[reason])} value={reasons[reason]} tone={REASON_TONE[reason]} active={filters.reason === reason} onClick={() => pickReason(reason)} />
        )}
      </AttentionStrip>
        {pending > 0 && (
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={() => navigate(`/clientes-2/seguimiento${filters.reason ? `?motivo=${filters.reason}` : ""}`)} data-testid="book-go-follow-ups">
              <Send /> {t("book.fu.go")}
            </Button>
          </div>
        )}
      </div>

      <CustomerGroupsBar list="book" testId="book-groups" filters={groupFilters} onApply={applyGroup} canManage={perms.canEdit && perms.scope === "all"} />

      <div role="group" aria-label={t("book.filter.aria")} className="mb-stack flex shrink-0 flex-wrap items-center gap-2" data-testid="book-filters">
        <Select value={filters.relationship ?? ANY} onValueChange={(value) => setFilter("relationship", value === ANY ? null : (value as "shop" | "barber"))}>
          <SelectTrigger size="sm" className="w-auto min-w-40" aria-label={t("book.column.relationship")} data-testid="book-filter-relationship">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{t("book.filter.anyRelationship")}</SelectItem>
            <SelectItem value="shop">{t("book.relationship.shop")}</SelectItem>
            <SelectItem value="barber">{t("book.filter.barberOwned")}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.condition ?? ANY} onValueChange={(value) => setFilter("condition", value === ANY ? null : (value as BookFilters["condition"]))}>
          <SelectTrigger size="sm" className="w-auto min-w-40" aria-label={t("book.column.condition")} data-testid="book-filter-condition">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{t("book.filter.anyCondition")}</SelectItem>
            {CONDITIONS.map((kind) => (
              <SelectItem key={kind} value={kind}>
                {t(CONDITION_KEYS[kind])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
        {hasFilters(filters) && (
          <Button size="sm" variant="ghost" onClick={clearFilters}>
            {t("book.clearFilters")}
          </Button>
        )}
      </div>

      {tags.length > 0 && (
        <div role="group" aria-label={t("customers.tags.filter")} className="mb-stack flex shrink-0 flex-wrap items-center gap-1.5" data-testid="book-tag-filter">
          <span className="mr-1 text-xs font-medium text-text-muted">{t("customers.tags.filter")}</span>
          {tags.slice(0, MAX_TAGS).map(([tag, count]) => (
            <Button key={tag} size="xs" variant={filters.tag === tag ? "default" : "outline"} aria-pressed={filters.tag === tag} onClick={() => setFilter("tag", filters.tag === tag ? null : tag)}>
              {tag} <span className="tabular-nums opacity-70">{formatCount(count)}</span>
            </Button>
          ))}
        </div>
      )}

      <DataListBlock
        tableId="clientes-2-lista"
        title={t("book.listTitle")}
        noun={t("customers.noun")}
        gender="m"
        rows={filtered}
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
