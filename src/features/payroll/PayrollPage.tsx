import * as React from "react";
import { useNavigate } from "react-router";
import { Armchair } from "@/icons/glyphs/Armchair";
import { Percent } from "@/icons/glyphs/Percent";
import { Wallet } from "@/icons/glyphs/Wallet";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { DataListBlock, MetricSummary, ModuleShell } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { useAccess } from "@/features/access";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useBranches } from "@/features/branches";
import { useBranchId } from "@/features/team/teamUtils";
import { DownloadMenu } from "./DownloadMenu";
import { PayPeriodBar } from "./PayPeriodBar";
import { PayrollMemberDrawer } from "./PayrollMemberDrawer";
import { PayrollReadOnlyBar } from "./PayrollReadOnlyBar";
import { PayrollRunBar } from "./PayrollRunBar";
import { listSheet } from "./payrollExport";
import { payrollCells, payrollColumns } from "./payrollHome";
import { countByPayout, summarizePayroll } from "./payrollUtils";
import { usePayrollQuery } from "./queries";
import { ALL_BRANCHES, PAYOUT_HINT_KEYS, PAYOUT_KEYS, type Payout, type PayrollMember, type PayrollResponse } from "./types";
import { usePayrollFilters } from "./usePayrollFilters";

const PAGE_SIZE = 15;
const PAYOUT_ICONS: Readonly<Record<Payout, React.ReactNode>> = {
  commission: <Percent className="size-4" />,
  rent: <Armchair className="size-4" />,
  salary: <Wallet className="size-4" />,
};

/**
 * La nómina del periodo: cuánto se le paga a cada barbero y cuánto le deben
 * a la barbería los que rentan su puesto.
 *
 * Las reglas se cambian en la ficha de cada persona en Equipo. Las tres formas de pago siguen separadas
 * porque se liquidan distinto —cada una con sus columnas—, pero el resumen
 * de arriba las junta. El detalle de un barbero se abre en un panel y la
 * pestaña visible se descarga en Excel, CSV o PDF. Todo vive en la URL.
 *
 * Solo la abren dueño y administrador (la ruta lo guarda); el enlace a las
 * reglas de cada barbero, solo quien gestiona sus pagos (`barber-payments`).
 * El periodo se aprueba (queda fijo), se marca pagado o se reabre con motivo desde la barra de
 * estado; los ajustes (bono, descuento, adelanto) se ponen en el panel de cada barbero. Un rango libre
 * y todas las sucursales juntas solo se consultan.
 */
export function PayrollPage() {
  const t = useAppT();
  const branchId = useBranchId();
  const filters = usePayrollFilters();
  const query = usePayrollQuery({ branchId: filters.allBranches ? ALL_BRANCHES : branchId, from: filters.from, to: filters.to, range: filters.isRange ? "free" : undefined });

  return (
    <ModuleShell breadcrumbs={[t("payroll.title")]} title={t("payroll.title")} description={t("payroll.description")} phoneDescription={false}>
      <PayPeriodBar filters={filters} withBranches />

      <QueryBoundary
        query={query}
        loading={<PayrollLoading />}
      >
        {(data) => <PayrollHome data={data} filters={filters} fetching={query.isFetching} branchId={branchId} />}
      </QueryBoundary>
    </ModuleShell>
  );
}

/** Las cuatro cifras con su título y la lista de la nómina, mientras llega el periodo. */
function PayrollLoading() {
  const t = useAppT();
  return (
    <LoadingRegion className="space-y-section" data-testid="payroll-loading">
      <MetricSummary
        loading
        label={t("payroll.summaryAria")}
        items={[
          { label: t("payroll.summary.toPay"), tone: "brand", icon: "users" },
          { label: t("payroll.summary.toCollect"), tone: "warning", icon: "building" },
          { label: t("payroll.summary.commissions"), tone: "positive", icon: "chart" },
          { label: t("payroll.summary.tips"), tone: "brand", icon: "award" },
        ]}
      />
      <SkeletonTable rows={6} columns={6} />
    </LoadingRegion>
  );
}

interface PayrollHomeProps {
  branchId: string;
  data: PayrollResponse;
  filters: ReturnType<typeof usePayrollFilters>;
  fetching: boolean;
}

function PayrollHome({ data, filters, fetching, branchId }: PayrollHomeProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const { payout, memberId, openMember } = filters;
  const navigate = useNavigate();
  const access = useAccess();
  const canManage = access.can("barber-payments");
  const period = React.useMemo(() => ({ branchId, from: data.from, to: data.to }), [branchId, data.from, data.to]);
  const run = data.run ?? null;
  /* Se aprueba y se paga una sucursal, por su periodo: fechas libres y todas las sucursales son de consulta. */
  const isReadOnly = filters.isRange || filters.allBranches;
  const branches = useBranches();
  const branchNames = React.useCallback((member: PayrollMember) => (member.branchIds ?? []).map((id) => branches.find((branch) => branch.id === id)?.name ?? id).join(", "), [branches]);

  const summary = React.useMemo(() => summarizePayroll(data.members), [data.members]);
  const counts = React.useMemo(() => countByPayout(data.members), [data.members]);
  const rows = React.useMemo(() => data.members.filter((member) => member.payout === payout), [data.members, payout]);
  const opened = React.useMemo(() => (rows.find((member) => member.memberId === memberId) ?? data.members.find((member) => member.memberId === memberId)) ?? null, [data.members, rows, memberId]);

  const formatCount = React.useCallback((value: number) => formatNumber(value), [formatNumber]);
  const columns = React.useMemo(() => payrollColumns(t, payout), [t, payout]);
  const cells = React.useMemo(() => payrollCells(t, payout, { formatMoney, formatNumber: formatCount, onOpen: (member) => openMember(member.memberId), branchNames }), [t, payout, formatMoney, formatCount, openMember, branchNames]);

  const sheet = () => listSheet(t, { members: rows, payout, from: data.from, to: data.to, branchNames: filters.allBranches ? branchNames : undefined });
  const openReport = () => navigate(`/nomina/hoja?sucursal=${filters.allBranches ? ALL_BRANCHES : branchId}&desde=${data.from}&hasta=${data.to}&pago=${payout}${filters.isRange ? "&libre=1" : ""}`);

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", fetching && "opacity-80 transition-opacity motion-reduce:transition-none")}>
      {isReadOnly ? <PayrollReadOnlyBar allBranches={filters.allBranches} isRange={filters.isRange} /> : <PayrollRunBar period={period} run={run} canManage={canManage} />}
      <MetricSummary
        className="mb-section"
        label={t("payroll.summaryAria")}
        items={[
          { label: t("payroll.summary.toPay"), value: formatMoney(summary.toPay), caption: t("payroll.summary.toPayCaption", { count: summary.toPayCount }), hint: t("payroll.summary.toPayHint"), tone: "brand", icon: "users" },
          { label: t("payroll.summary.toCollect"), value: formatMoney(summary.toCollect), caption: t("payroll.summary.toCollectCaption", { count: summary.toCollectCount }), hint: t("payroll.summary.toCollectHint"), tone: "warning", icon: "building" },
          { label: t("payroll.summary.commissions"), value: formatMoney(summary.commissions), caption: t("payroll.summary.commissionsCaption", { count: summary.services }), hint: t("payroll.summary.commissionsHint"), tone: "positive", icon: "chart" },
          { label: t("payroll.summary.tips"), value: formatMoney(summary.tips), caption: t("payroll.summary.tipsCaption"), tone: "brand", icon: "award" },
        ]}
      />

      <DataListBlock
        tableId={`nomina-${payout}`}
        title={t("payroll.listTitle")}
        description={t(PAYOUT_HINT_KEYS[payout])}
        views={(["commission", "rent", "salary"] as const).map((id) => ({ id, label: t(PAYOUT_KEYS[id]), icon: PAYOUT_ICONS[id], count: counts[id] }))}
        view={payout}
        onViewChange={(id) => filters.setPayout(id as typeof payout)}
        viewsLabel={t("payroll.listTitle")}
        actions={
          <DownloadMenu sheet={sheet} onPdf={openReport} disabled={rows.length === 0} testId="payroll-download" />
        }
        noun={t("payroll.noun")}
        gender="f"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.memberId}
        getRowLabel={(row) => row.name}
        searchBy={(row) => row.name}
        searchPlaceholder={t("payroll.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        noMatch={data.members.length > 0 ? { title: t("payroll.empty") } : undefined}
        renderListItem={(row) => (
          <ListItem
            title={row.name}
            description={[t("payroll.services", { count: row.services }), branchNames(row)].filter(Boolean).join(" · ")}
            meta={<span className={row.net < 0 ? "font-semibold tabular-nums text-status-warning" : "font-semibold tabular-nums text-text-primary"}>{row.net < 0 ? t("payroll.owes", { amount: formatMoney(-row.net) }) : formatMoney(row.net)}</span>}
            onClick={() => openMember(row.memberId)}
          />
        )}
      />

      <PayrollMemberDrawer range={period} member={opened} onClose={() => openMember(null)} formatMoney={formatMoney} showRulesLink={canManage} adjustments={isReadOnly ? undefined : { period, locked: run !== null, canManage }} period={isReadOnly ? undefined : period} />
    </div>
  );
}

