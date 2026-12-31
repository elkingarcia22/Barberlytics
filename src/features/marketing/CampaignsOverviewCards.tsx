import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { MetricRow, MetricSummary } from "@/components/blocks";
import { MetricRing } from "@/components/charts";
import { useMoney } from "@/features/calendar/calendarFormat";
import { overviewOf, pct } from "./campaignsModel";
import type { Campaign } from "./campaigns";

const KPI_LOOK = {
  booked: { tone: "positive", icon: "users" },
  revenue: { tone: "positive", icon: "chart" },
  roi: { tone: "warning", icon: "chart" },
} as const;

/** Las tres cifras mientras llegan las campañas: cada tarjeta con su título y su icono. */
export function CampaignsOverviewSkeleton() {
  const t = useAppT();
  return (
    <MetricSummary
      phone="none"
      loading
      label={t("campaigns.ov.aria")}
      className="mb-section"
      items={[
        { ...KPI_LOOK.booked, label: t("campaigns.ov.booked") },
        { ...KPI_LOOK.revenue, label: t("campaigns.ov.revenue") },
        { ...KPI_LOOK.roi, label: t("campaigns.ov.roi") },
      ]}
    />
  );
}

/** Lo que dejaron los mensajes, de una campaña o de todas juntas. */
export interface CampaignTotals {
  booked: number;
  sent: number;
  extra: number;
  revenue: number;
  paid: number;
  roi: number | null;
  cost: number;
}

/** Cuántos reservaron, lo cobrado y el retorno: las mismas tres cifras en la pestaña y en la página de cada campaña. */
export function CampaignTotalsRow({ totals, label, className, testId }: { totals: CampaignTotals; label: string; className?: string; testId: string }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const rate = pct(totals.booked, totals.sent);
  const cost = formatNumber(totals.cost, { style: "currency", currency: "USD", minimumFractionDigits: 2 });
  return (
    <MetricRow
      label={label}
      className={className}
      testId={testId}
      items={[
        {
          ...KPI_LOOK.booked,
          label: t("campaigns.ov.booked"),
          value: `${rate}%`,
          caption: t("campaigns.ov.bookedOf", { booked: formatNumber(totals.booked), sent: formatNumber(totals.sent), extra: formatNumber(totals.extra) }),
          hint: t("campaigns.ov.bookedHint"),
          chart: <MetricRing value={rate} ariaLabel={`${t("campaigns.ov.booked")}: ${rate}%`} />,
        },
        { ...KPI_LOOK.revenue, label: t("campaigns.ov.revenue"), value: formatMoney(totals.revenue), caption: t("campaigns.ov.revenueCaption", { count: formatNumber(totals.paid) }), hint: t("campaigns.ov.revenueHint") },
        {
          ...KPI_LOOK.roi,
          label: t("campaigns.ov.roi"),
          value: totals.roi === null ? "—" : t("campaigns.row.roi", { x: formatNumber(totals.roi, { maximumFractionDigits: 1 }) }),
          caption: t("campaigns.ov.roiCaption", { cost }),
          hint: t("campaigns.ov.roiHint"),
        },
      ]}
    />
  );
}

/**
 * Las tres cifras de arriba de Campañas, como en Momentos y Seguimiento: cuántos reservaron (de los mensajes que
 * llegaron), lo cobrado y el retorno. Cuentan solo las que ya salieron; las que miden aún pueden subir. Lo demás —por
 * etapa, el cupón, lo que volvió de más— está en Métricas.
 */
export function CampaignsOverviewCards({ items }: { items: readonly Campaign[] }) {
  const t = useAppT();
  const compact = useCompactViewport();
  const overview = overviewOf(items);
  // En pantalla chica no salen: ya están en Métricas y aquí empujaban la lista.
  if (compact || overview.counted === 0) return null;
  return <CampaignTotalsRow totals={overview} label={t("campaigns.ov.aria")} className="mb-section" testId="campaigns-overview" />;
}
