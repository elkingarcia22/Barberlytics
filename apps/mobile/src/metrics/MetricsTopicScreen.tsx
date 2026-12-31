import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { MetricsBarbers, MetricsCustomers, MetricsInsights, MetricsMarketing } from "@/features/metrics/types";
import { useBarbersMetrics, useCustomersMetrics, useInsightsMetrics, useMarketingMetrics } from "~/data/metrics";
import { openCustomersIn } from "~/customers/customerRoutes";
import { openAgenda } from "~/home/homeRoutes";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import type { RailAction } from "~/vaho/actions";
import { AIInsightCard } from "~/vaho/ai";
import { DashboardSection, MetricRow, useDetailDrawer } from "~/vaho/blocks";
import { BarList, CompositionDonut, DistributionBar, HeatmapChart } from "~/vaho/charts";
import { ProgressRing } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { AttentionCenter, EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ModuleScreen } from "~/vaho/navigation";

import { CLIENT_TYPE_KEYS, FREQUENCY_KEYS, ORIGIN_KEYS } from "./metricsLabels";
import { topicFrom, type MetricsTopic } from "./metricsRoutes";
import { MetricsPeriodStepper } from "./MetricsPeriodStepper";
import { useMetricsView, type MetricsView } from "./metricsView";
import { changeOf, countText, hourText, percentText, useMetricsFormat } from "./useMetricsFormat";

const LOW_OCCUPANCY = 50;
const HIGH_CANCELLATION = 25;
const HIGH_NO_SHOW = 3;
const GOOD_HEALTH = 50;
const GOOD_COMPLETION = 70;

/** Un tema de Métricas en su pantalla: mira el mismo periodo que la portada. */
export function MetricsTopicScreen() {
  const { tema } = useLocalSearchParams<{ tema?: string }>();
  const view = useMetricsView();
  const topic = topicFrom(tema);
  if (!topic) return <ModuleScreen title={t("metrics.title")} forbidden="Esta página de métricas no existe." />;
  const title = topic === "barbers" && view.isOwn ? "Tu trabajo" : t(`metrics.tab.${topic}`);
  if (view.forbidden || !view.tabs.includes(topic)) return <ModuleScreen title={title} forbidden={view.forbidden ?? "Este tema lo ven el dueño y la administración."} />;
  return <Topic key={topic} topic={topic} title={title} view={view} />;
}

function Topic({ topic, title, view }: { topic: MetricsTopic; title: string; view: MetricsView }) {
  const customers = useCustomersMetrics(view.params, topic === "customers");
  const barbers = useBarbersMetrics(view.params, topic === "barbers");
  const marketing = useMarketingMetrics(view.params, topic === "marketing");
  const insights = useInsightsMetrics(topic === "insights");
  const query = { customers, barbers, marketing, insights }[topic];
  const actions: RailAction[] = [{ id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => void query.refetch() }];
  return (
    <ModuleScreen title={title} description={topic === "insights" ? t("metrics.insights.window") : undefined} actions={actions} control={topic === "insights" ? undefined : <MetricsPeriodStepper view={view} />}>
      <OfflineBanner lastSync={query.dataUpdatedAt ? new Date(query.dataUpdatedAt) : undefined} />
      <View className="gap-section" style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }} testID={`metricas-${topic}`}>
        {customers.data ? <Customers data={customers.data} /> : null}
        {barbers.data ? <Barbers data={barbers.data} own={view.isOwn} /> : null}
        {marketing.data ? <Marketing data={marketing.data} /> : null}
        {insights.data ? <Insights data={insights.data} /> : null}
        {query.data || view.isDemo ? null : query.error ? (
          <LoadFailure error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <InfoCardSkeleton rows={3} />
            <InfoCardSkeleton rows={5} />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

function Customers({ data }: { data: MetricsCustomers }) {
  const { money } = useMetricsFormat();
  const { kpis, newVsReturning: mix, barberPreference: preference } = data;
  const share = Math.round(kpis.retentionRate.value);
  const unit = t("metrics.customers.clients");
  if (data.clients === 0) return <EmptyState icon="users" title={t("metrics.empty")} description="Cuando se atienda a alguien en este periodo, sus cifras aparecen aquí." />;
  return (
    <>
      <MetricRow
        label={t("metrics.customers.retention")}
        items={[{ label: t("metrics.customers.retention"), value: percentText(kpis.retentionRate.value), ...changeOf(kpis.retentionRate, "points"), caption: t("metrics.customers.retentionCaption", { count: mix.returning }), hint: t("metrics.customers.retentionHint"), chart: <ProgressRing value={share} size="lg" label={`${t("metrics.customers.retention")}, ${share} %`} /> }]}
      />
      <MetricRow
        label={t("metrics.pulseAria")}
        items={[
          { label: t("metrics.customers.incomePerClient"), value: money(kpis.avgIncomePerClient.value), ...changeOf(kpis.avgIncomePerClient), caption: t("metrics.customers.incomePerClientCaption", { count: data.clients }), hint: t("metrics.customers.incomePerClientHint") },
          { label: t("metrics.customers.online"), value: percentText(kpis.onlineBookings.value), ...changeOf(kpis.onlineBookings, "points"), hint: t("metrics.customers.onlineHint") },
          { label: t("metrics.customers.walkIn"), value: percentText(kpis.walkInRate.value), ...changeOf(kpis.walkInRate, "points"), hint: t("metrics.customers.walkInHint") },
        ]}
      />
      <View className="gap-3">
        <CompositionDonut title={t("metrics.customers.byType")} center={{ value: countText(data.clients), label: unit }} slices={data.byClientType.map((row) => ({ id: row.id, label: t(CLIENT_TYPE_KEYS[row.id]), value: row.count }))} showShare emptyLabel={t("metrics.empty")} />
        <DistributionBar
          title={t("metrics.customers.preference")}
          unit={unit}
          segments={[
            { id: "with", label: t("metrics.customers.withPreference"), value: preference.withPreference },
            { id: "none", label: t("metrics.customers.noPreference"), value: preference.noPreference },
          ]}
          emptyLabel={t("metrics.empty")}
        />
        <BarList title={t("metrics.customers.frequency")} description={t("metrics.customers.frequencyHint")} items={data.visitFrequency.map((row) => ({ id: row.id, label: t(FREQUENCY_KEYS[row.id]), value: row.count }))} sorted={false} unit={unit} emptyLabel={t("metrics.empty")} />
      </View>
    </>
  );
}

function Barbers({ data, own }: { data: MetricsBarbers; own: boolean }) {
  const { money, moneyRound } = useMetricsFormat();
  const { kpis } = data;
  const active = data.barbers.filter((row) => row.services > 0);
  const services = active.reduce((sum, row) => sum + row.services, 0);
  const servicesText = (count: number) => `${countText(count)} ${count === 1 ? "servicio" : t("metrics.barbers.services")}`;
  const [pickedId, setPickedId] = React.useState<string | null>(null);
  const picked = data.barbers.find(({ id }) => id === pickedId);
  const openBarber = useDetailDrawer({
    title: picked?.name ?? t("metrics.barbers.table"),
    hero: picked && {
      eyebrow: t("metrics.barbers.colNet"),
      value: money(picked.net),
      lead: servicesText(picked.services),
      stats: [
        { label: t("metrics.barbers.colOccupancy"), value: percentText(picked.occupancy), hint: t("metrics.barbers.occupancyCaption") },
        { label: t("metrics.barbers.colCancellation"), value: percentText(picked.cancellationRate), tone: picked.cancellationRate >= HIGH_CANCELLATION ? "negative" : undefined },
        { label: t("metrics.barbers.colTips"), value: percentText(picked.tipsRate), hint: "Sobre sus servicios" },
      ],
    },
  });
  const mine = own ? data.barbers[0] : undefined;
  return (
    <>
      <MetricRow
        label={t("metrics.pulseAria")}
        items={[
          { label: t(own ? "metrics.barbers.ownNet" : "metrics.barbers.totalNet"), value: moneyRound(kpis.totalNet.value), ...changeOf(kpis.totalNet), caption: own ? servicesText(services) : t("metrics.barbers.totalNetCaption", { count: data.barbers.length }), hint: t(own ? "metrics.barbers.ownNetHint" : "metrics.barbers.totalNetHint") },
          { label: t(own ? "metrics.barbers.ownOccupancy" : "metrics.barbers.occupancy"), value: percentText(kpis.avgOccupancy.value), ...changeOf(kpis.avgOccupancy, "points"), hint: t("metrics.barbers.occupancyHint"), tone: kpis.avgOccupancy.value < LOW_OCCUPANCY ? "negative" : "brand" },
          { label: t("metrics.barbers.loyalty"), value: percentText(kpis.loyalty.value), ...changeOf(kpis.loyalty, "points"), hint: t("metrics.barbers.loyaltyHint") },
          { label: t("metrics.barbers.ticket"), value: money(kpis.avgTicket.value), ...changeOf(kpis.avgTicket), caption: t("metrics.barbers.ticketCaption") },
          ...(mine
            ? [
                { label: t("metrics.barbers.colCancellation"), value: percentText(mine.cancellationRate), tone: mine.cancellationRate >= HIGH_CANCELLATION ? ("negative" as const) : ("brand" as const) },
                { label: t("metrics.barbers.colTips"), value: percentText(mine.tipsRate), caption: "Sobre tus servicios" },
              ]
            : []),
        ]}
      />
      {own ? null : (
        <BarList
          title={t("metrics.barbers.netByBarber")}
          description="Toca a alguien para ver su ocupación, sus cancelaciones y sus propinas."
          items={active.map((row) => ({ id: row.id, label: row.name, value: row.net, meta: servicesText(row.services) }))}
          formatValue={moneyRound}
          onItemPress={(id) => {
            setPickedId(id);
            openBarber();
          }}
          emptyLabel={t("metrics.barbers.empty")}
        />
      )}
    </>
  );
}

function Marketing({ data }: { data: MetricsMarketing }) {
  const { moneyRound } = useMetricsFormat();
  const { kpis } = data;
  const hasData = data.channels.length > 0 || data.campaigns.length > 0;
  const originName = (id: string) => t(ORIGIN_KEYS[id] ?? "customers.origin.other");
  // Solo los canales con visitas medidas: sin ellas no hay conversión que calcular.
  const conversion = data.channels.flatMap(({ id, name, visits, funnelBookings }) => (visits && funnelBookings !== null ? [{ id, label: name, value: Math.round((funnelBookings / visits) * 1000) / 10, meta: `${countText(funnelBookings)} de ${countText(visits)}` }] : []));
  return (
    <>
      <MetricRow
        label={t("metrics.pulseAria")}
        items={[
          { label: t("metrics.marketing.online"), value: percentText(kpis.onlineBookings.value), ...changeOf(kpis.onlineBookings, "points"), caption: t("metrics.marketing.onlineCaption"), hint: t("metrics.customers.onlineHint") },
          { label: t("metrics.marketing.bestChannel"), value: kpis.bestChannel, caption: t(kpis.bestChannel ? "metrics.marketing.bestChannelCaption" : "metrics.marketing.noChannel") },
          { label: "Por campañas", value: countText(kpis.campaignBookings.value), ...changeOf(kpis.campaignBookings), hint: "Citas reservadas desde el enlace de una campaña." },
        ]}
      />
      {hasData ? (
        <View className="gap-3">
          <CompositionDonut title={t("metrics.marketing.channels")} description="Por dónde llegaron las reservas en línea." slices={data.channels.map((channel) => ({ id: channel.id, label: channel.name, value: channel.bookings }))} center={{ value: countText(data.channels.reduce((sum, channel) => sum + channel.bookings, 0)), label: t("metrics.marketing.bookings") }} showShare emptyLabel={t("metrics.marketing.empty")} />
          <BarList title={t("metrics.marketing.conversion")} description={data.visitsSample ? "De cada 100 que empezaron a reservar, cuántos terminaron. Con visitas de ejemplo de la demo." : "De cada 100 que empezaron a reservar, cuántos terminaron."} items={conversion} formatValue={percentText} emptyLabel={t("metrics.marketing.noVisits")} />
          <BarList title={t("metrics.marketing.campaigns")} description={t("metrics.marketing.campaignsHint")} items={data.campaigns.map((campaign) => ({ id: campaign.id, label: campaign.name, value: campaign.bookings, meta: moneyRound(campaign.revenue) }))} unit={t("metrics.marketing.bookings")} emptyLabel={t("metrics.marketing.empty")} />
        </View>
      ) : (
        <EmptyState icon="analytics" title={t("metrics.marketing.empty")} description="Cuando alguien reserve en línea, aquí se ve por dónde llegó." />
      )}
      {data.origins.length > 0 ? (
        <BarList title={t("metrics.marketing.origins")} description={t("metrics.marketing.originsHint")} items={data.origins.map((row) => ({ id: row.id, label: originName(row.id), value: row.clients, meta: row.revenue > 0 ? moneyRound(row.revenue) : undefined }))} unit={t("metrics.customers.clients")} emptyLabel={t("metrics.marketing.empty")} />
      ) : null}
    </>
  );
}

const GROUPS = ["clients", "growth", "operations"] as const;
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;
const dayName = (day: number) => t(`metrics.weekday.${WEEKDAYS[day] ?? 0}`);

function Insights({ data }: { data: MetricsInsights }) {
  const { money } = useMetricsFormat();
  const { health, risks, capacity } = data;
  const short = (day: number) => dayName(day).slice(0, 3);
  const cells = capacity.rows.flatMap((row) => row.values.map((value, index) => ({ day: row.day, hour: capacity.hours[index] ?? 0, value })));
  const top = cells.reduce<(typeof cells)[number] | null>((best, cell) => (cell.value > (best?.value ?? 0) ? cell : best), null);
  return (
    <>
      <MetricRow
        label={t("metrics.insights.health")}
        items={[
          { label: t("metrics.insights.health"), value: countText(health.score), caption: t("metrics.insights.healthCaption"), hint: t("metrics.insights.healthHint"), tone: health.score >= GOOD_HEALTH ? "brand" : "negative", chart: <ProgressRing value={health.score} size="lg" color={health.score >= GOOD_HEALTH ? "primary" : "destructive"} label={`${t("metrics.insights.health")}, ${countText(health.score)}`} /> },
          { label: t("metrics.insights.completion"), value: percentText(health.completionRate), tone: health.completionRate >= GOOD_COMPLETION ? "brand" : "negative" },
          { label: t("metrics.insights.retention"), value: percentText(health.retentionRate) },
          { label: t("metrics.insights.noShow"), value: percentText(health.noShowRate), tone: health.noShowRate > HIGH_NO_SHOW ? "negative" : "brand" },
          { label: t("metrics.insights.ticket"), value: money(health.avgTicket) },
        ]}
      />
      <AttentionCenter
        testID="metricas-riesgos"
        label={t("metrics.insights.risksAria")}
        calmTitle={t("metrics.insights.risksCalm")}
        calmDetail={t("metrics.insights.risksCalmDetail")}
        topics={[
          { id: "churned", icon: "close", label: t("metrics.insights.churned"), hint: t("metrics.insights.churnedHint"), count: risks.churned, tone: "negative", onOpen: () => openCustomersIn("lost") },
          { id: "atRisk", icon: "trendDown", label: t("metrics.insights.atRisk"), hint: t("metrics.insights.atRiskHint"), count: risks.atRisk, tone: "negative", onOpen: () => openCustomersIn("slipping") },
          { id: "overdue", icon: "clock", label: t("metrics.insights.overdue"), hint: t("metrics.insights.overdueHint"), count: risks.overdue, tone: "warning", onOpen: () => openCustomersIn("late") },
        ]}
      />
      {data.suggestions.length > 0 ? (
        <DashboardSection title={t("metrics.insights.suggestions")} description="Calculadas con reglas sobre tus datos de los últimos tres meses.">
          {GROUPS.flatMap((group) => data.suggestions.filter((item) => item.group === group)).map((item) => {
            const go = SUGGESTION_ROUTES[item.id];
            return <AIInsightCard key={item.id} title={item.title} type={item.type} description={item.description} evidence={item.evidence} actionLabel={go?.label} onAction={go?.open} />;
          })}
        </DashboardSection>
      ) : null}
      <HeatmapChart
        title={t("metrics.insights.capacity")}
        description={t("metrics.insights.capacityHint")}
        xLabels={capacity.rows.map((row) => short(row.day))}
        yLabels={capacity.hours.map(hourText)}
        data={cells.map((cell) => ({ x: short(cell.day), y: hourText(cell.hour), value: cell.value }))}
        seriesName={t("metrics.barbers.colOccupancy")}
        summary={top ? `Lo más lleno: ${dayName(top.day).toLowerCase()} a las ${hourText(top.hour)}, ${percentText(top.value)}` : undefined}
        min={0}
        max={100}
        formatValue={percentText}
      />
    </>
  );
}

/** A dónde lleva cada sugerencia, con el nombre de esa pantalla de la app. Las que no tienen pantalla aquí no muestran botón. */
const SUGGESTION_ROUTES: Readonly<Record<string, { label: string; open: () => void } | undefined>> = {
  "never-booked": { label: "Ver los clientes", open: () => openCustomersIn(null) },
  overdue: { label: "Ver quiénes van tarde", open: () => openCustomersIn("late") },
  "peak-hour": { label: "Abrir la agenda", open: openAgenda },
};
