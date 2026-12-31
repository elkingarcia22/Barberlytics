import { ScreenActions } from "@/components/app-shell";
import { promoAnswerOf } from "./touches";
import { sharedBy } from "@/components/action-rail";
import * as React from "react";
import { Customers2Shell } from "./Customers2Shell";
import { useNavigate, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Cake } from "@/icons/glyphs/Cake";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { CalendarX } from "@/icons/glyphs/CalendarX";
import { HeartHandshake } from "@/icons/glyphs/HeartHandshake";
import { HeartPulse } from "@/icons/glyphs/HeartPulse";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { PartyPopper } from "@/icons/glyphs/PartyPopper";
import { Send } from "@/icons/glyphs/Send";
import { Trophy } from "@/icons/glyphs/Trophy";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { rowOpen } from "./rowOpen";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { DataListBlock, MetricSummary } from "@/components/blocks";
import { MetricDial, MetricRing } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { AttentionCenter, LoadingRegion, SkeletonAttentionCenter, SkeletonTable } from "@/components/feedback";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useBranchId } from "@/features/team/teamUtils";
import { CustomerFormDrawer } from "@/features/customers/CustomerFormDrawer";
import { CustomerGroupsBar } from "@/features/customers/CustomerGroupsBar";
import type { GroupFilters } from "@/features/customers/groupFilter";
import { CampaignDrawer } from "@/features/marketing/CampaignDrawer";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useCustomersQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, downloadCsv, formatAgo, maskPhone } from "@/features/customers/customersUtils";
import { reasonOf, CONDITIONS, CONDITION_KEYS, NO_FILTERS, PANEL_KEYS, PARAM, REASON_HINT_KEYS, REASON_KEYS, STAGES, STAGE_KEYS, DIR_PARAM, SORT_PARAM, nextSort, parseSort, sortRows, type BookSortKey, TODAY_REASONS, bookCsvRows, fromGroupFilters, toGroupFilters, countByCondition, countByExperience, countByMoment, countByReason, countByStage, hasFilters, matches, paramValue, parseFilters, rhythmLabel, shareOf, type BookFilters } from "./bookModel";
import { BookListDialogs, type BookListDialog } from "./BookListDialogs";
import { bookListActions } from "./bookListActions";
import { useFollowUpRulesAction } from "./useFollowUpRulesAction";
import { BookProfilePeek } from "./BookProfilePeek";
import { BookConditionsDrawer } from "./BookConditionsDrawer";
import { useBookConditionFields } from "./useBookConditionFields";
import { BookFiltersPanel } from "./BookFiltersPanel";
import { ConditionBadge, CountedOption, RelationshipBadge, StageBadge } from "./bookShared";
import { CONDITION_STYLE, useBarberNames } from "./bookStyle";
import { bookKeys, useBookQuery, useOpenMomentsQuery } from "./queries";
import type { BookConditionKind, BookResponse, BookRow, BookStage, ShopNumbers as BookShopNumbers } from "./types";

const PAGE_SIZE = 10;
/** El cliente abierto en el modal de su ficha: va en la URL para poder enlazarlo y recargar sin perderlo. */
const PEEK_PARAM = "ver";
/** Prefijo de una opción de barbero en el filtro de Relación. */
const BARBER_OPTION = "barber:";

const NEXT_DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const REASON_ICON = { slipping: CONDITION_STYLE.slipping.icon, late: CONDITION_STYLE.late.icon, noSecond: CONDITION_STYLE.learning.icon, lost: CONDITION_STYLE.lost.icon, unreliable: CalendarX, birthday: Cake, anniversary: PartyPopper, visitMilestone: Trophy, firstThanks: HeartHandshake, expiring: Hourglass } as const;
const REASON_TONE = { slipping: "warning", late: "warning", noSecond: "brand", lost: "negative", unreliable: "negative", birthday: "brand", anniversary: "brand", visitMilestone: "brand", firstThanks: "brand", expiring: "warning" } as const;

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
  const query = useBookQuery();
  return (
    <Customers2Shell tab="list" description={t("book.description")} ownsRulesAction>
      <QueryBoundary
        query={query}
        loading={<BookLoading />}
      >
        {(data) => <BookHome data={data} />}
      </QueryBoundary>
    </Customers2Shell>
  );
}

/** Las tres cifras de toda la barbería; nunca las cambian los filtros. Sin `shop` aún no llegan. */
function ShopNumbers({ shop }: { shop: BookShopNumbers | null }) {
  const t = useAppT();
  const { showMoney } = useCustomerPermissions();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const second = shop ? shareOf(shop.returned, shop.matureNew) : 0;
  const steady = shop ? shareOf(shop.steady, shop.withRhythm) : 0;
  return (
    <MetricSummary
      phone="none"
      label={t("book.shop.aria")}
      className="mb-section"
      loading={!shop}
      testId={shop ? "book-shop" : undefined}
      items={[
        {
          label: t("book.shop.second"),
          value: formatPercent(second),
          caption: shop ? t("book.shop.secondCaption", { returned: formatNumber(shop.returned), total: formatNumber(shop.matureNew) }) : undefined,
          hint: t("book.shop.secondHint"),
          tone: "brand",
          icon: "users",
          chart: <MetricRing value={second} ariaLabel={`${t("book.shop.second")}: ${formatPercent(second)}`} />,
        },
        showMoney && { label: t("book.shop.ltv"), value: formatMoney(shop?.avgLtv ?? 0), caption: shop ? t("book.shop.ltvCaption", { count: formatNumber(shop.visited) }) : undefined, hint: t("book.shop.ltvHint"), tone: "positive", icon: "chart" },
        {
          label: t("book.shop.steady"),
          value: formatPercent(steady),
          caption: shop ? t("book.shop.steadyCaption", { steady: formatNumber(shop.steady), total: formatNumber(shop.withRhythm) }) : undefined,
          hint: t("book.shop.steadyHint"),
          tone: "warning",
          icon: "calendar",
          chart: <MetricDial value={steady} ariaLabel={`${t("book.shop.steady")}: ${formatPercent(steady)}`} />,
        },
      ]}
    />
  );
}

/** La lista mientras llega: las cifras de la barbería con su título, «Por atender» cerrado y la tabla con su página de filas. */
function BookLoading() {
  return (
    <div className="flex min-w-0 flex-col" data-testid="book-loading">
      <ShopNumbers shop={null} />
      <SkeletonAttentionCenter className="mb-section" />
      <LoadingRegion>
        <SkeletonTable rows={PAGE_SIZE} columns={5} />
      </LoadingRegion>
    </div>
  );
}

function useBookColumns(showMoney: boolean, showContact: boolean): readonly TableColumnSpec[] {
  const t = useAppT();
  return React.useMemo(() => {
    /*
     * La primera vista responde «¿quién es, cómo va y cuándo vuelve?»: condición, próxima cita y última visita
     * van pegadas al nombre. Lo demás (sede, valor, ritmo, etiquetas) se enciende desde la configuración de la
     * tabla; las marcas (recuperado, nuevo para el barbero, restricciones) viven en el vistazo y la ficha.
     */
    const columns: TableColumnSpec[] = [
      { id: "select", label: t("column.selection"), fixed: true },
      { id: "customer", label: t("book.column.customer") },
      { id: "condition", label: t("book.column.condition") },
      { id: "next", label: t("book.column.next") },
      { id: "lastVisit", label: t("book.column.lastVisit") },
      { id: "stage", label: t("book.column.stage") },
      { id: "relationship", label: t("book.column.relationship") },
      { id: "visits", label: t("book.column.visits") },
      { id: "ltv", label: t("book.column.ltv"), hiddenByDefault: true },
      { id: "branch", label: t("book.column.branch"), hiddenByDefault: true },
      { id: "rhythm", label: t("book.column.rhythm"), hiddenByDefault: true },
      { id: "tags", label: t("book.column.tags"), hiddenByDefault: true },
      { id: "email", label: t("book.column.email"), hiddenByDefault: true },
    ];
    return columns.filter((column) => (column.id !== "ltv" || showMoney) && ((column.id !== "tags" && column.id !== "email") || showContact));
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
  // Con lo que se buscó sin encontrarlo, para no escribirlo otra vez.
  const [creating, setCreating] = React.useState<{ search: string } | null>(null);
  const [dialog, setDialog] = React.useState<BookListDialog | null>(null);
  const [campaigning, setCampaigning] = React.useState(false);
  const [conditioning, setConditioning] = React.useState(false);
  // WhatsApp a varios usa la ficha de Clientes (el mismo cliente): se piden para tenerla a mano.
  const legacy = useCustomersQuery();
  const access = useAccess();
  const manages = access.role === "owner" || access.role === "admin";
  const nameOf = useBarberNames(data.barbers);
  const { showContact, showMoney } = perms;

  // Los momentos abiertos (Fidelización) llegan aparte y se cruzan con la lista: solo el dueño y el administrador.
  const openMoments = useOpenMomentsQuery(manages);
  const rows = React.useMemo(() => {
    const moments = new Map((openMoments.data?.items ?? []).map((item) => [item.clientId, item.reason]));
    return moments.size === 0 ? data.items : data.items.map((row) => ({ ...row, moment: moments.get(row.id) ?? null }));
  }, [data.items, openMoments.data]);
  const filters = parseFilters(searchParams);
  const peekId = searchParams.get(PEEK_PARAM);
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
  const promoCounts = React.useMemo(() => ({ responds: reasonPool.filter((row) => promoAnswerOf(row.promo) === "responds").length, ignores: reasonPool.filter((row) => promoAnswerOf(row.promo) === "ignores").length }), [reasonPool]);
  const experienceCounts = React.useMemo(() => countByExperience(reasonPool), [reasonPool]);
  // Los momentos son de Fidelización: solo el dueño y el administrador los ven y filtran por ellos.
  const momentCounts = React.useMemo(() => (manages ? countByMoment(reasonPool) : null), [reasonPool, manages]);
  const branchIds = React.useMemo(() => [...new Set(rows.map((row) => row.branchId))].sort((a, b) => branchName(a).localeCompare(branchName(b), "es")), [rows]);

  const conditionFields = useBookConditionFields({ rows, barbers: data.barbers, showMoney, showContact });
  const columns = useBookColumns(showMoney, showContact);
  /*
   * La columna Relación filtra por «de la barbería», «del barbero» (cualquiera) o un barbero en concreto
   * (`barber:<id>`, que escribe relación y barbero a la vez). El barbero que solo ve lo suyo no elige barbero.
   */
  const earnedBarbers = perms.scope === "all" ? data.barbers.filter((barber) => rows.some((row) => row.state.relationship.barberId === barber.id)) : [];
  const relationshipOptions = ["shop", "barber", ...earnedBarbers.map((barber) => `${BARBER_OPTION}${barber.id}`)];
  const relationshipCounts = new Map<string, number>();
  for (const row of rows) {
    const key = row.state.relationship.kind === "barber" ? "barber" : "shop";
    relationshipCounts.set(key, (relationshipCounts.get(key) ?? 0) + 1);
    if (row.state.relationship.kind === "barber" && row.state.relationship.barberId) relationshipCounts.set(`${BARBER_OPTION}${row.state.relationship.barberId}`, (relationshipCounts.get(`${BARBER_OPTION}${row.state.relationship.barberId}`) ?? 0) + 1);
  }
  const relationshipValue = filters.relationship === "barber" && filters.barber ? `${BARBER_OPTION}${filters.barber}` : filters.relationship;
  const relationshipOptionLabel = (value: string) =>
    value.startsWith(BARBER_OPTION) ? t("book.relationship.barber", { name: (nameOf(value.slice(BARBER_OPTION.length)) ?? "").split(" ")[0] }) : relationshipLabel(value as "shop" | "barber");
  const pickRelationship = (value: string | null) => {
    const barber = value?.startsWith(BARBER_OPTION) ? value.slice(BARBER_OPTION.length) : null;
    const relationship = barber ? "barber" : (value as "shop" | "barber" | null);
    setParams({ [PARAM.relationship]: paramValue("relationship", relationship), [PARAM.barber]: barber });
    setSelected(new Set());
  };
  const relationshipLabel = (value: "shop" | "barber") => (value === "shop" ? t("book.relationship.shop") : t("book.filter.barberOwned"));
  const formatCount = (value: number) => formatNumber(value);
  const cells: TableColumnCells<BookRow> = {
    customer: {
      head: <SortOnlyHeader label={t("book.column.customer")} {...sortProps("customer")} />,
      cell: (row) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} />
          <span className="flex min-w-0 flex-col items-start">
            <span className="flex items-center gap-inline">
              <button type="button" onClick={() => openPeek(row.id)} aria-label={t("book.openProfile", { name: row.name })} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {row.name}
              </button>
              {showContact && perms.canSeeNotes && row.medicalNotes > 0 && (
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
            {showContact && <span className="text-ui tabular-nums text-text-muted">{maskPhone(row.phone)}</span>}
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
      head: (
        <FilterSortHeader
          single
          label={t("book.column.relationship")}
          options={relationshipOptions}
          selected={new Set([relationshipValue].filter((value): value is string => value !== null))}
          optionLabel={(value) => <CountedOption label={relationshipOptionLabel(value)} count={formatCount(relationshipCounts.get(value) ?? 0)} />}
          onToggleFilter={(value) => pickRelationship(value === relationshipValue ? null : value)}
          onClearFilter={() => pickRelationship(null)}
          {...sortProps("relationship")}
        />
      ),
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
      cell: (row) => (row.state.condition ? <ConditionBadge kind={row.state.condition.kind} /> : <span className="text-text-muted">—</span>),
    },
    next: {
      head: <SortOnlyHeader label={t("book.column.next")} {...sortProps("next")} />,
      cell: (row) =>
        row.state.nextAppointment ? (
          <span className="text-text-primary">{formatDate(new Date(row.state.nextAppointment.start), NEXT_DATE)}</span>
        ) : (
          <span className="text-text-muted">{t("book.noNext")}</span>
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
      // La sede se filtra en el panel: su columna viene apagada y un filtro escondido no se encontraría.
      head: <SortOnlyHeader label={t("book.column.branch")} {...sortProps("branch")} />,
      cell: (row) => branchName(row.branchId), cellClassName: "text-text-secondary" },
    ltv: { head: <SortOnlyHeader align="right" label={t("book.column.ltv")} {...sortProps("ltv")} />, headClassName: "text-right", cell: (row) => (row.ltv === 0 ? <span className="text-text-muted">—</span> : formatMoney(row.ltv)), cellClassName: "text-right tabular-nums font-medium text-text-primary" },
    email: { head: t("book.column.email"), cell: (row) => row.email || "—", cellClassName: "text-text-secondary" },
    tags: { head: t("book.column.tags"), cell: (row) => row.tags.join(", ") || "—", cellClassName: "text-text-secondary" },
  };

  const single = selected.size === 1 ? rows.find((row) => row.id === [...selected][0]) : undefined;
  /* Se descarga lo que se ve: los mismos filtros y el mismo recorte por rol que la pantalla. */
  const exportList = () => {
    const csv = bookCsvRows(t, sorted, nameOf, { showContact, showMoney });
    downloadCsv(`clientes-${new Date().toISOString().slice(0, 10)}.csv`, csv.header, csv.rows);
    toast.success(t("customers.export.done"), { description: t("customers.export.doneHint", { count: csv.rows.length }) });
  };
  /* Con varios marcados solo sale lo que comparten: WhatsApp si todos tienen celular y ninguno está bloqueado. */
  const picked = rows.filter((row) => selected.has(row.id));
  const allReachable = sharedBy(picked, (row) => row.phone !== "" && !row.restrictions.includes("blocked"));
  const legacyOf = (ids: ReadonlySet<string>) => (legacy.data?.items ?? []).filter((customer) => ids.has(customer.id));
  const rulesAction = useFollowUpRulesAction();
  const listActions = bookListActions(
    t,
    {
      create: () => setCreating({ search: "" }),
      importList: () => setDialog({ kind: "import" }),
      exportList,
      open: () => single && openPeek(single.id),
      book: () => single && navigate(`/calendario?cliente=${single.id}`),
      note: () => single && setDialog({ kind: "note", row: single }),
      block: () => single && setDialog({ kind: "block", row: single }),
      remove: () => single && setDialog({ kind: "delete", row: single }),
      whatsapp: showContact && legacy.data && allReachable ? () => setDialog({ kind: "whatsapp", customers: legacyOf(selected) }) : undefined,
      tag: perms.canEdit && perms.scope === "all" ? () => setDialog({ kind: "tag", ids: [...selected] }) : undefined,
      campaign: manages ? () => setCampaigning(true) : undefined,
      campaigns: manages ? () => navigate("/fidelizacion/campanas") : undefined,
      privacyRequests: perms.canLogPrivacy ? () => setDialog({ kind: "privacy" }) : undefined,
    },
    single ? { blocked: single.restrictions.includes("blocked") } : undefined,
    perms
  );
  const compact = useCompactViewport();
  const actions = rulesAction ? [...listActions, rulesAction] : listActions;

  return (
    <div className="flex min-w-0 flex-col">
      <ShopNumbers shop={data.shop} />

      {/* En el celular, quién necesita algo hoy va primero: es lo que se hace, no lo que se lee. */}
      <AttentionCenter
        className="mb-section shrink-0 max-lg:order-first"
        label={t("book.today.aria")}
        calmTitle={t("book.today.calmTitle")}
        calmDetail={t("book.today.calmDetail")}
        topics={TODAY_REASONS.map((reason) => ({
          id: reason,
          icon: REASON_ICON[reason],
          label: t(REASON_KEYS[reason]),
          hint: t(REASON_HINT_KEYS[reason]),
          count: reasons[reason],
          tone: REASON_TONE[reason],
          action: { label: t("book.fu.go"), icon: <Send />, onSelect: () => navigate(`/clientes/seguimiento?motivo=${reason}`) },
          cases: reasonPool
            .filter((row) => reasonOf(row) === reason)
            .map((row) => ({
              id: row.id,
              title: row.name,
              leading: <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} size="sm" />,
              description: [
                row.state.condition ? t(CONDITION_KEYS[row.state.condition.kind]) : null,
                row.state.lastVisitAt ? t("book.attention.lastVisit", { ago: formatAgo(row.state.lastVisitAt, formatRelativeTime) }) : t("book.neverVisited"),
                nameOf(row.state.relationship.barberId),
              ]
                .filter(Boolean)
                .join(" · "),
              action: row.restrictions.includes("blocked") ? undefined : { label: t("customers.action.book"), icon: <CalendarPlus />, onSelect: () => navigate(`/calendario?cliente=${row.id}`) },
              onView: () => openPeek(row.id),
            })),
        }))}
        data-testid="book-attention"
      />

      <CustomerGroupsBar list="book" testId="book-groups" filters={groupFilters} onApply={applyGroup} canManage={perms.canEdit && perms.scope === "all"} />

      <DataListBlock
        tableId="clientes-2-lista-v2"
        hostsScreenActions
        title={t("book.listTitle")}
        noun={t("customers.noun")}
        gender="m"
        rows={sorted}
        columns={[...columns]}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} ${showContact ? `· ${row.phone} · ${row.email}` : ""} · ${branchName(row.branchId)} · ${row.tags.join(" · ")}`}
        searchPlaceholder={t("customers.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        recordActions={actions}
        filters={<BookFiltersPanel filters={filters} onFilter={setFilter} onClear={() => setParams(Object.fromEntries(PANEL_KEYS.map((key) => [PARAM[key], null])))} branchIds={branchIds} wonBackCount={wonBackCount} promoCounts={promoCounts} experienceCounts={experienceCounts} momentCounts={momentCounts} formatCount={formatCount} conditionFields={conditionFields} onOpenConditions={() => setConditioning(true)} />}
        noMatch={{ title: hasFilters(filters) ? t("book.emptyFiltered") : t("book.emptySearch"), onClear: hasFilters(filters) ? clearFilters : undefined, clearLabel: t("book.clearFilters"), action: perms.canCreate ? (query) => query && <Button size="sm" onClick={() => setCreating({ search: query })} data-testid="book-create-searched">{t("customers.action.create")}</Button> : undefined }}
        renderListItem={(row, state) => (
          <ListItem
            leading={
              <span className="flex items-center gap-3">
                {state.checkbox}
                <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} />
              </span>
            }
            {...rowOpen({ compact, selecting: Boolean(state.checkbox), name: row.name, open: () => openPeek(row.id), className: "font-semibold" })}
            description={[row.state.lastVisitAt ? formatAgo(row.state.lastVisitAt, formatRelativeTime) : t("book.neverVisited"), compact ? null : branchName(row.branchId)].filter(Boolean).join(" · ")}
            footer={branchName(row.branchId)}
            badge={
              <>
                <StageBadge stage={row.state.stage} />
                {row.state.condition && <ConditionBadge kind={row.state.condition.kind} />}
              </>
            }
            actions={state.menu}
            selected={state.selected}
          />
        )}
      />

              <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={() => setSelected(new Set())} actions={actions} gender="m" isBlocked={creating !== null || campaigning || conditioning || dialog !== null || peekId !== null} />

      {conditioning && <BookConditionsDrawer value={filters.conditions} fields={conditionFields} rows={rows.filter((row) => matches(row, { ...filters, conditions: null }))} onApply={(conditions) => setFilter("conditions", conditions)} onClose={() => setConditioning(false)} />}
      <BookListDialogs
        dialog={dialog}
        branchId={branchId}
        onClose={() => setDialog(null)}
        onDone={() => setSelected(new Set())}
      />
      {campaigning && <CampaignDrawer onClose={() => setCampaigning(false)} initialSelected={[...selected]} initialCriteria={{ ...filters, followUp: null }} />}
      <BookProfilePeek ids={sorted.map((row) => row.id)} openId={peekId} onOpenChange={openPeek} />
      <CustomerFormDrawer
        open={creating !== null}
        onOpenChange={(open) => !open && setCreating(null)}
        search={creating?.search}
        branchId={branchId}
        onCreated={(customer) => {
          void queryClient.invalidateQueries({ queryKey: bookKeys.all });
          navigate(`/clientes/${customer.id}`);
        }}
      />
    </div>
  );
}
