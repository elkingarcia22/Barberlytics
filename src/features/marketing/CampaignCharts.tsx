import * as React from "react";
import * as echarts from "echarts/core";
import { FunnelChart } from "echarts/charts";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarList, ChartCard, DistributionBar, SegmentDonut, WaffleChart, goldCss, useChartClick, useChartPalette, type EChartsOption } from "@/components/charts";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/features/calendar/calendarFormat";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { cn } from "@/lib/utils";
import { FUNNEL_KEYS, REPLY_SPEEDS, funnelOpacity, withAlpha, SPEED_KEYS, couponUseOf, cumulativeOf, replySpeedsOf, resultColor, stagesOf, type CampaignChartDetail } from "./campaignPageModel";
import { PERSON_KEYS, PERSON_RESULTS, countByResult, funnelOf, pct, rhythmSplitOf, type PersonResult } from "./campaignsModel";
import type { CampaignDetail } from "./campaigns";

/**
 * Las gráficas de «Datos y métricas» en la página de una campaña: cada una con una forma distinta a la de al lado y en
 * dorado (rojo solo para lo que falló). Tocar una parte abre su cajón con las personas que hay detrás.
 */

// El embudo solo lo usa esta página: se registra aquí y no en todo el sistema, como el medidor de MetricMiniCharts.
echarts.use([FunnelChart]);

const CHART_HEIGHT = 260;

interface ChartProps {
  data: CampaignDetail;
  onDetail: (detail: CampaignChartDetail) => void;
  className?: string;
}

const seeDetail = (label: string, onClick: () => void, testId: string) => <FieldAction label={label} onClick={onClick} testId={testId} />;

/** De los elegidos a los que pagaron, como embudo: el ancho de cada tramo es cuántos quedan. */
export function CampaignFunnelChart({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const steps = React.useMemo(() => funnelOf(data), [data]);
  const option: EChartsOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item", formatter: (item: unknown) => { const { name, value } = item as { name: string; value: number }; return `${name}: ${formatNumber(value)}`; } },
      series: [
        {
          type: "funnel",
          sort: "none",
          left: "4%",
          width: "58%",
          top: 8,
          bottom: 8,
          minSize: "14%",
          gap: 3,
          label: { show: true, position: "right", formatter: (item: { name: string; value: number; dataIndex: number }) => `${item.name}  {v|${formatNumber(item.value)}}${item.dataIndex > 0 ? `  {p|${pct(steps[item.dataIndex].value, steps[item.dataIndex].of)} %}` : ""}`, rich: { v: { fontWeight: 600 }, p: { opacity: 0.6 } } },
          labelLine: { show: false },
          itemStyle: { borderWidth: 0 },
          data: steps.map((step, index) => ({ name: t(FUNNEL_KEYS[step.id]), value: step.value, itemStyle: { color: withAlpha(palette.gold[0], funnelOpacity(index)) } })),
        },
      ],
    }),
    [steps, palette, formatNumber, t],
  );
  const onReady = useChartClick((click) => {
    const step = steps[click.dataIndex];
    if (step) onDetail({ kind: "step", tab: step.id });
  });
  const left = steps[0].value - data.recipients;
  return (
    <div className={cn("flex flex-col", className)} data-testid="campaign-funnel">
      <ChartCard
        className="flex-1"
        title={t("campaigns.funnel.title")}
        description={left > 0 ? t("campaigns.funnel.hintLeft", { count: formatNumber(left) }) : t("campaigns.funnel.hint")}
        option={option}
        height={CHART_HEIGHT}
        onChartReady={onReady}
        actions={seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "step" }), "campaign-funnel-detail")}
      />
    </div>
  );
}

/** Las reservas de cada día de la ventana en barras, y su suma en una línea: se ve cuándo dejó de traer gente. */
export function CampaignDaysChart({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const palette = useChartPalette();
  const cumulative = React.useMemo(() => cumulativeOf(data.days), [data.days]);
  const option: EChartsOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      legend: { bottom: 0, data: [t("campaigns.days.series"), t("campaigns.days.total")] },
      grid: { left: 8, right: 8, top: 16, bottom: 32, containLabel: true },
      xAxis: { type: "category", data: data.days.map((day) => t("campaigns.days.label", { day: day.day })) },
      yAxis: [
        { type: "value", minInterval: 1 },
        { type: "value", minInterval: 1, splitLine: { show: false } },
      ],
      series: [
        { name: t("campaigns.days.series"), type: "bar", barMaxWidth: 26, data: data.days.map((day) => day.booked), itemStyle: { color: palette.gold[0], borderRadius: [6, 6, 0, 0] } },
        { name: t("campaigns.days.total"), type: "line", yAxisIndex: 1, smooth: true, symbol: "circle", symbolSize: 6, data: cumulative, lineStyle: { color: palette.gold[2], width: 2 }, itemStyle: { color: palette.gold[2] } },
      ],
    }),
    [data.days, cumulative, palette, t],
  );
  const onReady = useChartClick((click) => {
    const day = data.days[click.dataIndex];
    if (day && day.booked > 0) onDetail({ kind: "day", tab: String(day.day) });
  });
  const empty = data.days.every((day) => day.booked === 0);
  return (
    <ChartCard
      className={className}
      title={t("campaigns.days.title")}
      description={t("campaigns.days.hintTotal", { count: cumulative.at(-1) ?? 0 })}
      option={option}
      height={CHART_HEIGHT}
      empty={empty}
      onChartReady={onReady}
      actions={empty ? undefined : seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "day" }), "campaign-days-detail")}
    />
  );
}

/** Qué pasó con cada persona, en un anillo: el centro dice cuántas son o, al pasar por una parte, cuántas hay en ella. */
export function CampaignResultsCard({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [focus, setFocus] = React.useState<string | null>(null);
  const counts = countByResult(data.people);
  const parts = PERSON_RESULTS.filter((result) => (counts.get(result) ?? 0) > 0).map((result) => ({ id: result, value: counts.get(result) ?? 0, color: resultColor(result) }));
  const focused = parts.find((part) => part.id === focus);
  return (
    <RetentionCard
      className={className}
      title={t("campaigns.results.title")}
      description={t("campaigns.results.hint")}
      aside={seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "result" }), "campaign-results-detail")}
      testId="campaign-results"
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <SegmentDonut size={184} thickness={22} segments={parts} focusId={focus} onFocusChange={setFocus} onSelect={(id) => onDetail({ kind: "result", tab: id as PersonResult })}>
          <span className="text-3xl font-semibold tabular-nums leading-none text-text-primary">{formatNumber(focused?.value ?? data.people.length)}</span>
          <span className="max-w-24 text-xs text-text-muted">{focused ? t(PERSON_KEYS[focused.id]) : t("campaigns.results.center")}</span>
        </SegmentDonut>
        <ul className="flex flex-wrap justify-center gap-x-1 gap-y-1">
          {parts.map((part) => (
            <li key={part.id}>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 px-2 text-xs font-normal text-text-secondary"
                onClick={() => onDetail({ kind: "result", tab: part.id })}
                onMouseEnter={() => setFocus(part.id)}
                onMouseLeave={() => setFocus(null)}
                data-testid={`campaign-result-${part.id}`}
              >
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: part.color }} />
                {t(PERSON_KEYS[part.id])}
                <span className="text-sm font-semibold tabular-nums text-text-primary">{formatNumber(part.value)}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </RetentionCard>
  );
}

/** A quién le funcionó: de cada etapa, cuántos de cada cien a los que les llegó reservaron. */
export function CampaignStagesCard({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const rows = stagesOf(data.people);
  return (
    <div className={cn("flex flex-col", className)} data-testid="campaign-stages">
      <BarList
        className="flex-1"
        title={t("campaigns.stages.title")}
        description={t("campaigns.stages.hint")}
        items={rows.map((row) => ({ id: row.stage, label: t(STAGE_KEYS[row.stage]), value: row.rate, meta: t("campaigns.stages.meta", { booked: formatNumber(row.booked), delivered: formatNumber(row.delivered) }) }))}
        formatValue={(value) => `${value} %`}
        sorted={false}
        onItemClick={(id) => onDetail({ kind: "stage", tab: id as CampaignDetail["people"][number]["stage"] })}
        actions={rows.length > 0 ? seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "stage" }), "campaign-stages-detail") : undefined}
        emptyLabel={t("campaigns.stages.none")}
      />
    </div>
  );
}

/** ¿Las trajo la campaña? De cada cien que reservaron, los cuadros fuertes no les tocaba volver: son lo de más. */
export function CampaignRhythmCard({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [focus, setFocus] = React.useState<string | null>(null);
  const split = rhythmSplitOf(data.people);
  const booked = split.due.booked + split.notDue.booked;
  const sides = [
    { id: "notDue", label: t("campaigns.ins.notDue"), side: split.notDue, color: goldCss(0) },
    { id: "due", label: t("campaigns.ins.due"), side: split.due, color: goldCss(3) },
  ] as const;
  return (
    <RetentionCard
      className={className}
      title={t("campaigns.extra.title")}
      description={t("campaigns.extra.hintWaffle")}
      aside={booked > 0 ? seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "rhythm" }), "campaign-extra-detail") : undefined}
      testId="campaign-extra"
    >
      {booked === 0 ? (
        <Text size="sm" tone="muted">
          {t("campaigns.extra.none")}
        </Text>
      ) : (
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <WaffleChart size={168} segments={sides.map((item) => ({ id: item.id, value: item.side.booked, color: item.color }))} focusId={focus} onFocusChange={setFocus} onSelect={(id) => onDetail({ kind: "rhythm", tab: id as "due" | "notDue" })} />
          <div className="flex min-w-32 flex-1 flex-col gap-1">
            <span className="px-2 font-display text-2xl font-semibold tabular-nums text-text-primary">{t("campaigns.extra.badge", { count: formatNumber(split.notDue.booked) })}</span>
            {sides.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onDetail({ kind: "rhythm", tab: item.id })}
                onMouseEnter={() => setFocus(item.id)}
                onMouseLeave={() => setFocus(null)}
                data-testid={`campaign-extra-${item.id}`}
                className={cn("flex flex-col gap-0.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-fast hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", focus === item.id && "bg-muted/60")}
              >
                <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                  <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.label}
                </span>
                <span className="pl-3.5 text-xs tabular-nums text-text-muted">{t("campaigns.ins.rate", { pct: pct(item.side.booked, item.side.delivered), booked: formatNumber(item.side.booked), delivered: formatNumber(item.side.delivered) })}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </RetentionCard>
  );
}

/** Qué tan rápido respondieron, desde que les llegó: una barra repartida por tramos. */
export function CampaignSpeedCard({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const speeds = replySpeedsOf(data.people);
  const replied = REPLY_SPEEDS.reduce((sum, speed) => sum + speeds[speed], 0);
  const fast = speeds.hour + speeds.sixHours;
  return (
    <RetentionCard
      className={className}
      title={t("campaigns.speed.title")}
      description={t("campaigns.speed.hint", { count: formatNumber(replied) })}
      aside={replied > 0 ? seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "speed" }), "campaign-speed-detail") : undefined}
      testId="campaign-speed"
    >
      {replied > 0 && (
        <div className="flex items-baseline gap-2">
          <span className="font-display text-3xl font-semibold tabular-nums text-text-primary">{pct(fast, replied)}%</span>
          <Text as="span" size="sm" tone="muted">
            {t("campaigns.speed.fast")}
          </Text>
        </div>
      )}
      <DistributionBar legend="row" segments={REPLY_SPEEDS.map((speed) => ({ id: speed, label: t(SPEED_KEYS[speed]), value: speeds[speed] }))} emptyLabel={t("campaigns.speed.none")} />
    </RetentionCard>
  );
}

/** El cupón: de los que reservaron, cuántos lo usaron (medio anillo) y lo que dejó cada lado en promedio. */
export function CampaignCouponCard({ data, onDetail, className }: ChartProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const use = couponUseOf(data.people);
  const parts = [
    { id: "with", value: use.used, color: goldCss(0) },
    { id: "without", value: use.booked - use.used, color: goldCss(4) },
  ];
  const ticket = (value: number | null) => (value === null ? "—" : formatMoney(value));
  return (
    <RetentionCard
      className={className}
      title={t("campaigns.coupon.title", { code: data.couponCode ?? "" })}
      description={t("campaigns.coupon.hint")}
      aside={use.booked > 0 ? seeDetail(t("book.act.seeDetail"), () => onDetail({ kind: "coupon" }), "campaign-coupon-detail") : undefined}
      testId="campaign-coupon"
    >
      {use.booked === 0 ? (
        <Text size="sm" tone="muted">
          {t("campaigns.coupon.none")}
        </Text>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <SegmentDonut half size={180} thickness={18} segments={parts} onSelect={(id) => onDetail({ kind: "coupon", tab: id as "with" | "without" })}>
            <span className="text-3xl font-semibold tabular-nums leading-none text-text-primary">{use.rate}%</span>
            <span className="text-xs text-text-muted">{t("campaigns.coupon.center", { used: formatNumber(use.used), booked: formatNumber(use.booked) })}</span>
          </SegmentDonut>
          <dl className="grid w-full grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-text-muted">{t("campaigns.coupon.ticketWith")}</dt>
              <dd className="font-semibold tabular-nums">{ticket(use.ticketWith)}</dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">{t("campaigns.coupon.ticketWithout")}</dt>
              <dd className="font-semibold tabular-nums">{ticket(use.ticketWithout)}</dd>
            </div>
          </dl>
        </div>
      )}
    </RetentionCard>
  );
}
