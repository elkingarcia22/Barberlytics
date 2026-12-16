import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarChart } from "@/components/charts";
import { Text } from "@/components/typography";
import { Progress } from "@/components/ui/progress";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { InfoCard } from "@/features/team/teamShared";
import { InfoCardSkeleton } from "@/features/customers2/loadingSilhouettes";
import { MIN_SAMPLE, bookedRate, liftOf } from "./campaignsModel";
import { useCampaignInsights, type CampaignInsights, type RateRow } from "./campaigns";

const CHART_HEIGHT = 220;

/**
 * «Lo que funcionó», debajo de las cifras de Campañas: todas las campañas que ya salieron juntas, para decidir la
 * próxima. A qué etapa le funcionó (de cada 100 a los que les llegó, cuántos reservaron), si el cupón movió la aguja
 * y cuánto reservan los que ya les tocaba volver frente a los que no —la diferencia es lo que traen las campañas—.
 */
export function CampaignsInsights() {
  const insights = useCampaignInsights();
  const data = insights.data;
  if (insights.isPending) return <InsightsSkeleton />;
  if (!data || data.byStage.length === 0) return null;
  return (
    <section className="mb-section grid shrink-0 gap-stack lg:grid-cols-2" data-testid="campaigns-insights">
      <StageChart data={data} />
      <Comparisons data={data} />
    </section>
  );
}

/** «Lo que funcionó» mientras llega: la gráfica por etapa y las comparaciones, con sus títulos. */
function InsightsSkeleton() {
  const t = useAppT();
  return (
    <section className="mb-section grid shrink-0 gap-stack lg:grid-cols-2">
      <BarChart title={t("campaigns.ins.stageTitle")} description={t("campaigns.ins.stageHint")} data={[]} seriesName={t("campaigns.ins.stageSeries")} horizontal height={CHART_HEIGHT} loading />
      <InfoCardSkeleton title={t("campaigns.ins.compareTitle")} description={t("campaigns.ins.compareHint")} rows={4} />
    </section>
  );
}

function StageChart({ data }: { data: CampaignInsights }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const rows = data.byStage.filter((row) => row.delivered > 0).map((row) => ({ label: t(STAGE_KEYS[row.stage]), value: bookedRate(row), row }));
  return (
    <BarChart
      title={t("campaigns.ins.stageTitle")}
      description={t("campaigns.ins.stageHint")}
      data={rows.map(({ label, value }) => ({ label, value }))}
      seriesName={t("campaigns.ins.stageSeries")}
      horizontal
      height={CHART_HEIGHT}
      summary={
        <ul>
          {rows.map(({ label, value, row }) => (
            <li key={label}>{t("campaigns.ins.stageRow", { stage: label, pct: value, booked: formatNumber(row.booked), delivered: formatNumber(row.delivered) })}</li>
          ))}
        </ul>
      }
      footer={t("campaigns.ins.stageFooter")}
      onChartReady={(instance) => instance.setOption({ xAxis: { max: 100, axisLabel: { formatter: "{value} %" } } })}
    />
  );
}

function Comparisons({ data }: { data: CampaignInsights }) {
  const t = useAppT();
  const couponLift = liftOf(data.coupon.with, data.coupon.without);
  const rhythmLift = liftOf(data.rhythm.due, data.rhythm.notDue);
  return (
    <InfoCard title={t("campaigns.ins.compareTitle")} description={t("campaigns.ins.compareHint")}>
      <div className="space-y-6">
        <Pair
          title={t("campaigns.ins.couponTitle")}
          verdict={couponLift === null ? t("campaigns.ins.fewPeople", { count: MIN_SAMPLE }) : couponLift > 0 ? t("campaigns.ins.couponHelps", { points: couponLift }) : t("campaigns.ins.couponNoHelp")}
          rows={[
            { label: t("campaigns.ins.withCoupon"), row: data.coupon.with },
            { label: t("campaigns.ins.withoutCoupon"), row: data.coupon.without },
          ]}
          testId="campaigns-coupon"
        />
        <Pair
          title={t("campaigns.ins.rhythmTitle")}
          verdict={t("campaigns.ins.rhythmVerdict", { extra: data.rhythm.notDue.booked, lift: rhythmLift ?? 0 })}
          rows={[
            { label: t("campaigns.ins.due"), row: data.rhythm.due },
            { label: t("campaigns.ins.notDue"), row: data.rhythm.notDue },
          ]}
          testId="campaigns-rhythm"
        />
      </div>
    </InfoCard>
  );
}

function Pair({ title, verdict, rows, testId }: { title: string; verdict: string; rows: { label: string; row: RateRow }[]; testId: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <div className="space-y-2" data-testid={testId}>
      <Text as="h3" size="sm" weight="semibold">
        {title}
      </Text>
      {rows.map(({ label, row }) => (
        <div key={label} className="space-y-1">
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
