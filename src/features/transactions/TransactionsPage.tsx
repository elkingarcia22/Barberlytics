import * as React from "react";
import { BookOpenText } from "@/icons/glyphs/BookOpenText";
import { Download } from "@/icons/glyphs/Download";
import { LayoutGrid } from "@/icons/glyphs/LayoutGrid";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { Lock } from "@/icons/glyphs/Lock";
import { RefreshCw } from "@/icons/glyphs/RefreshCw";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { DataListBlock, type FilterTile, FilterTiles, MetricRow, type MetricRowItem, ModuleShell, PageActions } from "@/components/blocks";
import { MetricRing } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import { PeriodNavigator } from "@/components/date";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { UnpaidAccountsStrip } from "./UnpaidAccountsStrip";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useAccess } from "@/features/access";
import { maskPhone } from "@/features/customers/customersUtils";
import { useBranchId } from "@/features/team/teamUtils";
import { AccountDrawer } from "./AccountDrawer";
import { RegisterCloseDrawer } from "./RegisterCloseDrawer";
import { LedgerDrawer } from "./LedgerDrawer";
import { accountsFor, showsPeriodTotals } from "./transactionsAccess";
import { useTransactionsQuery } from "./queries";
import { countByStatus, describeLines, summarize } from "./accountSummary";
import { transactionCells, transactionColumns } from "./transactionsHome";
import { AccountLines, AccountStatusBadge } from "./transactionsShared";
import { STATUS_STYLE } from "./transactionsStyle";
import { ACCOUNT_STATUS_HINT_KEYS, ACCOUNT_STATUS_KEYS, METHOD_KEYS, accountStatusSchema, type Account, type AccountStatus } from "./types";
import { downloadCsv, toCsv } from "@/lib/csv";
import type { AppMessageKey } from "@/app/i18n/types";
import { TransactionsFilterPanel, TransactionsFilterSelects } from "./TransactionsFilters";
import { ALL, useTransactionsFilters } from "./useTransactionsFilters";

/** Las columnas del CSV: todo lo que el contador necesita para cuadrar. */
const CSV_COLUMNS: readonly AppMessageKey[] = [
  "transactions.csv.date",
  "transactions.csv.invoice",
  "transactions.column.client",
  "transactions.column.attended",
  "transactions.csv.status",
  "transactions.detail.subtotal",
  "transactions.csv.discount",
  "transactions.detail.tax",
  "transactions.column.total",
  "transactions.column.tip",
  "transactions.csv.prepaid",
  "transactions.column.collected",
  "transactions.csv.refunded",
  "transactions.detail.balance",
  "transactions.column.method",
];

const PAGE_SIZE = 15;
/* Filas de skeleton de la lista: las que caben a la vista, no la página entera. */
const LOADING_ROWS = 8;

/** Las cuatro tarjetas del periodo, para que su skeleton lleve los mismos títulos. */
const totalSlots = (t: ReturnType<typeof useAppT>): MetricRowItem[] => [
  { label: t("transactions.summary.billed"), tone: "brand", icon: "chart" },
  { label: t("transactions.summary.collected"), tone: "positive", icon: "success" },
  { label: t("transactions.summary.receivable"), tone: "warning", icon: "clock" },
  { label: t("transactions.summary.tips"), tone: "brand", icon: "award" },
];

/** Los estados como fichas: «Todas» y uno por estado. Sin cuentas aún, solo su nombre. */
const statusTiles = (t: ReturnType<typeof useAppT>, total?: number, counts?: Readonly<Record<AccountStatus, number>>): FilterTile[] => [
  { value: ALL, label: t("transactions.status.all"), count: total, icon: LayoutGrid },
  ...accountStatusSchema.options.map((id) => ({ value: id, label: t(ACCOUNT_STATUS_KEYS[id]), count: counts?.[id], icon: STATUS_STYLE[id].icon })),
];

/** Transacciones mientras llegan: las tarjetas del periodo, los estados (con su nombre) y la lista de cuentas. */
function TransactionsSkeleton({ showTotals }: { showTotals: boolean }) {
  const t = useAppT();
  return (
    <div className="flex flex-col" data-testid="transactions-loading">
      {showTotals && <MetricRow loading className="mb-section" label={t("transactions.summaryAria")} items={totalSlots(t)} />}
      <FilterTiles loading className="mb-section" title={t("transactions.statusTitle")} label={t("transactions.statusAria")} items={statusTiles(t)} value={ALL} onChange={() => undefined} />
      <LoadingRegion label={t("transactions.listTitle")} className="flex flex-col">
        <SkeletonTable rows={LOADING_ROWS} columns={6} />
      </LoadingRegion>
    </div>
  );
}
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const DATE_TIME: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" };

/**
 * Las transacciones: las cuentas de un periodo, con lo que se facturó, lo
 * que ya entró y lo que falta por cobrar.
 *
 * Es una pantalla de consulta —aquí no se cobra ni se anula; eso pasa en el
 * calendario—, así que no lleva barra de acciones. El periodo se mueve con
 * el mismo navegador que Métricas, los estados son fichas con su recuento y
 * el detalle de una cuenta se abre en un panel. Todo vive en la URL.
 *
 * Según el rol (docs/roles/02-metricas-caja-nomina.md): el barbero de renta
 * ve solo sus cuentas (las que atendió; sin ventas de mostrador) y recepción
 * ve las cuentas sin los totales del periodo. Devolver un pago va con
 * `transactions`·edit; el cierre de caja del día, con quien ve todas las cuentas.
 */
export function TransactionsPage() {
  const t = useAppT();
  const { current } = useLocale();
  const branchId = useBranchId();
  const filters = useTransactionsFilters();
  const compact = useCompactViewport();
  const query = useTransactionsQuery({ branchId, from: filters.from, to: filters.to });
  // Los barberos con cuentas en el periodo, para el filtro.
  const barberOptions = React.useMemo(() => {
    const names = new Map<string, string>();
    for (const item of query.data?.items ?? []) if (item.barberId && item.barber) names.set(item.barberId, item.barber);
    return [...names].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [query.data]);
  const access = useAccess();
  const [registerOpen, setRegisterOpen] = React.useState(false);
  const [ledgerOpen, setLedgerOpen] = React.useState(false);
  // El libro de pagos es de la caja (dueño, administración, recepción) y del barbero de renta (sus cuentas).
  const canSeeLedger = access.scope === "all" || access.role === "barbero-renta";
  const formatMoney = useMoney();
  // El cierre es de un día: en la vista de día, para quien ve todas las cuentas (dueño, administración, recepción).
  const canCloseRegister = access.scope === "all" && filters.granularity === "day";
  const description = access.scope === "own" ? t("transactions.descriptionOwn") : showsPeriodTotals(access) ? t("transactions.description") : t("transactions.descriptionNoTotals");

  return (
    <ModuleShell
      breadcrumbs={[t("transactions.title")]}
      title={t("transactions.title")}
      description={description}
      phoneDescription={access.scope === "own" ? description : false}
      actions={
        <PageActions
          actions={[
            ...(canSeeLedger ? [{ id: "ledger", label: t("transactions.ledger.action"), icon: <BookOpenText />, onSelect: () => setLedgerOpen(true), testId: "transactions-ledger" }] : []),
            ...(canCloseRegister ? [{ id: "register", label: t("transactions.register.action"), icon: <Lock />, onSelect: () => setRegisterOpen(true), testId: "transactions-register" }] : []),
            { id: "refresh", label: t("transactions.refresh"), icon: query.isFetching ? <Loader2 className="animate-spin" /> : <RefreshCw />, disabled: query.isFetching, onSelect: () => void query.refetch(), testId: "transactions-refresh" },
          ]}
        />
      }
    >
      <UnpaidAccountsStrip branchId={branchId} formatMoney={formatMoney} onOpen={filters.showUnpaid} />

      <div className="mb-section flex shrink-0 flex-wrap items-center justify-between gap-stack" role="group" aria-label={t("transactions.filtersAria")}>
        <PeriodNavigator
          granularity={filters.granularity}
          onGranularityChange={filters.setGranularity}
          date={filters.date}
          onDateChange={filters.setDate}
          locale={current.intl}
          labels={{
            day: t("metrics.period.day"),
            week: t("metrics.period.week"),
            month: t("metrics.period.month"),
            today: t("metrics.period.today"),
            previous: t("metrics.period.previous"),
            next: t("metrics.period.next"),
            aria: t("metrics.period.aria"),
          }}
        />
        {!compact && <TransactionsFilterSelects filters={filters} barbers={barberOptions} />}
      </div>

      <QueryBoundary
        query={query}
        loading={<TransactionsSkeleton showTotals={showsPeriodTotals(access)} />}
      >
        {(data) => <TransactionsHome accounts={accountsFor(access, data.items)} showTotals={showsPeriodTotals(access)} filters={filters} fetching={query.isFetching} canRefund={access.can("transactions", "edit")} barbers={barberOptions} />}
      </QueryBoundary>
      {canSeeLedger && <LedgerDrawer open={ledgerOpen} onOpenChange={setLedgerOpen} branchId={branchId} from={filters.from} to={filters.to} formatMoney={formatMoney} />}
      {canCloseRegister && <RegisterCloseDrawer open={registerOpen} onOpenChange={setRegisterOpen} branchId={branchId} date={filters.from} formatMoney={formatMoney} />}
    </ModuleShell>
  );
}

interface TransactionsHomeProps {
  accounts: readonly Account[];
  /** Las tarjetas de Facturado, Cobrado, Por cobrar y Propinas. */
  showTotals: boolean;
  filters: ReturnType<typeof useTransactionsFilters>;
  fetching: boolean;
  /** Quien puede devolver un pago (Transacciones · editar). */
  canRefund: boolean;
  /** Los barberos con cuentas en el periodo, para el filtro. */
  barbers: readonly { id: string; name: string }[];
}

function TransactionsHome({ accounts, showTotals, filters, fetching, canRefund, barbers }: TransactionsHomeProps) {
  const t = useAppT();
  const { formatNumber, formatDate } = useLocale();
  const formatMoney = useMoney();
  const compact = useCompactViewport();
  const { status, appointment, barber, method, accountId, openAccount } = filters;

  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const summary = React.useMemo(() => summarize(accounts), [accounts]);
  const counts = React.useMemo(() => countByStatus(accounts), [accounts]);
  const filtered = React.useMemo(
    () => accounts.filter((account) => (status === ALL || account.status === status) && (appointment === ALL || account.appointmentStatus === appointment) && (barber === ALL || account.barberId === barber) && (method === ALL || account.method === method)),
    [accounts, status, appointment, barber, method]
  );
  const opened = React.useMemo(() => accounts.find((account) => account.id === accountId) ?? null, [accounts, accountId]);

  const columns = React.useMemo(() => transactionColumns(t), [t]);
  const cells = React.useMemo(() => transactionCells(t, { formatMoney, formatDate, onOpen: (account) => openAccount(account.id), showTotals }), [t, formatMoney, formatDate, openAccount, showTotals]);

  // Lo que se ve (periodo y filtros), para el contador o la hoja de cálculo.
  const download = () =>
    downloadCsv(
      `transacciones-${filters.from}-${filters.to}.csv`,
      toCsv(
        CSV_COLUMNS.map((key) => t(key)),
        filtered.map((row) => [row.date, row.invoice ?? "", row.client?.name ?? t("transactions.counterSale"), row.barber ?? "", t(ACCOUNT_STATUS_KEYS[row.status]), row.subtotal, row.discount ?? 0, row.tax, row.total, row.tip, row.prepaid ?? 0, row.collected, row.refunded, row.balance, row.method ? t(METHOD_KEYS[row.method]) : ""])
      )
    );

  const statusHint = status === ALL ? t("transactions.status.allHint") : t(ACCOUNT_STATUS_HINT_KEYS[status]);
  const hasFilter = status !== ALL || appointment !== ALL || barber !== ALL || method !== ALL;

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", fetching && "opacity-80 transition-opacity motion-reduce:transition-none")}>
      {showTotals && (
        <React.Suspense fallback={<MetricRow loading className="mb-section" label={t("transactions.summaryAria")} items={totalSlots(t)} />}>
          <MetricRow
            className="mb-section"
            label={t("transactions.summaryAria")}
            items={[
              { label: t("transactions.summary.billed"), value: formatMoney(summary.billed), caption: t("transactions.summary.accounts", { count: summary.billedCount }), hint: t("transactions.summary.billedHint"), tone: "brand", icon: "chart" },
              { label: t("transactions.summary.collected"), value: formatMoney(summary.collected), caption: t("transactions.summary.collectedCaption", { rate: formatPercent(summary.collectedRate) }), hint: t("transactions.summary.collectedHint"), tone: "positive", icon: "success", chart: <MetricRing value={summary.collectedRate} ariaLabel={`${t("transactions.summary.collected")}: ${formatPercent(summary.collectedRate)}`} /> },
              { label: t("transactions.summary.receivable"), value: formatMoney(summary.receivable), caption: t("transactions.summary.openAccounts", { count: summary.openCount }), hint: t("transactions.summary.receivableHint"), tone: "warning", icon: "clock" },
              { label: t("transactions.summary.tips"), value: formatMoney(summary.tips), caption: summary.refundedCount === 0 ? t("transactions.summary.noRefunds") : t("transactions.summary.refunded", { amount: formatMoney(summary.refunded), count: summary.refundedCount }), hint: t("transactions.summary.tipsHint"), tone: "brand", icon: "award" },
            ]}
          />
        </React.Suspense>
      )}

      <FilterTiles
        className="mb-section"
        title={t("transactions.statusTitle")}
        label={t("transactions.statusAria")}
        hint={statusHint}
        actions={<PageActions actions={[{ id: "download", label: t("transactions.download"), icon: <Download />, disabled: filtered.length === 0, onSelect: download, testId: "transactions-download" }]} />}
        items={statusTiles(t, accounts.length, counts)}
        value={status}
        onChange={filters.setStatus}
        testId="transactions-status"
      />

      <DataListBlock
        tableId="transacciones-cuentas"
        title={t("transactions.listTitle")}
        noun={t("transactions.noun")}
        gender="f"
        rows={filtered}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.client?.name ?? t("transactions.counterSale")}
        searchBy={(row) => `${row.client?.name ?? ""} · ${row.client?.phone ?? ""} · ${row.invoice ?? ""} · ${row.barber ?? ""} · ${row.lines.map((line) => line.name).join(" · ")}`}
        searchPlaceholder={t("transactions.searchPlaceholder")}
        // En pantalla chica los tres filtros van en la hoja de «Filtros» de la lista, con su cifra en el botón.
        filters={compact ? <TransactionsFilterPanel filters={filters} barbers={barbers} /> : undefined}
        pageSize={PAGE_SIZE}
        emptyState={<p className="py-6 text-center text-sm text-text-muted">{t("transactions.emptyPeriod")}</p>}
        noMatch={
          accounts.length > 0
            ? { title: hasFilter ? t("transactions.emptyFiltered") : t("transactions.emptySearch"), onClear: hasFilter ? filters.clearFilters : undefined, clearLabel: t("transactions.clearFilters") }
            : undefined
        }
        renderDetail={(row) => (row.lines.length > 0 ? <AccountLines account={row} formatMoney={formatMoney} /> : null)}
        renderListItem={(row, state) => (
          <ListItem
            title={row.client?.name ?? t("transactions.counterSale")}
            // En pantalla chica, lo justo para reconocerla: si se mira un día, el día ya está arriba; con insignia, solo la hora, que no se corte.
            description={(compact ? [formatDate(new Date(row.date), filters.granularity === "day" ? TIME : DATE_TIME), row.status === "paid" ? describeLines(row, t) : null] : [formatDate(new Date(row.date), DATE_TIME), row.client ? maskPhone(row.client.phone) : null, describeLines(row, t)]).filter(Boolean).join(" · ")}
            meta={<span className="font-medium tabular-nums text-text-primary">{formatMoney(row.total)}</span>}
            // Casi todas están pagadas: en el teléfono la insignia sale solo en la que pide algo o cambió.
            badge={compact && row.status === "paid" ? undefined : <AccountStatusBadge status={row.status} />}
            actions={state.detailToggle}
            onClick={() => openAccount(row.id)}
          />
        )}
      />

      <AccountDrawer account={opened} onClose={() => openAccount(null)} formatMoney={formatMoney} canRefund={canRefund} />
    </div>
  );
}
