import * as React from "react";
import { BookOpenText } from "@/icons/glyphs/BookOpenText";
import { FileUp } from "@/icons/glyphs/FileUp";
import { Download } from "@/icons/glyphs/Download";
import { LayoutGrid } from "@/icons/glyphs/LayoutGrid";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { Lock } from "@/icons/glyphs/Lock";
import { RefreshCw } from "@/icons/glyphs/RefreshCw";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { QueryBoundary, toastError } from "@/lib/query";
import { cn } from "@/lib/utils";
import { DataListBlock, type FilterTile, FilterTiles, MetricSummary, type MetricRowItem, ModuleShell, PageActions } from "@/components/blocks";
import { MetricRing } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import { formatDateRange, fromIsoDate } from "@/components/date";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ALL_BRANCHES_ID, useAllBranches, useBranches } from "@/features/branches";
import { PeriodOrRange } from "@/features/period";
import { UnpaidAccountsStrip } from "./UnpaidAccountsStrip";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useAccess } from "@/features/access";
import { maskPhone } from "@/features/customers/customersUtils";
import { useBranchId } from "@/features/team/teamUtils";
import { AccountDrawer } from "./AccountDrawer";
import { RegisterCloseDrawer } from "./RegisterCloseDrawer";
import { LedgerDrawer } from "./LedgerDrawer";
import { SalesImportDrawer } from "./salesImport/SalesImportDrawer";
import { accountsFor, showsPeriodTotals } from "./transactionsAccess";
import { transactionsApi } from "./api";
import { useTransactionsQuery } from "./queries";
import { countByStatus, describeLines, summarize } from "./accountSummary";
import { accountFlags, clientLabel, transactionCells, transactionColumns } from "./transactionsHome";
import { AccountLines, AccountStatusBadge } from "./transactionsShared";
import { STATUS_STYLE } from "./transactionsStyle";
import { ACCOUNT_STATUS_HINT_KEYS, ACCOUNT_STATUS_KEYS, METHOD_KEYS, accountStatusSchema, type Account, type AccountStatus, type TransactionsResponse } from "./types";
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
  "transactions.column.cardFee",
  "transactions.column.cardDeposit",
  "transactions.origin.label",
];

const PAGE_SIZE = 15;
/** Las que se piden de una vez. Con más, la lista lo dice y las cifras llegan sumadas de todo el periodo. */
const LIST_LIMIT = 500;
/* Filas de skeleton de la lista: las que caben a la vista, no la página entera. */
const LOADING_ROWS = 8;

/** Las tarjetas del periodo, para que su skeleton lleve los mismos títulos. */
const totalSlots = (t: ReturnType<typeof useAppT>): MetricRowItem[] => [
  { label: t("transactions.summary.billed"), tone: "brand", icon: "chart" },
  { label: t("transactions.summary.collected"), tone: "positive", icon: "success" },
  { label: t("transactions.summary.receivable"), tone: "warning", icon: "clock" },
  { label: t("transactions.summary.tips"), tone: "brand", icon: "award" },
  { label: t("transactions.summary.cardFee"), tone: "brand", icon: "wallet" },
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
      {showTotals && <MetricSummary loading className="mb-section" label={t("transactions.summaryAria")} items={totalSlots(t)} />}
      <FilterTiles loading className="mb-section" title={t("transactions.statusTitle")} label={t("transactions.statusAria")} items={statusTiles(t)} value={ALL} onChange={() => undefined} />
      <LoadingRegion label={t("transactions.listTitle")} className="flex flex-col">
        <SkeletonTable rows={LOADING_ROWS} columns={6} />
      </LoadingRegion>
    </div>
  );
}
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const DAY: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" };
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
  const headerBranch = useBranchId();
  const role = useAccess().role;
  // Con «Todas» en la cabecera, las cuentas de todas juntas: solo para consultar.
  const isAll = useAllBranches().isAll && role === "owner";
  const branchId = isAll ? ALL_BRANCHES_ID : headerBranch;
  const filters = useTransactionsFilters();
  const compact = useCompactViewport();
  const query = useTransactionsQuery({ branchId, from: filters.from, to: filters.to, limit: LIST_LIMIT, origin: filters.origin === ALL ? undefined : filters.origin });
  // Los barberos con cuentas en el periodo, para el filtro.
  const barberOptions = React.useMemo(() => {
    const names = new Map<string, string>();
    for (const item of query.data?.items ?? []) if (item.barberId && item.barber) names.set(item.barberId, item.barber);
    return [...names].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [query.data]);
  const access = useAccess();
  const [registerOpen, setRegisterOpen] = React.useState(false);
  const [ledgerOpen, setLedgerOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const canImport = access.can("import-sales", "active") && !isAll;
  // El libro de pagos es de la caja (dueño, administración, recepción) y del barbero de renta (sus cuentas).
  const canSeeLedger = (access.scope === "all" || access.role === "barbero-renta") && !isAll;
  const formatMoney = useMoney();
  // El cierre es de un día: en la vista de día, para quien ve todas las cuentas (dueño, administración, recepción).
  const canCloseRegister = !isAll && access.scope === "all" && filters.from === filters.to;
  const description = access.scope === "own" ? t("transactions.descriptionOwn") : showsPeriodTotals(access) ? t("transactions.description") : t("transactions.descriptionNoTotals");

  return (
    <ModuleShell
      breadcrumbs={[t("transactions.title")]}
      title={t("transactions.title")}
      description={description}
      phoneDescription={access.scope === "own" ? description : false}
      // En el teléfono la sucursal está en la cabecera y el periodo, justo debajo.
      meta={!compact && query.data ? <PeriodMeta branchId={branchId} from={query.data.from} to={query.data.to} count={access.scope === "all" ? (query.data.total ?? query.data.items.length) : accountsFor(access, query.data.items).length} /> : undefined}
      actions={
        <PageActions
          actions={[
            ...(canSeeLedger ? [{ id: "ledger", label: t("transactions.ledger.action"), icon: <BookOpenText />, onSelect: () => setLedgerOpen(true), testId: "transactions-ledger" }] : []),
            ...(canCloseRegister ? [{ id: "register", label: t("transactions.register.action"), icon: <Lock />, onSelect: () => setRegisterOpen(true), testId: "transactions-register" }] : []),
            ...(canImport ? [{ id: "import", label: t("transactions.import.action"), icon: <FileUp />, onSelect: () => setImportOpen(true), testId: "transactions-import" }] : []),
            { id: "refresh", label: t("transactions.refresh"), icon: query.isFetching ? <Loader2 className="animate-spin" /> : <RefreshCw />, disabled: query.isFetching, onSelect: () => void query.refetch(), testId: "transactions-refresh" },
          ]}
        />
      }
    >
      <UnpaidAccountsStrip branchId={branchId} formatMoney={formatMoney} onOpen={filters.showUnpaid} />

      <div className="mb-section flex shrink-0 flex-wrap items-center justify-between gap-stack" role="group" aria-label={t("transactions.filtersAria")}>
        <div className="flex flex-wrap items-center gap-inline max-lg:w-full">
          <PeriodOrRange
            granularity={filters.granularity}
            isRange={filters.isRange}
            date={filters.date}
            from={filters.from}
            to={filters.to}
            onGranularityChange={filters.setGranularity}
            onShowRange={filters.showRange}
            onDateChange={filters.setDate}
            onRangeChange={filters.setRange}
          />
        </div>
        {!compact && <TransactionsFilterSelects filters={filters} barbers={barberOptions} hasImported={(query.data?.imported ?? 0) > 0} />}
      </div>

      <QueryBoundary
        query={query}
        loading={<TransactionsSkeleton showTotals={showsPeriodTotals(access)} />}
      >
        {(data) => <TransactionsHome accounts={accountsFor(access, data.items)} showTotals={showsPeriodTotals(access)} filters={filters} fetching={query.isFetching} canRefund={access.can("transactions", "edit")} branchId={branchId} whole={access.scope === "all" ? wholeOf(data) : null} importedCount={data.imported ?? 0} barbers={barberOptions} />}
      </QueryBoundary>
      {canSeeLedger && <LedgerDrawer open={ledgerOpen} onOpenChange={setLedgerOpen} branchId={branchId} from={filters.from} to={filters.to} formatMoney={formatMoney} />}
      {canImport && <SalesImportDrawer open={importOpen} onOpenChange={setImportOpen} branchId={branchId} formatMoney={formatMoney} onShowImported={filters.showImported} />}
      {canCloseRegister && <RegisterCloseDrawer open={registerOpen} onOpenChange={setRegisterOpen} branchId={branchId} date={filters.from} formatMoney={formatMoney} />}
    </ModuleShell>
  );
}

/** Con la lista cortada o de un solo origen: cuántas hay y las cifras de todo el periodo. */
interface WholePeriod {
  total: number;
  /** Cuántas cumplen con el origen elegido: si son más que las que vinieron, la lista está cortada. */
  matching: number;
  summary: NonNullable<TransactionsResponse["summary"]>;
}

const wholeOf = ({ total, matching, items, summary }: TransactionsResponse): WholePeriod | null => (summary && total !== undefined && total > items.length ? { total, matching: matching ?? total, summary } : null);

/** «Miami · 1 – 30 de sept de 2026 · 214 cuentas». */
function PeriodMeta({ branchId, from, to, count }: { branchId: string; from: string; to: string; count: number }) {
  const t = useAppT();
  const { current } = useLocale();
  const branch = useBranches().find((item) => item.id === branchId);
  const period = formatDateRange(fromIsoDate(from), from === to ? undefined : fromIsoDate(to), current.intl);
  return <span data-testid="transactions-meta">{[branchId === ALL_BRANCHES_ID ? t("branch.all") : branch?.name, period, t("transactions.summary.accounts", { count })].filter(Boolean).join(" · ")}</span>;
}

interface TransactionsHomeProps {
  branchId: string;
  /** La lista vino cortada o de un solo origen; `null` si están todas. */
  whole: WholePeriod | null;
  /** Cuántas del periodo son importadas. */
  importedCount: number;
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

function TransactionsHome({ branchId, whole, importedCount, accounts, showTotals, filters, fetching, canRefund, barbers }: TransactionsHomeProps) {
  const t = useAppT();
  const { formatNumber, formatDate } = useLocale();
  const formatMoney = useMoney();
  const compact = useCompactViewport();
  const { status, appointment, barber, method, origin, accountId, openAccount } = filters;

  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const summary = React.useMemo(() => whole?.summary ?? summarize(accounts), [whole, accounts]);
  const counts = React.useMemo(() => whole?.summary.byStatus ?? countByStatus(accounts), [whole, accounts]);
  const isShown = React.useCallback(
    (account: Account) => (status === ALL || account.status === status) && (appointment === ALL || account.appointmentStatus === appointment) && (barber === ALL || account.barberId === barber) && (method === ALL || account.method === method) && (origin === ALL || (origin === "imported") === Boolean(account.imported)),
    [status, appointment, barber, method, origin]
  );
  const filtered = React.useMemo(() => accounts.filter(isShown), [accounts, isShown]);
  const barberName = barbers.find((item) => item.id === barber)?.name;
  const opened = React.useMemo(() => accounts.find((account) => account.id === accountId) ?? null, [accounts, accountId]);

  const branches = useBranches();
  const isAll = branchId === ALL_BRANCHES_ID;
  const branchName = React.useCallback((row: Account) => branches.find((item) => item.id === row.branchId)?.name ?? "", [branches]);
  const columns = React.useMemo(() => transactionColumns(t, isAll), [t, isAll]);
  const cells = React.useMemo(() => transactionCells(t, { formatMoney, formatDate, onOpen: (account) => openAccount(account.id), showTotals, branchName }), [t, formatMoney, formatDate, openAccount, showTotals, branchName]);

  // Lo que se ve (periodo y filtros), para el contador o la hoja de cálculo. Con la lista cortada se piden todas.
  const [downloading, setDownloading] = React.useState(false);
  const download = async (): Promise<void> => {
    setDownloading(true);
    try {
      saveCsv(whole ? (await transactionsApi.list({ branchId, from: filters.from, to: filters.to, origin: origin === ALL ? undefined : origin })).items.filter(isShown) : filtered);
    } catch (failure: unknown) {
      toastError(failure);
    } finally {
      setDownloading(false);
    }
  };
  const saveCsv = (rows: readonly Account[]): void =>
    downloadCsv(
      `transacciones-${filters.from}-${filters.to}.csv`,
      toCsv(
        [...(isAll ? [t("branch.entity")] : []), ...CSV_COLUMNS.map((key) => t(key))],
        rows.map((row) => [...(isAll ? [branchName(row)] : []), row.date, row.invoice ?? "", clientLabel(row, t), row.barber ?? "", t(ACCOUNT_STATUS_KEYS[row.status]), row.subtotal, row.discount ?? 0, row.tax, row.total, row.tip, row.prepaid ?? 0, row.collected, row.refunded, row.balance, row.method ? t(METHOD_KEYS[row.method]) : "", row.cardFee, row.cardDeposit ?? "", t(row.imported ? "transactions.origin.imported" : "transactions.origin.app")])
      )
    );

  const statusHint = status === ALL ? t("transactions.status.allHint") : t(ACCOUNT_STATUS_HINT_KEYS[status]);
  const hasFilter = status !== ALL || appointment !== ALL || barber !== ALL || method !== ALL || origin !== ALL;

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", fetching && "opacity-80 transition-opacity motion-reduce:transition-none")}>
      {showTotals && (
        <React.Suspense fallback={<MetricSummary loading className="mb-section" label={t("transactions.summaryAria")} items={totalSlots(t)} />}>
          <MetricSummary
            className="mb-section"
            label={t("transactions.summaryAria")}
            items={[
              { label: t("transactions.summary.billed"), value: formatMoney(summary.billed), caption: t("transactions.summary.accounts", { count: summary.billedCount }), hint: t("transactions.summary.billedHint"), tone: "brand", icon: "chart" },
              { label: t("transactions.summary.collected"), value: formatMoney(summary.collected), caption: t("transactions.summary.collectedCaption", { rate: formatPercent(summary.collectedRate) }), hint: t("transactions.summary.collectedHint"), tone: "positive", icon: "success", chart: <MetricRing value={summary.collectedRate} ariaLabel={`${t("transactions.summary.collected")}: ${formatPercent(summary.collectedRate)}`} /> },
              { label: t("transactions.summary.receivable"), value: formatMoney(summary.receivable), caption: t("transactions.summary.openAccounts", { count: summary.openCount }), hint: t("transactions.summary.receivableHint"), tone: "warning", icon: "clock" },
              { label: t("transactions.summary.tips"), value: formatMoney(summary.tips), caption: summary.refundedCount === 0 ? t("transactions.summary.noRefunds") : t("transactions.summary.refunded", { amount: formatMoney(summary.refunded), count: summary.refundedCount }), hint: t("transactions.summary.tipsHint"), tone: "brand", icon: "award" },
              { label: t("transactions.summary.cardFee"), value: formatMoney(summary.cardFee), caption: t("transactions.summary.cardDeposit", { amount: formatMoney(summary.cardDeposit) }), hint: t("transactions.summary.cardFeeHint"), tone: "brand", icon: "wallet" },
              summary.voidedCount > 0 && { label: t("transactions.summary.voided"), value: formatMoney(summary.voided), caption: t("transactions.summary.accounts", { count: summary.voidedCount }), hint: t("transactions.summary.voidedHint"), tone: "brand", icon: "warning" },
            ]}
          />
        </React.Suspense>
      )}

      <FilterTiles
        className="mb-section"
        title={t("transactions.statusTitle")}
        label={t("transactions.statusAria")}
        hint={statusHint}
        actions={<PageActions actions={[{ id: "download", label: t("transactions.download"), icon: <Download />, disabled: filtered.length === 0 || downloading, onSelect: () => void download(), testId: "transactions-download" }]} />}
        items={statusTiles(t, whole?.total ?? accounts.length, counts)}
        value={status}
        onChange={filters.setStatus}
        testId="transactions-status"
      />

      {whole && whole.matching > accounts.length && (
        <Alert className="mb-section" data-testid="transactions-cut">
          <AlertDescription>
            {t("transactions.cut", { shown: formatNumber(accounts.length), total: formatNumber(whole.matching) })} {showTotals && t("transactions.cutTotals")}
          </AlertDescription>
        </Alert>
      )}
      {importedCount > 0 && showTotals && (
        <Text variant="caption" className="mb-3" data-testid="transactions-imported-note">
          {t("transactions.imported.note", { count: importedCount })}
        </Text>
      )}
      {barberName && (
        <Text variant="caption" className="mb-3" data-testid="transactions-barber-note">
          {t(showTotals ? "transactions.barberNoteTotals" : "transactions.barberNote", { name: barberName })}
        </Text>
      )}

      <DataListBlock
        tableId={isAll ? "transacciones-cuentas-todas" : "transacciones-cuentas"}
        hostsScreenActions
        title={t("transactions.listTitle")}
        noun={t("transactions.noun")}
        gender="f"
        rows={filtered}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => clientLabel(row, t)}
        searchBy={(row) => `${row.client?.name ?? ""} · ${row.client?.phone ?? ""} · ${row.invoice ?? ""} · ${row.barber ?? ""} · ${row.lines.map((line) => line.name).join(" · ")}`}
        searchPlaceholder={t("transactions.searchPlaceholder")}
        // En pantalla chica los tres filtros van en la hoja de «Filtros» de la lista, con su cifra en el botón.
        filters={compact ? <TransactionsFilterPanel filters={filters} barbers={barbers} hasImported={importedCount > 0} /> : undefined}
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
            title={clientLabel(row, t)}
            // En pantalla chica, lo justo para reconocerla: si se mira un día, el día ya está arriba; con insignia, solo la hora, que no se corte.
            description={(compact ? [formatDate(new Date(row.date), row.imported?.dayOnly ? DAY : filters.from === filters.to ? TIME : DATE_TIME), row.status === "paid" ? describeLines(row, t) : null, ...accountFlags(row, t, formatMoney)] : [isAll ? branchName(row) : null, formatDate(new Date(row.date), row.imported?.dayOnly ? DAY : DATE_TIME), row.client ? maskPhone(row.client.phone) : null, describeLines(row, t), ...accountFlags(row, t, formatMoney)]).filter(Boolean).join(" · ")}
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
