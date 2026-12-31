import * as React from "react";
import { PageHeader } from "@/components/utility";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { ShellHeaderSlot } from "@/components/app-shell";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { DashboardParts } from "@/components/blocks";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useBranchId } from "@/features/team/teamUtils";
import { MetricsFilters } from "./MetricsFilters";
import { useBarbersMetrics, useBusinessMetrics, useCustomersMetrics, useInsightsMetrics, useMarketingMetrics } from "./queries";
import { useMetricsFilters, type MetricsTab } from "./useMetricsFilters";
import { MetricsPulse } from "./sections/MetricsPulse";
import { MetricsAlerts } from "./sections/MetricsAlerts";
import { MonthMoneySection } from "./sections/MonthMoneySection";
import { SalesSection } from "./sections/SalesSection";
import { AppointmentsSection } from "./sections/AppointmentsSection";
import { CatalogSection } from "./sections/CatalogSection";
import { CustomersDashboard } from "./tabs/CustomersDashboard";
import { BarbersDashboard } from "./tabs/BarbersDashboard";
import { MarketingDashboard } from "./tabs/MarketingDashboard";
import { InsightsDashboard } from "./tabs/InsightsDashboard";
import { ALL_BRANCHES, type MetricsBusiness, type MetricsParams } from "./types";
import { useAccess } from "@/features/access";
import { OnboardingChecklist } from "@/features/onboarding/OnboardingChecklist";
import { WeekNarrative } from "./WeekNarrative";
import { MetricsLoading } from "./MetricsLoading";

const TAB_LABELS: Readonly<Record<MetricsTab, AppMessageKey>> = {
  business: "metrics.tab.business",
  customers: "metrics.tab.customers",
  barbers: "metrics.tab.barbers",
  marketing: "metrics.tab.marketing",
  insights: "metrics.tab.insights",
};

/** Mientras se recarga con otro periodo, el tablero anterior se queda a media luz y el puntero avisa que se puede seguir. */
function Fading({ stale, children }: { stale: boolean; children: React.ReactNode }) {
  return (
    <div aria-busy={stale} className={cn("transition-opacity duration-fast", stale && "cursor-progress opacity-70")} data-testid="metrics-dashboard">
      {children}
    </div>
  );
}

function BusinessDashboard({ data, money, narrative }: { data: MetricsBusiness; money: { branchId: string; month: string } | null; narrative?: React.ReactNode }) {
  const t = useAppT();
  return (
    <div className="flex flex-col space-y-section">
      <MetricsPulse data={data} />
      {narrative}
      {/* El dinero del mes (utilidad y meta) es de quien gestiona; el barbero ve sus cifras, no las de la barbería. */}
      <DashboardParts
        testId="metrics-parts"
        parts={[
          money && { id: "money", label: t("metrics.part.money"), content: <MonthMoneySection branchId={money.branchId} month={money.month} /> },
          {
            id: "sales",
            label: t("metrics.part.sales"),
            content: (
              <>
                <MetricsAlerts data={data} />
                <SalesSection data={data} />
              </>
            ),
          },
          { id: "appointments", label: t("metrics.part.appointments"), content: <AppointmentsSection data={data} /> },
          { id: "catalog", label: t("metrics.part.catalog"), content: <CatalogSection data={data} /> },
        ]}
      />
    </div>
  );
}

/*
 * Cada pestaña monta su propia consulta: así el hook vive donde se usa y
 * cambiar de pestaña no dispara las cinco a la vez.
 */
function BusinessTab({ params, manager, narrative }: { params: MetricsParams; manager: boolean; narrative?: React.ReactNode }) {
  const query = useBusinessMetrics(params);
  const money = manager && params.branchId !== ALL_BRANCHES ? { branchId: params.branchId, month: params.date.slice(0, 7) } : null;
  return (
    <Fading stale={query.isPlaceholderData}>
      <QueryBoundary query={query} loading={<MetricsLoading tab="business" />}>
        {(data) => <BusinessDashboard data={data} money={money} narrative={narrative} />}
      </QueryBoundary>
    </Fading>
  );
}

function CustomersTab({ params }: { params: MetricsParams }) {
  const query = useCustomersMetrics(params);
  return (
    <Fading stale={query.isPlaceholderData}>
      <QueryBoundary query={query} loading={<MetricsLoading tab="customers" />}>
        {(data) => <CustomersDashboard data={data} />}
      </QueryBoundary>
    </Fading>
  );
}

function BarbersTab({ params, own }: { params: MetricsParams; own: boolean }) {
  const query = useBarbersMetrics(params);
  return (
    <Fading stale={query.isPlaceholderData}>
      <QueryBoundary query={query} loading={<MetricsLoading tab="barbers" own={own} />}>
        {(data) => <BarbersDashboard data={data} own={own} />}
      </QueryBoundary>
    </Fading>
  );
}

function MarketingTab({ params }: { params: MetricsParams }) {
  const query = useMarketingMetrics(params);
  return (
    <Fading stale={query.isPlaceholderData}>
      <QueryBoundary query={query} loading={<MetricsLoading tab="marketing" />}>
        {(data) => <MarketingDashboard data={data} />}
      </QueryBoundary>
    </Fading>
  );
}

function InsightsTab() {
  const query = useInsightsMetrics(useBranchId());
  return (
    <Fading stale={false}>
      <QueryBoundary query={query} loading={<MetricsLoading tab="insights" />}>
        {(data) => <InsightsDashboard data={data} />}
      </QueryBoundary>
    </Fading>
  );
}

/**
 * Métricas: cómo le fue a la barbería, en cinco pestañas.
 *
 * La pestaña, el periodo, la fecha y el barbero viven en la URL; la sucursal
 * la pone la cabecera. Cambiar de periodo deja el dato anterior en pantalla
 * hasta que llega el nuevo. La pestaña de IA diagnostica los últimos tres
 * meses, así que no lleva los filtros de periodo.
 *
 * Un barbero ve sus cifras: el barbero queda fijo en él, sin selector, y solo
 * las pestañas de su rol (sin la IA, que son las alertas del dueño).
 */
export function MetricsPage() {
  const t = useAppT();
  const filters = useMetricsFilters();
  /* La lista de barberos llega con Negocio y no cambia con el filtro; se
     consulta aquí para que el selector la tenga en todas las pestañas. */
  const business = useBusinessMetrics(filters.params);
  const barbers = business.data?.barbers ?? [];
  const tabs = React.useMemo(() => filters.tabs.map((id) => ({ id, label: t(TAB_LABELS[id]) })), [t, filters.tabs]);
  const withPeriod = filters.tab !== "insights";
  const access = useAccess();
  const branchId = useBranchId();
  const compact = useCompactViewport();
  const manages = access.role === "owner" || access.role === "admin";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ShellHeaderSlot>
        <Breadcrumbs items={[t("metrics.title")]} />
      </ShellHeaderSlot>

      <PageHeader title={t("metrics.title")} description={compact ? undefined : t(filters.isOwn ? "metrics.ownDescription" : "metrics.description")} />
      {/* La barbería recién creada ve aquí lo que le falta para operar; se va sola cuando está lista. */}
      {manages && <OnboardingChecklist branchId={branchId} />}
      {/* «Cómo te fue»: la semana en palabras, con sus cifras (solo para quien gestiona). En el teléfono va en Negocio, tras el pulso. */}
      {manages && !compact && <WeekNarrative branchId={branchId} />}

      <ThemaTabs
        className="mb-stack"
        variant="page"
        fitContent
        tabs={tabs}
        activeTabId={filters.tab}
        onTabChange={(id) => filters.setTab(id as MetricsTab)}
      />

      <div className="flex flex-col space-y-section">
        {withPeriod ? (
          <MetricsFilters
            granularity={filters.granularity}
            onGranularityChange={filters.setGranularity}
            date={filters.date}
            onDateChange={filters.setDate}
            barberId={filters.barberId}
            onBarberChange={filters.setBarberId}
            barbers={barbers}
            showBarber={!filters.isOwn}
            allBranches={filters.allBranches}
            onAllBranchesChange={filters.canSeeAll ? filters.setAllBranches : undefined}
          />
        ) : (
          <p className="text-sm text-text-secondary">{t("metrics.insights.window")}</p>
        )}

        {filters.tab === "business" && <BusinessTab params={filters.params} manager={manages && !filters.isOwn} narrative={manages && compact ? <WeekNarrative branchId={branchId} /> : undefined} />}
        {filters.tab === "customers" && <CustomersTab params={filters.params} />}
        {filters.tab === "barbers" && <BarbersTab params={filters.params} own={filters.isOwn} />}
        {filters.tab === "marketing" && <MarketingTab params={filters.params} />}
        {filters.tab === "insights" && <InsightsTab />}
      </div>
    </div>
  );
}
