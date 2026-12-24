import * as React from "react";
import { MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import { useAppT } from "@/app/i18n";
import { useMetricsFormatters } from "../metricsFormat";
import type { MetricsBusiness } from "../types";

interface MetricsPulseProps {
  data: MetricsBusiness;
}

/**
 * Las cuatro lecturas de arriba: cuánto se vendió, a cuánto el ticket, cuántas
 * citas y cuántas se perdieron. Cada una con su variación frente al periodo
 * anterior, que es lo que producción no tenía y lo primero que se pregunta.
 *
 * La cancelación es una métrica invertida: si sube, la píldora va en rojo
 * aunque el signo sea positivo.
 */
/** Días que promedia la línea de ventas: una semana, así los días cerrados no la parten en dientes. */
const TREND_ROLLING = 7;

export function MetricsPulse({ data }: MetricsPulseProps) {
  const t = useAppT();
  const format = useMetricsFormatters();
  const palette = useChartPalette();
  // El anillo va en el dorado de la marca, como el resto del tablero: un solo matiz y el rojo solo para lo malo.
  const { kpis, appointments, trend } = data;

  const completed = appointments.byStatus.find((row) => row.id === "completed")?.count ?? 0;
  const pending = appointments.byStatus.find((row) => row.id === "pendingCollection")?.count ?? 0;
  const completionShare = appointments.total ? Math.round((completed / appointments.total) * 100) : 0;
  // Los días que aún no pasan (el mes en curso) valen cero: fuera, para que la línea no se desplome al final.
  const trendSeries = React.useMemo(() => {
    const lastSale = trend.reduce((last, point, index) => (point.sales > 0 ? index : last), -1);
    return trend.slice(0, lastSale + 1).map((point) => ({ label: point.label, value: point.sales }));
  }, [trend]);

  const sales = format.delta(kpis.sales);
  const ticket = format.delta(kpis.averageTicket);
  const bookings = format.delta(kpis.transactions);
  const cancellation = format.delta(kpis.cancellationRate, "pp");

  return (
    <section aria-label={t("metrics.pulseAria")} className="grid grid-cols-2 gap-stack max-lg:gap-3 xl:grid-cols-4">
      <MetricCard
          half
        label={t("metrics.kpi.sales")}
        value={format.moneyRound(kpis.sales.value)}
        delta={sales?.value}
        deltaLabel={sales?.label}
        caption={t("metrics.kpi.salesCaption", { count: kpis.transactions.value })}
        hint={t("metrics.kpi.salesHint")}
        tone="brand"
        icon="analytics"
        chartPlacement="bottom"
        chart={<SparklineChart data={trendSeries} height={48} rolling={TREND_ROLLING} trend={sales && sales.value < 0 ? "negative" : "positive"} ariaLabel={t("metrics.trend.title")} />}
      />
      <MetricCard
          half
        label={t("metrics.kpi.ticket")}
        value={format.money(kpis.averageTicket.value)}
        delta={ticket?.value}
        deltaLabel={ticket?.label}
        caption={t("metrics.kpi.ticketCaption")}
        hint={t("metrics.kpi.ticketHint")}
        tone="brand"
        icon="award"
      />
      <MetricCard
          half
        label={t("metrics.kpi.appointments")}
        value={format.count(appointments.total)}
        delta={bookings?.value}
        deltaLabel={bookings?.label}
        caption={t("metrics.kpi.appointmentsCaption", { completed, pending })}
        hint={t("metrics.kpi.appointmentsHint")}
        tone="brand"
        icon="calendar"
        chart={<MetricRing value={completionShare} color={palette.brand} label={`${completionShare}%`} ariaLabel={`${completionShare} % ${t("metrics.status.completed")}`} />}
      />
      <MetricCard
          half
        label={t("metrics.kpi.cancellation")}
        value={format.percent(kpis.cancellationRate.value)}
        delta={cancellation?.value}
        deltaLabel={cancellation?.label}
        deltaTone={cancellation && cancellation.value > 0.5 ? "negative" : cancellation && cancellation.value < -0.5 ? "positive" : "neutral"}
        caption={t("metrics.kpi.cancellationCaption")}
        hint={t("metrics.kpi.cancellationHint")}
        tone={kpis.cancellationRate.value >= 25 ? "negative" : "brand"}
        icon="warning"
      />
    </section>
  );
}
