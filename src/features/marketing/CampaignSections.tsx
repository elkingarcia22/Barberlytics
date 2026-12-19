import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricRow } from "@/components/blocks";
import { Text } from "@/components/typography";
import { CampaignTotalsRow } from "./CampaignsOverviewCards";
import { usePhaseDetail } from "./campaignsCells";
import { hasResults } from "./campaignsModel";
import type { CampaignDetail } from "./campaigns";
import { InfoCard } from "@/components/layout";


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
  const usd = useUsd();
  const phaseDetail = usePhaseDetail();
  const { results } = data;
  const shared = { label: t("campaigns.page.numbers"), testId: "campaign-numbers" };
  if (hasResults(data))
    return (
      <CampaignTotalsRow
        {...shared}
        totals={{ booked: results.bookedClients, sent: results.sent, extra: results.extraClients, revenue: results.revenue, paid: results.paidClients, roi: results.revenue === 0 ? null : results.roi, cost: results.cost }}
      />
    );
  const left = Object.values(data.excluded).reduce((sum, count) => sum + count, 0);
  return (
    <MetricRow
      {...shared}
      items={[
        { label: t("campaigns.page.pending"), value: formatNumber(results.scheduled), caption: phaseDetail(data), tone: "brand", icon: "send" },
        { label: t("campaigns.funnel.chosen"), value: formatNumber(data.recipients + left), caption: left > 0 ? t("campaigns.page.excluded", { count: formatNumber(left) }) : t("campaigns.page.allCan"), tone: "brand", icon: "users" },
        { label: t("campaigns.message.cost"), value: usd(results.cost), caption: t("campaigns.page.costCaption"), tone: "warning", icon: "chart" },
      ]}
    />
  );
}

/** Lo que salió: el texto, el cupón con sus usos y lo que costaron los mensajes. */
export function CampaignMessage({ data, className }: { data: CampaignDetail; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const usd = useUsd();
  return (
    <InfoCard accent className={className} title={t("campaigns.message.title")} description={t("campaigns.message.hint")} testId="campaign-message">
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
    </InfoCard>
  );
}
