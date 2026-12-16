import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ChartCard, useChartClick, useChartPalette, type EChartsOption } from "@/components/charts";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { Text } from "@/components/typography";
import { Progress } from "@/components/ui/progress";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { usePhaseDetail } from "@/features/marketing/campaignsCells";
import { MIN_SAMPLE, bookedRate, liftOf, pct } from "@/features/marketing/campaignsModel";
import type { Campaign, CampaignInsights, RateRow } from "@/features/marketing/campaigns";
import { cn } from "@/lib/utils";
import { rankedCampaignsOf, stagesWithPeopleOf, type CampaignStage } from "./campaignsSummaryModel";

const STAGE_CHART_HEIGHT = 240;
const RANK_ROWS = 6;

/**
 * Las cifras de todas las campañas en Métricas (antes estaban encima de la tabla de Campañas): cuál funcionó, a qué
 * etapa le funciona y si el cupón o el ritmo cambian algo. Tocar una campaña o una etapa abre su detalle en el cajón.
 */

/** Qué campaña funcionó: las que ya salieron, de la que más reservas trajo por mensaje a la que menos. */
export function CampaignRanking({ items, onCampaign, className }: { items: readonly Campaign[] | undefined; onCampaign: (id?: string) => void; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const phaseDetail = usePhaseDetail();
  const ranked = items ? rankedCampaignsOf(items) : [];
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.dash.campaignRank")}
      description={t("loyalty.dash.campaignRankHint")}
      aside={ranked.length > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={() => onCampaign()} testId="loyalty-campaigns-detail" /> : undefined}
      testId="loyalty-campaigns"
    >
      {!items ? (
        <LoadingRegion>
          <SkeletonList rows={5} avatar={false} />
        </LoadingRegion>
      ) : ranked.length === 0 ? (
        <p className="text-sm text-text-muted">{t("loyalty.dash.campaignsEmpty")}</p>
      ) : (
        <ul className="flex flex-col">
          {ranked.slice(0, RANK_ROWS).map((item, index) => {
            const rate = pct(item.results.bookedClients, item.results.sent);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onCampaign(item.id)}
                  aria-label={t("loyalty.dash.campaignRow", { name: item.name, pct: rate })}
                  className={cn("flex w-full flex-col gap-1.5 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", index > 0 && "border-t border-border-subtle")}
                  data-testid={`loyalty-campaign-${item.id}`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <Text as="span" size="sm" weight="medium" className="truncate">
                        {item.name}
                      </Text>
                      <Text as="span" size="xs" tone="muted" className="truncate">
                        {`${phaseDetail(item)} · ${t("loyalty.dash.campaignRowMeta", { booked: formatNumber(item.results.bookedClients), sent: formatNumber(item.results.sent) })}`}
                      </Text>
                    </span>
                    <Text as="span" weight="semibold" className="shrink-0 tabular-nums">
                      {`${rate} %`}
                    </Text>
                  </span>
                  <Progress value={rate} className="h-1.5" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </RetentionCard>
  );
}

/** A qué etapa le funcionan: de cada 100 a los que les llegó en cada una, cuántos reservaron. Tocar una abre su detalle. */
export function CampaignStageChart({ insights, onStage, className }: { insights: CampaignInsights | undefined; onStage: (stage?: CampaignStage) => void; className?: string }) {
  const t = useAppT();
  const palette = useChartPalette();
  const rows = React.useMemo(() => (insights ? stagesWithPeopleOf(insights) : []), [insights]);
  const option: EChartsOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (value: unknown) => `${String(value)} %` },
      grid: { left: 8, right: 8, top: 16, bottom: 8, containLabel: true },
      xAxis: { type: "category", data: rows.map((row) => t(STAGE_KEYS[row.stage])) },
      yAxis: { type: "value", max: 100, axisLabel: { formatter: "{value} %" } },
      series: [{ name: t("campaigns.ins.stageSeries"), type: "bar", barMaxWidth: 36, data: rows.map((row) => bookedRate(row)), itemStyle: { color: palette.gold[0], borderRadius: [6, 6, 0, 0] } }],
    }),
    [rows, palette, t],
  );
  const onReady = useChartClick((click) => {
    const row = rows[click.dataIndex];
    if (row) onStage(row.stage);
  });
  return (
    <ChartCard
      className={className}
      title={t("campaigns.ins.stageTitle")}
      description={t("campaigns.ins.stageHint")}
      option={option}
      height={STAGE_CHART_HEIGHT}
      loading={!insights}
      empty={insights !== undefined && rows.length === 0}
      onChartReady={onReady}
      actions={rows.length > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={() => onStage()} testId="loyalty-campaign-stages-detail" /> : undefined}
    />
  );
}

/** Con o sin cupón, y les tocaba volver o no: si el cupón mueve la aguja y lo que traen de más. */
export function CampaignCompare({ insights, className }: { insights: CampaignInsights | undefined; className?: string }) {
  const t = useAppT();
  if (!insights) {
    return (
      <RetentionCard className={className} title={t("campaigns.ins.compareTitle")} description={t("campaigns.ins.compareHint")}>
        <LoadingRegion>
          <SkeletonList rows={4} avatar={false} />
        </LoadingRegion>
      </RetentionCard>
    );
  }
  const couponLift = liftOf(insights.coupon.with, insights.coupon.without);
  const rhythmLift = liftOf(insights.rhythm.due, insights.rhythm.notDue);
  return (
    <RetentionCard className={className} title={t("campaigns.ins.compareTitle")} description={t("campaigns.ins.compareHint")} testId="campaigns-insights">
      <div className="grid gap-6 md:grid-cols-2">
        <Pair
          title={t("campaigns.ins.couponTitle")}
          verdict={couponLift === null ? t("campaigns.ins.fewPeople", { count: MIN_SAMPLE }) : couponLift > 0 ? t("campaigns.ins.couponHelps", { points: couponLift }) : t("campaigns.ins.couponNoHelp")}
          rows={[
            { label: t("campaigns.ins.withCoupon"), row: insights.coupon.with },
            { label: t("campaigns.ins.withoutCoupon"), row: insights.coupon.without },
          ]}
          testId="campaigns-coupon"
        />
        <Pair
          title={t("campaigns.ins.rhythmTitle")}
          verdict={t("campaigns.ins.rhythmVerdict", { extra: insights.rhythm.notDue.booked, lift: rhythmLift ?? 0 })}
          rows={[
            { label: t("campaigns.ins.due"), row: insights.rhythm.due },
            { label: t("campaigns.ins.notDue"), row: insights.rhythm.notDue },
          ]}
          testId="campaigns-rhythm"
        />
      </div>
    </RetentionCard>
  );
}

function Pair({ title, verdict, rows, testId }: { title: string; verdict: string; rows: { label: string; row: RateRow }[]; testId: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <div className="flex flex-col gap-2" data-testid={testId}>
      <Text as="h4" size="sm" weight="semibold">
        {title}
      </Text>
      {rows.map(({ label, row }) => (
        <div key={label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <Text as="span" size="sm">
              {label}
            </Text>
            <Text as="span" size="sm" weight="semibold" tabular>
              {t("campaigns.ins.rate", { pct: bookedRate(row), booked: formatNumber(row.booked), delivered: formatNumber(row.delivered) })}
            </Text>
          </div>
          <Progress value={bookedRate(row)} aria-label={`${label}: ${bookedRate(row)} %`} />
        </div>
      ))}
      <Text as="p" size="xs" tone="muted">
        {verdict}
      </Text>
    </div>
  );
}
