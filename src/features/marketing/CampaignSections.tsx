import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing } from "@/components/charts";
import { Text } from "@/components/typography";
import { useMoney } from "@/features/calendar/calendarFormat";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { usePhaseDetail } from "./campaignsCells";
import { hasResults, pct } from "./campaignsModel";
import type { CampaignDetail } from "./campaigns";


/** Las piezas fijas de la página de una campaña (`CampaignPage`): sus cifras y el mensaje. Las gráficas están en `CampaignCharts`. */

const useUsd = () => {
  const { formatNumber } = useLocale();
  return (amount: number) => formatNumber(amount, { style: "currency", currency: "USD", minimumFractionDigits: 2 });
};

/**
 * Las tres cifras de la campaña, como las de la pestaña: cuántos reservaron, lo cobrado y el retorno. Antes de salir,
 * lo que se sabe: cuántos mensajes faltan, a cuántos se eligió y lo que va a costar.
 */
export function CampaignNumbers({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const usd = useUsd();
  const phaseDetail = usePhaseDetail();
  const { results } = data;
  const grid = "grid gap-stack sm:grid-cols-3";
  if (!hasResults(data)) {
    const left = Object.values(data.excluded).reduce((sum, count) => sum + count, 0);
    return (
      <section aria-label={t("campaigns.page.numbers")} className={grid} data-testid="campaign-numbers">
        <MetricCard label={t("campaigns.page.pending")} value={formatNumber(results.scheduled)} caption={phaseDetail(data)} tone="brand" icon="send" />
        <MetricCard label={t("campaigns.funnel.chosen")} value={formatNumber(data.recipients + left)} caption={left > 0 ? t("campaigns.page.excluded", { count: formatNumber(left) }) : t("campaigns.page.allCan")} tone="brand" icon="users" />
        <MetricCard label={t("campaigns.message.cost")} value={usd(results.cost)} caption={t("campaigns.page.costCaption")} tone="warning" icon="chart" />
      </section>
    );
  }
  const rate = pct(results.bookedClients, results.sent);
  return (
    <section aria-label={t("campaigns.page.numbers")} className={grid} data-testid="campaign-numbers">
      <MetricCard
        label={t("campaigns.ov.booked")}
        value={`${rate}%`}
        caption={t("campaigns.ov.bookedOf", { booked: formatNumber(results.bookedClients), sent: formatNumber(results.sent), extra: formatNumber(results.extraClients) })}
        hint={t("campaigns.ov.bookedHint")}
        tone="positive"
        icon="users"
        chart={<MetricRing value={rate} ariaLabel={`${t("campaigns.ov.booked")}: ${rate}%`} />}
      />
      <MetricCard label={t("campaigns.ov.revenue")} value={formatMoney(results.revenue)} caption={t("campaigns.ov.revenueCaption", { count: formatNumber(results.paidClients) })} hint={t("campaigns.ov.revenueHint")} tone="positive" icon="chart" />
      <MetricCard
        label={t("campaigns.ov.roi")}
        value={results.roi === null || results.revenue === 0 ? "—" : t("campaigns.row.roi", { x: formatNumber(results.roi, { maximumFractionDigits: 1 }) })}
        caption={t("campaigns.ov.roiCaption", { cost: usd(results.cost) })}
        hint={t("campaigns.ov.roiHint")}
        tone="warning"
        icon="chart"
      />
    </section>
  );
}

/** Lo que salió: el texto, el cupón con sus usos y lo que costaron los mensajes. */
export function CampaignMessage({ data, className }: { data: CampaignDetail; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const usd = useUsd();
  return (
    <RetentionCard className={className} title={t("campaigns.message.title")} description={t("campaigns.message.hint")} testId="campaign-message">
      <Text size="sm" className="whitespace-pre-line rounded-xl bg-surface-subtle p-3">
        {data.body}
      </Text>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.message.coupon")}</dt>
          <dd className="font-medium">{data.couponCode ? t("campaigns.message.couponUses", { code: data.couponCode, count: formatNumber(data.results.couponUses) }) : t("campaigns.message.noCoupon")}</dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.message.cost")}</dt>
          <dd className="font-medium tabular-nums">{usd(data.results.cost)}</dd>
        </div>
      </dl>
    </RetentionCard>
  );
}
