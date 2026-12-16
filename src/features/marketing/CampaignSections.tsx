import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ChartCard, MetricCard, MetricRing, useChartPalette, type EChartsOption } from "@/components/charts";
import { Text } from "@/components/typography";
import { Progress } from "@/components/ui/progress";
import { useMoney } from "@/features/calendar/calendarFormat";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { usePhaseDetail } from "./campaignsCells";
import { funnelOf, hasResults, pct, rhythmSplitOf, type FunnelStep } from "./campaignsModel";
import type { CampaignDetail } from "./campaigns";

const FUNNEL_KEYS = { chosen: "campaigns.funnel.chosen", delivered: "campaigns.funnel.delivered", replied: "campaigns.funnel.replied", booked: "campaigns.funnel.booked", paid: "campaigns.funnel.paid" } as const;
const FUNNEL_OF_KEYS = { chosen: null, delivered: "campaigns.funnel.ofChosen", replied: "campaigns.funnel.ofDelivered", booked: "campaigns.funnel.ofDelivered", paid: "campaigns.funnel.ofBooked" } as const;
const CHART_HEIGHT = 240;

/** Las piezas de la página de una campaña (`CampaignPage`): sus cifras, el embudo, las reservas por día, lo de más y el mensaje. */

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

/** De los elegidos a los que vinieron y pagaron, con lo que se fue quedando en cada paso. */
export function CampaignFunnel({ data, className }: { data: CampaignDetail; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const steps = funnelOf(data);
  const top = steps[0].value;
  const excluded = Object.entries(data.excluded).filter(([, count]) => count > 0);
  const stepHint = (step: FunnelStep) => {
    if (step.id === "chosen") return excluded.length > 0 ? t("campaigns.funnel.excluded", { count: formatNumber(top - data.recipients), why: excluded.map(([key, count]) => `${formatNumber(count)} ${t(`campaigns.excluded.${key}` as "campaigns.excluded.noConsent").toLowerCase()}`).join(", ") }) : null;
    const key = FUNNEL_OF_KEYS[step.id];
    return key ? t(key, { pct: pct(step.value, step.of) }) : null;
  };
  return (
    <RetentionCard className={className} title={t("campaigns.funnel.title")} description={t("campaigns.funnel.hint")} testId="campaign-funnel-card">
      <ol className="flex flex-col gap-3" data-testid="campaign-funnel">
        {steps.map((step) => (
          <li key={step.id} className="flex flex-col gap-1" data-step={step.id}>
            <div className="flex items-baseline justify-between gap-3">
              <Text as="span" size="sm" weight="medium">
                {t(FUNNEL_KEYS[step.id])}
              </Text>
              <Text as="span" size="sm" weight="semibold" tabular>
                {formatNumber(step.value)}
              </Text>
            </div>
            <Progress value={pct(step.value, top)} aria-label={`${t(FUNNEL_KEYS[step.id])}: ${formatNumber(step.value)}`} />
            {stepHint(step) && (
              <Text as="p" size="xs" tone="muted">
                {stepHint(step)}
              </Text>
            )}
          </li>
        ))}
      </ol>
    </RetentionCard>
  );
}

/** Cuántos pidieron cita cada día de su ventana de 14. Son personas: el eje va de uno en uno, sin medios. */
export function CampaignDays({ data, className }: { data: CampaignDetail; className?: string }) {
  const t = useAppT();
  const palette = useChartPalette();
  const option: EChartsOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      grid: { left: 8, right: 8, top: 16, bottom: 8, containLabel: true },
      xAxis: { type: "category", data: data.days.map((day) => t("campaigns.days.label", { day: day.day })) },
      yAxis: { type: "value", minInterval: 1 },
      series: [{ name: t("campaigns.days.series"), type: "bar", barMaxWidth: 28, data: data.days.map((day) => day.booked), itemStyle: { color: palette.gold[0], borderRadius: [6, 6, 0, 0] } }],
    }),
    [data.days, palette, t],
  );
  return <ChartCard className={className} title={t("campaigns.days.title")} description={t("campaigns.days.hint")} option={option} height={CHART_HEIGHT} empty={data.days.every((day) => day.booked === 0)} />;
}

/** ¿Las trajo la campaña? Les tocaba volver frente a no les tocaba: lo de los segundos es lo que volvió de más. */
export function CampaignExtra({ data, className }: { data: CampaignDetail; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const split = rhythmSplitOf(data.people);
  const rows = [
    { id: "due", label: t("campaigns.ins.due"), side: split.due },
    { id: "notDue", label: t("campaigns.ins.notDue"), side: split.notDue },
  ];
  return (
    <RetentionCard className={className} title={t("campaigns.extra.title")} description={t("campaigns.extra.hint")} aside={<Text size="sm" weight="semibold">{t("campaigns.extra.badge", { count: formatNumber(split.notDue.booked) })}</Text>} testId="campaign-extra">
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.id} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <Text as="span" size="sm">
                {row.label}
              </Text>
              <Text as="span" size="sm" weight="semibold" tabular>
                {t("campaigns.ins.rate", { pct: pct(row.side.booked, row.side.delivered), booked: formatNumber(row.side.booked), delivered: formatNumber(row.side.delivered) })}
              </Text>
            </div>
            <Progress value={pct(row.side.booked, row.side.delivered)} aria-label={`${row.label}: ${pct(row.side.booked, row.side.delivered)} %`} />
          </div>
        ))}
        <Text as="p" size="xs" tone="muted">
          {t("campaigns.extra.verdict", { extra: formatNumber(split.notDue.booked), due: formatNumber(split.due.booked) })}
        </Text>
      </div>
    </RetentionCard>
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
