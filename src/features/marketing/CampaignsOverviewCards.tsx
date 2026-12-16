import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing } from "@/components/charts";
import { useMoney } from "@/features/calendar/calendarFormat";
import { overviewOf, pct } from "./campaignsModel";
import type { Campaign } from "./campaigns";

/** Las tres cifras mientras llegan las campañas: cada tarjeta con su título y su icono. */
export function CampaignsOverviewSkeleton() {
  const t = useAppT();
  return (
    <section aria-label={t("campaigns.ov.aria")} className="mb-section shrink-0">
      <div className="grid gap-stack sm:grid-cols-3">
        <MetricCard loading label={t("campaigns.ov.booked")} value="" tone="positive" icon="users" />
        <MetricCard loading label={t("campaigns.ov.revenue")} value="" tone="positive" icon="chart" />
        <MetricCard loading label={t("campaigns.ov.roi")} value="" tone="warning" icon="chart" />
      </div>
    </section>
  );
}

/**
 * Las tres cifras de arriba de Campañas, como en Momentos y Seguimiento: cuántos reservaron (de los mensajes que
 * llegaron), lo cobrado y el retorno. Cuentan solo las que ya salieron; las que miden aún pueden subir. Lo demás —por
 * etapa, el cupón, lo que volvió de más— está en Métricas.
 */
export function CampaignsOverviewCards({ items }: { items: readonly Campaign[] }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const overview = overviewOf(items);
  if (overview.counted === 0) return null;
  const rate = pct(overview.booked, overview.sent);
  const usd = (amount: number) => formatNumber(amount, { style: "currency", currency: "USD", minimumFractionDigits: 2 });
  return (
    <section aria-label={t("campaigns.ov.aria")} className="mb-section shrink-0">
      <div className="grid gap-stack sm:grid-cols-3" data-testid="campaigns-overview">
        <MetricCard
          label={t("campaigns.ov.booked")}
          value={`${rate}%`}
          caption={t("campaigns.ov.bookedOf", { booked: formatNumber(overview.booked), sent: formatNumber(overview.sent), extra: formatNumber(overview.extra) })}
          hint={t("campaigns.ov.bookedHint")}
          tone="positive"
          icon="users"
          chart={<MetricRing value={rate} ariaLabel={`${t("campaigns.ov.booked")}: ${rate}%`} />}
        />
        <MetricCard label={t("campaigns.ov.revenue")} value={formatMoney(overview.revenue)} caption={t("campaigns.ov.revenueCaption", { count: formatNumber(overview.paid) })} hint={t("campaigns.ov.revenueHint")} tone="positive" icon="chart" />
        <MetricCard
          label={t("campaigns.ov.roi")}
          value={overview.roi === null ? "—" : t("campaigns.row.roi", { x: formatNumber(overview.roi, { maximumFractionDigits: 1 }) })}
          caption={t("campaigns.ov.roiCaption", { cost: usd(overview.cost) })}
          hint={t("campaigns.ov.roiHint")}
          tone="warning"
          icon="chart"
        />
      </div>
    </section>
  );
}
