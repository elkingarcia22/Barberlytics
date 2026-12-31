import type { MetricsBusiness } from "@/features/metrics/types";
import { t } from "~/i18n";
import { useDetailDrawer } from "~/vaho/blocks";
import { BarChart, BarList, CompositionDonut, DeltaPill, DistributionBar } from "~/vaho/charts";

import { DAYPART_KEYS, INCOME_KEYS, METHOD_KEYS, STATUS_KEYS, STATUS_TONE } from "./metricsLabels";
import { changeOf, countText, hourText, percentText, useMetricsFormat } from "./useMetricsFormat";

const trendOf = (change: { delta?: number; deltaLabel?: string }) => (change.delta === undefined ? undefined : <DeltaPill value={change.delta} label={change.deltaLabel} />);

/** De dónde sale la venta: día por día, de qué y lo que se fue en descuentos y devoluciones. */
export function useSalesDetail(data: MetricsBusiness): () => void {
  const { money, moneyRound } = useMetricsFormat();
  const { kpis } = data;
  const open = useDetailDrawer({
    title: t("metrics.kpi.sales"),
    description: t("metrics.kpi.salesHint"),
    hero: {
      eyebrow: t("metrics.kpi.salesCaption", { count: kpis.transactions.value }),
      value: moneyRound(kpis.sales.value),
      trend: trendOf(changeOf(kpis.sales)),
      stats: [
        { label: t("metrics.kpi.tips"), value: money(kpis.tipsAmount), hint: percentText(kpis.tipsRate.value) },
        { label: t("metrics.kpi.discounts"), value: money(kpis.discounts.amount), hint: t("metrics.kpi.discountsCaption", { rate: percentText(kpis.discounts.rate) }) },
        { label: t("metrics.kpi.refunds"), value: money(kpis.refunds.amount), hint: t("metrics.kpi.refundsCaption", { rate: percentText(kpis.refunds.rate) }), tone: kpis.refunds.amount > 0 ? "negative" : undefined },
      ],
    },
    chart: <BarChart title={t("metrics.trend.title")} seriesName={t("metrics.trend.sales")} data={data.trend.map(({ label, sales }) => ({ label, value: sales }))} formatValue={moneyRound} empty={!data.trend.some(({ sales }) => sales > 0)} emptyLabel={t("metrics.empty")} />,
    children: <BarList title={t("metrics.income.title")} items={data.income.filter(({ amount }) => amount !== 0).map((line) => ({ id: line.id, label: t(INCOME_KEYS[line.id]), value: line.amount }))} formatValue={money} emptyLabel={t("metrics.empty")} />,
  });
  return open;
}

/** Las citas: en qué acabaron, a qué horas y por dónde se agendaron. */
export function useAppointmentsDetail(data: MetricsBusiness): () => void {
  const { appointments } = data;
  const peak = appointments.byHour.reduce<{ hour: number; count: number } | null>((best, row) => (row.count > (best?.count ?? 0) ? row : best), null);
  const open = useDetailDrawer({
    title: t("metrics.kpi.appointments"),
    description: t("metrics.kpi.appointmentsHint"),
    hero: { eyebrow: `${countText(appointments.clients)} ${t("metrics.appointments.clients")}`, value: countText(appointments.total) },
    chart: (
      <CompositionDonut
        title={t("metrics.appointments.title")}
        center={{ value: countText(appointments.total), label: t("metrics.method.appointments") }}
        slices={appointments.byStatus.map((row) => ({ id: row.id, label: t(STATUS_KEYS[row.id]), value: row.count, tone: STATUS_TONE[row.id] }))}
        showShare
        emptyLabel={t("metrics.empty")}
      />
    ),
    children: (
      <>
        <BarChart
          title={t("metrics.traffic.title")}
          seriesName={t("metrics.traffic.series")}
          data={appointments.byHour.map((row) => ({ label: hourText(row.hour), value: row.count }))}
          summary={peak ? t("metrics.traffic.peak", { hour: hourText(peak.hour), count: peak.count }) : undefined}
          empty={!peak}
          emptyLabel={t("metrics.empty")}
        />
        <DistributionBar
          title={t("metrics.daypart.title")}
          unit={t("metrics.daypart.unit")}
          segments={appointments.byDaypart.map((row) => ({ id: row.id, label: t(DAYPART_KEYS[row.id].label), hint: t(DAYPART_KEYS[row.id].hint), value: row.count }))}
          emptyLabel={t("metrics.empty")}
        />
        <BarList title={t("metrics.method.title")} items={appointments.byMethod.map((row) => ({ id: row.id, label: t(METHOD_KEYS[row.id]), value: row.count }))} unit={t("metrics.method.appointments")} emptyLabel={t("metrics.empty")} />
      </>
    ),
  });
  return open;
}

/** Todo lo vendido, servicios y productos. */
export function useCatalogDetail(data: MetricsBusiness): () => void {
  const { money } = useMetricsFormat();
  const list = (rows: MetricsBusiness["services"]) => <BarList items={rows.map((row) => ({ id: row.id, label: row.name, value: row.count, meta: money(row.amount) }))} unit="veces" />;
  const open = useDetailDrawer({
    title: "Lo que se vendió",
    tabs: [
      { id: "services", label: t("metrics.income.services"), count: data.services.length, body: list(data.services) },
      { id: "products", label: t("metrics.income.products"), count: data.products.length, body: list(data.products) },
    ],
    empty: t("metrics.empty"),
  });
  return open;
}
