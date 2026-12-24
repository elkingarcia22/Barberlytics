import * as React from "react";
import { useAppT } from "@/app/i18n";
import { ChartCard, MetricCard, PanelHeading, type MetricTone } from "@/components/charts";
import { LoadingRegion, SkeletonChartArea, SkeletonTableRows } from "@/components/feedback";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { IconName } from "@/icons";
import type { AppMessageKey } from "@/app/i18n/types";
import type { MetricsTab } from "./useMetricsFilters";

/*
 * Lo que enseña cada pestaña de Métricas mientras llega su primera respuesta:
 * la misma rejilla del tablero, con los títulos reales de las cifras y de los
 * paneles y la silueta de lo que va dentro (barras, dona, línea, tabla). Así,
 * al llegar el dato, nada salta de sitio.
 */

interface CardSpec {
  labelKey: AppMessageKey;
  icon: IconName;
  tone?: MetricTone;
  className?: string;
}

function MetricRow({ cards, className }: { cards: readonly CardSpec[]; className: string }) {
  const t = useAppT();
  return (
    <div className={cn("grid grid-cols-2 gap-stack max-lg:gap-3", className)}>
      {cards.map((card, index) => {
        // Como al llegar el dato: de dos en dos en el teléfono y, si son impares, la primera a lo ancho.
        const isWide = cards.length % 2 === 1 && index === 0;
        return <MetricCard key={card.labelKey} half={!isWide} className={cn(isWide && "max-lg:col-span-2", card.className)} label={t(card.labelKey)} value={null} tone={card.tone ?? "brand"} icon={card.icon} loading />;
      })}
    </div>
  );
}

const BAR_WIDTHS = ["w-full", "w-4/5", "w-3/5", "w-2/5", "w-1/4"] as const;

/** Un panel del tablero (`BarList`, `CompositionDonut`, `DistributionBar`) con su título real y su forma en silueta. */
function PanelSkeleton({ titleKey, kind, rows = 5, className }: { titleKey: AppMessageKey; kind: "bars" | "donut" | "distribution"; rows?: number; className?: string }) {
  const t = useAppT();
  return (
    <Card className={cn("flex flex-col gap-stack p-card", className)}>
      <PanelHeading title={t(titleKey)} />
      {kind === "donut" && <SkeletonChartArea shape="donut" height={160} />}
      {kind === "distribution" && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-3 w-full rounded-full" />
          <div className="flex flex-wrap gap-inline">
            {["w-20", "w-16", "w-24"].map((width) => (
              <Skeleton key={width} className={cn("h-3", width)} />
            ))}
          </div>
        </div>
      )}
      {kind === "bars" && (
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="grid grid-cols-[minmax(0,7.5rem)_minmax(3rem,1fr)_auto] items-center gap-inline">
              <Skeleton className="h-3.5 w-20" />
              <div>
                <Skeleton className={cn("h-1.5 rounded-full", BAR_WIDTHS[index % BAR_WIDTHS.length])} />
              </div>
              <Skeleton className="h-3.5 w-12" />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

/** El acordeón de avisos (`AttentionCenter`) cerrado: icono, tema y detalle. */
function AttentionSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-surface py-3 pl-5 pr-3.5 shadow-card">
      <Skeleton className="size-8 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-3.5 w-48 max-w-full" />
        <Skeleton className="h-3 w-72 max-w-full" />
      </div>
      <Skeleton className="h-4 w-16" />
    </div>
  );
}

function BusinessLoading() {
  const t = useAppT();
  return (
    <>
      <MetricRow
        className="xl:grid-cols-4"
        cards={[
          { labelKey: "metrics.kpi.sales", icon: "analytics" },
          { labelKey: "metrics.kpi.ticket", icon: "award" },
          { labelKey: "metrics.kpi.appointments", icon: "calendar" },
          { labelKey: "metrics.kpi.cancellation", icon: "warning" },
        ]}
      />
      <AttentionSkeleton />
      <div className="grid gap-stack lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title={t("metrics.trend.title")} height={260} loading loadingShape="line" />
        <PanelSkeleton titleKey="metrics.income.title" kind="bars" />
        <MetricCard label={t("metrics.kpi.tips")} value={null} icon="award" loading />
        <MetricCard label={t("metrics.kpi.refunds")} value={null} icon="refresh" loading />
        <MetricCard label={t("metrics.kpi.discounts")} value={null} icon="templates" loading />
      </div>
      <div className="grid gap-stack lg:grid-cols-3">
        <PanelSkeleton titleKey="metrics.appointments.title" kind="donut" />
        <PanelSkeleton titleKey="metrics.payments.title" kind="donut" />
        <PanelSkeleton titleKey="metrics.method.title" kind="donut" />
      </div>
    </>
  );
}

function CustomersLoading() {
  return (
    <>
      <MetricRow
        className="xl:grid-cols-4"
        cards={[
          { labelKey: "metrics.customers.retention", icon: "refresh" },
          { labelKey: "metrics.customers.incomePerClient", icon: "users" },
          { labelKey: "metrics.customers.online", icon: "phone" },
          { labelKey: "metrics.customers.walkIn", icon: "home" },
        ]}
      />
      <div className="grid gap-stack lg:grid-cols-3">
        <PanelSkeleton titleKey="metrics.customers.byType" kind="donut" />
        <div className="flex flex-col gap-stack">
          <PanelSkeleton titleKey="metrics.customers.newVsReturning" kind="distribution" />
          <PanelSkeleton titleKey="metrics.customers.preference" kind="distribution" />
        </div>
        <PanelSkeleton titleKey="metrics.customers.frequency" kind="bars" />
      </div>
    </>
  );
}

function BarbersLoading({ own }: { own: boolean }) {
  const t = useAppT();
  return (
    <>
      <MetricRow
        className="xl:grid-cols-4"
        cards={[
          { labelKey: own ? "metrics.barbers.ownNet" : "metrics.barbers.totalNet", icon: "analytics" },
          { labelKey: "metrics.barbers.loyalty", icon: "award" },
          { labelKey: own ? "metrics.barbers.ownOccupancy" : "metrics.barbers.occupancy", icon: "calendar" },
          { labelKey: "metrics.barbers.ticket", icon: "scissors" },
        ]}
      />
      {/* El barbero no ve el reparto del equipo: tampoco su silueta. */}
      {!own && (
        <div className="grid gap-stack lg:grid-cols-2">
          <PanelSkeleton titleKey="metrics.barbers.netByBarber" kind="bars" />
          <PanelSkeleton titleKey="metrics.barbers.servicesByBarber" kind="bars" />
        </div>
      )}
      <Card className="overflow-hidden">
        <div className="border-b border-border/60 p-card pb-4">
          <PanelHeading title={t(own ? "metrics.barbers.ownTable" : "metrics.barbers.table")} description={t(own ? "metrics.barbers.ownTableHint" : "metrics.barbers.tableHint")} />
        </div>
        <SkeletonTableRows rows={own ? 1 : 5} columns={8} />
      </Card>
    </>
  );
}

function MarketingLoading() {
  return (
    <>
      <MetricRow
        className="lg:grid-cols-3"
        cards={[
          { labelKey: "metrics.marketing.online", icon: "phone" },
          { labelKey: "metrics.marketing.bestChannel", icon: "award" },
          { labelKey: "metrics.marketing.campaignBookings", icon: "sparkles" },
        ]}
      />
      <div className="grid gap-stack lg:grid-cols-3">
        <PanelSkeleton titleKey="metrics.marketing.channels" kind="bars" />
        <PanelSkeleton titleKey="metrics.marketing.conversion" kind="bars" />
        <PanelSkeleton titleKey="metrics.marketing.campaigns" kind="bars" />
      </div>
    </>
  );
}

function InsightsLoading() {
  const t = useAppT();
  return (
    <>
      <MetricRow
        className="xl:grid-cols-4"
        cards={[
          { labelKey: "metrics.insights.health", icon: "dashboard", className: "lg:col-span-2" },
          { labelKey: "metrics.insights.completion", icon: "check" },
          { labelKey: "metrics.insights.retention", icon: "refresh" },
          { labelKey: "metrics.insights.noShow", icon: "warning" },
          { labelKey: "metrics.insights.ticket", icon: "analytics" },
        ]}
      />
      <AttentionSkeleton />
      <Card className="flex flex-col gap-stack p-card">
        <PanelHeading title={t("metrics.insights.capacity")} description={t("metrics.insights.capacityHint")} />
        {/* La rejilla de capacidad: un día por fila y una celda por hora. */}
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 6 }, (_, row) => (
            <div key={row} className="flex items-center gap-1.5">
              <Skeleton className="h-3 w-10 shrink-0" />
              {Array.from({ length: 12 }, (_, cell) => (
                <Skeleton key={cell} className="h-6 flex-1 rounded-sm" />
              ))}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/** El tablero de una pestaña de Métricas mientras llega su primera respuesta. */
export function MetricsLoading({ tab, own = false }: { tab: MetricsTab; own?: boolean }) {
  const body: Record<MetricsTab, React.ReactNode> = {
    business: <BusinessLoading />,
    customers: <CustomersLoading />,
    barbers: <BarbersLoading own={own} />,
    marketing: <MarketingLoading />,
    insights: <InsightsLoading />,
  };
  return <LoadingRegion className="flex flex-col space-y-section">{body[tab]}</LoadingRegion>;
}
