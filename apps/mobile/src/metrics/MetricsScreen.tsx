import { parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { changePercent } from "@/features/expenses/incomeModel";
import { ALL_BARBERS, type MetricsBusiness } from "@/features/metrics/types";
import type { WeekReport } from "@/features/metrics/weekModel";
import { GoalCard } from "~/home/GoalCard";
import { useMonthGoal } from "~/data/goal";
import { useBarbersMetrics, useBusinessMetrics, useCustomersMetrics, useInsightsMetrics, useMarketingMetrics, useMonthIncome, useWeekReport } from "~/data/metrics";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { BarList, compactNumber, CompositionDonut, MetricCard, SparklineChart } from "~/vaho/charts";
import { MetricRow } from "~/vaho/blocks";
import { ProgressRing } from "~/vaho/data-display";
import { PeriodNavigator } from "~/vaho/date";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { AttentionCenter, EmptyState, type AttentionTopic } from "~/vaho/feedback";
import { FilterChips, useFilterSheet, type ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Select, Switch } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { useAppointmentsDetail, useCatalogDetail, useSalesDetail } from "./businessDetails";
import { PAYMENT_KEYS } from "./metricsLabels";
import { openPeriodAppointments, openTopic } from "./metricsRoutes";
import { useMetricsView, type MetricsView } from "./metricsView";
import { changeOf, countText, percentText, useMetricsFormat } from "./useMetricsFormat";

/** Días que promedia la línea de ventas: una semana, así los días cerrados no la parten en dientes. */
const TREND_ROLLING = 7;
/** Desde aquí la cancelación va en rojo; y por debajo de este cambio, ni sube ni baja. */
const HIGH_CANCELLATION = 25;
const STILL_POINTS = 0.5;
const SERVICES_SHOWN = 5;

/** Cómo le fue a la barbería (o al barbero) en el periodo: la venta primero, lo que pide una mano y, a un toque, cada tema. */
export function MetricsScreen() {
  const view = useMetricsView();
  if (view.forbidden) return <ModuleScreen title={t("metrics.title")} forbidden={view.forbidden} />;
  return <Metrics view={view} />;
}

function Metrics({ view }: { view: MetricsView }) {
  const business = useBusinessMetrics(view.params);
  const filters = useMetricsFilterSheet(view, business.data?.barbers ?? []);
  const actions: RailAction[] = [
    ...(view.isOwn ? [] : [{ id: "filters", label: t("metrics.filters"), icon: "filter" as const, scope: ["screen" as const], group: "view" as const, value: filters.value, onSelect: filters.open }]),
    { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => void business.refetch() },
  ];
  const { data, error } = business;

  return (
    <ModuleScreen title={t("metrics.title")} actions={actions} control={<PeriodNavigator granularity={view.granularity} onGranularityChange={view.setGranularity} date={view.date} onDateChange={view.setDate} />}>
      <OfflineBanner lastSync={business.dataUpdatedAt ? new Date(business.dataUpdatedAt) : undefined} />
      <View className="gap-section" style={{ opacity: business.isPlaceholderData ? 0.6 : 1 }} testID="metricas">
        {filters.active.length > 0 ? (
          <View className="-mx-page">
            <FilterChips filters={filters.active} />
          </View>
        ) : null}
        {view.isDemo ? null : data ? (
          <>
            <Pulse data={data} />
            <Attention data={data} />
            <Topics view={view} />
            {view.isManager && !view.allBranches ? <MonthMoney month={view.params.date.slice(0, 7)} /> : null}
            <Sold data={data} />
            {view.isManager && !view.allBranches ? <Week /> : null}
          </>
        ) : error ? (
          <LoadFailure error={error} onRetry={() => void business.refetch()} />
        ) : (
          <>
            <InfoCardSkeleton title={t("metrics.kpi.sales")} rows={3} />
            <MetricRow label={t("metrics.pulseAria")} loading items={[{ label: t("metrics.kpi.appointments") }, { label: t("metrics.kpi.ticket") }, { label: t("metrics.kpi.cancellation") }]} />
            <InfoCardSkeleton rows={4} />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

/** De quién y de dónde son las cifras, en una hoja. Lo que está puesto se ve bajo el periodo. */
function useMetricsFilterSheet(view: MetricsView, barbers: readonly { id: string; name: string }[]) {
  const { branches } = useSession();
  const canSum = view.canSeeAll && branches.length > 1;
  const barber = barbers.find(({ id }) => id === view.barberId);
  const active: ActiveFilter[] = view.isOwn
    ? []
    : [
        ...(view.barberId === ALL_BARBERS ? [] : [{ id: "barber", label: barber?.name ?? t("metrics.barber"), onRemove: () => view.setBarberId(ALL_BARBERS) }]),
        ...(view.allBranches ? [{ id: "branches", label: t("metrics.allBranches"), onRemove: () => view.setAllBranches(false) }] : []),
      ];
  const open = useFilterSheet({
    title: t("metrics.filters"),
    count: active.length,
    noun: "cifra",
    nounPlural: "cifras",
    onClear: view.clear,
    render: () => (
      <>
        <Field label={t("metrics.barber")}>
          <Select options={[{ value: ALL_BARBERS, label: t("metrics.allBarbers") }, ...barbers.map(({ id, name }) => ({ value: id, label: name }))]} value={view.barberId} onValueChange={view.setBarberId} inSheet />
        </Field>
        {canSum ? <Switch label={t("metrics.allBranches")} description="Suma las que cobran en la misma moneda." checked={view.allBranches} onCheckedChange={view.setAllBranches} /> : null}
      </>
    ),
  });
  return { active, open, value: active.length > 0 ? `${active.length} ${active.length === 1 ? "puesto" : "puestos"}` : undefined };
}

/** Las cuatro lecturas del periodo. Tocar una abre de dónde sale. */
function Pulse({ data }: { data: MetricsBusiness }) {
  const { moneyRound, money } = useMetricsFormat();
  const openSales = useSalesDetail(data);
  const openAppointments = useAppointmentsDetail(data);
  const { kpis, appointments, trend } = data;
  const countOf = (id: string) => appointments.byStatus.find((row) => row.id === id)?.count ?? 0;
  const completed = countOf("completed");
  const share = appointments.total ? Math.round((completed / appointments.total) * 100) : 0;
  // Los días que aún no pasan valen cero: fuera, para que la línea no se desplome al final.
  const lastSale = trend.reduce((last, point, index) => (point.sales > 0 ? index : last), -1);
  const points = trend.slice(0, lastSale + 1).map(({ label, sales }) => ({ label, value: sales }));
  const cancellation = changeOf(kpis.cancellationRate, "points");
  const worse = cancellation.delta ?? 0;
  return (
    <View className="gap-3">
      <MetricCard
        label={t("metrics.kpi.sales")}
        value={moneyRound(kpis.sales.value)}
        {...changeOf(kpis.sales)}
        caption={t("metrics.kpi.salesCaption", { count: kpis.transactions.value })}
        chart={points.length > 1 ? <SparklineChart data={points} height={64} rolling={data.period.granularity === "month" ? TREND_ROLLING : undefined} formatValue={money} /> : undefined}
        chartPlacement="bottom"
        onOpen={openSales}
      />
      <MetricRow
        label={t("metrics.pulseAria")}
        items={[
          {
            label: t("metrics.kpi.appointments"),
            value: countText(appointments.total),
            ...changeOf(kpis.transactions),
            caption: t("metrics.kpi.appointmentsCaption", { completed, pending: countOf("pendingCollection") }),
            chart: (
              <ProgressRing value={share} size="lg" label={`${share} % ${t("metrics.status.completed").toLowerCase()}`}>
                <Text size="xs" weight="semibold" tabular>
                  {`${share}%`}
                </Text>
              </ProgressRing>
            ),
            onOpen: openAppointments,
          },
          { label: t("metrics.kpi.ticket"), value: money(kpis.averageTicket.value), ...changeOf(kpis.averageTicket), hint: t("metrics.kpi.ticketHint") },
          {
            label: t("metrics.kpi.cancellation"),
            value: percentText(kpis.cancellationRate.value),
            ...cancellation,
            // Si sube es malo, aunque el signo sea positivo.
            deltaTone: worse > STILL_POINTS ? "negative" : worse < -STILL_POINTS ? "positive" : "neutral",
            tone: kpis.cancellationRate.value >= HIGH_CANCELLATION ? "negative" : "brand",
          },
        ]}
      />
    </View>
  );
}

const ALERTS = [
  { status: "pendingCollection", icon: "wallet", label: t("metrics.alert.pending"), hint: t("metrics.alert.pendingHint"), tone: "warning" },
  { status: "noShow", icon: "warning", label: t("metrics.alert.noShow"), hint: t("metrics.alert.noShowHint"), tone: "negative" },
  { status: "cancelled", icon: "close", label: t("metrics.alert.cancelled"), hint: t("metrics.alert.cancelledHint"), tone: "negative" },
] as const;

/** Lo que del periodo pide una mano. Cada aviso abre sus citas, del mismo periodo y barbero. */
function Attention({ data }: { data: MetricsBusiness }) {
  const topics: AttentionTopic[] = ALERTS.map(({ status, ...alert }) => ({
    ...alert,
    id: status,
    count: data.appointments.byStatus.find((row) => row.id === status)?.count ?? 0,
    onOpen: () => openPeriodAppointments(status),
  }));
  return <AttentionCenter testID="metricas-avisos" label={t("metrics.alert.aria")} topics={topics} calmTitle={t("metrics.alert.calmTitle")} calmDetail={t("metrics.alert.calmDetail")} />;
}

/** Los temas que puede ver, con su cifra a la vista. */
function Topics({ view }: { view: MetricsView }) {
  const { moneyRound } = useMetricsFormat();
  const has = (tab: (typeof view.tabs)[number]) => view.tabs.includes(tab);
  const customers = useCustomersMetrics(view.params);
  const barbers = useBarbersMetrics(view.params);
  const marketing = useMarketingMetrics(view.params, has("marketing"));
  const insights = useInsightsMetrics(has("insights"));
  return (
    <ListSection title="Más a fondo">
      {[
        <NavRow key="customers" title={t("metrics.tab.customers")} description="Los que ya habían venido" meta={customers.data && percentText(customers.data.kpis.retentionRate.value)} onPress={() => openTopic("customers")} />,
        <NavRow key="barbers" title={view.isOwn ? "Tu trabajo" : t("metrics.tab.barbers")} description={t(view.isOwn ? "metrics.barbers.ownNet" : "metrics.barbers.totalNet")} meta={barbers.data && moneyRound(barbers.data.kpis.totalNet.value)} onPress={() => openTopic("barbers")} />,
        has("marketing") ? <NavRow key="marketing" title={t("metrics.tab.marketing")} description={t("metrics.marketing.online")} meta={marketing.data && percentText(marketing.data.kpis.onlineBookings.value)} onPress={() => openTopic("marketing")} /> : null,
        has("insights") ? <NavRow key="insights" title={t("metrics.tab.insights")} description={t("metrics.insights.healthCaption")} meta={insights.data && countText(insights.data.health.score)} onPress={() => openTopic("insights")} /> : null,
      ].filter((row) => row !== null)}
    </ListSection>
  );
}

const monthName = (month: string) => new Intl.DateTimeFormat(DATE_LOCALE, { month: "long" }).format(parseISO(`${month}-15`));

/** Lo que queda del mes y cómo va la meta: de quien gestiona. */
function MonthMoney({ month }: { month: string }) {
  const { moneyRound } = useMetricsFormat();
  const income = useMonthIncome(month);
  const goal = useMonthGoal(month);
  const label = t("metrics.money.profit", { month: monthName(month) });
  const { data } = income;
  const change = data ? changePercent(data.net, data.previous.net) : null;
  return (
    <View className="gap-3">
      {!data && income.error ? (
        <LoadFailure error={income.error} onRetry={() => void income.refetch()} />
      ) : (
        <MetricCard
          loading={!data}
          label={label}
          value={data ? moneyRound(data.net) : null}
          delta={change ?? undefined}
          deltaLabel={data && change !== null ? changeOf({ value: data.net, previous: data.previous.net }).deltaLabel : undefined}
          caption={data ? t("metrics.money.profitCaption", { margin: countText(data.marginPercent), revenue: moneyRound(data.revenue.total) }) : undefined}
          hint={t("metrics.money.profitHint")}
          tone={data && data.net < 0 ? "negative" : "brand"}
        />
      )}
      <GoalCard goal={goal.data} error={goal.error} onRetry={() => void goal.refetch()} />
    </View>
  );
}

/** Qué se vendió y cómo se pagó. */
function Sold({ data }: { data: MetricsBusiness }) {
  const { money, moneyRound } = useMetricsFormat();
  const openCatalog = useCatalogDetail(data);
  if (data.kpis.sales.value === 0) return <EmptyState icon="analytics" title={t("metrics.empty")} description="Cuando se cobre una cita o un producto, sus cifras aparecen aquí." />;
  const paid = data.payments.reduce((sum, row) => sum + row.amount, 0);
  return (
    <View className="gap-3">
      <BarList
        title={t("metrics.services.title")}
        items={data.services.map((row) => ({ id: row.id, label: row.name, value: row.count, meta: money(row.amount) }))}
        limit={SERVICES_SHOWN}
        onShowAll={openCatalog}
        unit="veces"
        emptyLabel={t("metrics.services.empty")}
      />
      <CompositionDonut
        title={t("metrics.payments.title")}
        center={{ value: compactNumber(paid), label: t("metrics.payments.income") }}
        slices={data.payments.map((row) => ({ id: row.id, label: t(PAYMENT_KEYS[row.id]), value: row.amount }))}
        formatValue={moneyRound}
        showShare
        emptyLabel={t("metrics.empty")}
      />
    </View>
  );
}

/** Los últimos siete días en dos frases, con las cifras del servidor. */
function Week() {
  const { moneyRound } = useMetricsFormat();
  const { data } = useWeekReport();
  if (!data) return null;
  return (
    <InfoCard title="Los últimos 7 días" testID="metricas-semana">
      <Text>{weekText(data, moneyRound)}</Text>
      {data.topBarber ? <Text variant="muted">{`${data.topBarber.name} fue quien más vendió: ${moneyRound(data.topBarber.revenue)}.`}</Text> : null}
      {data.bestDay ? <Text variant="muted">{`El mejor día fue el ${dayName(data.bestDay.day)}.`}</Text> : null}
      {data.noShows > 0 ? <Text variant="muted">{data.noShows === 1 ? "En una cita el cliente no llegó." : `En ${data.noShows} citas el cliente no llegó.`}</Text> : null}
    </InfoCard>
  );
}

const dayName = (day: string) => new Intl.DateTimeFormat(DATE_LOCALE, { weekday: "long" }).format(parseISO(day));

export function weekText(data: WeekReport, money: (value: number) => string): string {
  const services = `${countText(data.services)} ${data.services === 1 ? "servicio" : "servicios"}`;
  const { delta } = changeOf({ value: data.revenue, previous: data.revenuePrev });
  if (delta === undefined) return `Vendiste ${money(data.revenue)} en ${services}.`;
  const change = percentText(Math.abs(delta));
  if (delta < 0) return `Vendiste ${money(data.revenue)} en ${services}, un ${change} menos que la semana anterior.`;
  return `Vendiste ${money(data.revenue)} en ${services}, un ${change} más que la semana anterior.`;
}
