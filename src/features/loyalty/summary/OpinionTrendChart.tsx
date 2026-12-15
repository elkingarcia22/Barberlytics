import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { ChartCard, useChartClick, useChartPalette, type EChartsOption } from "@/components/charts";
import { SegmentedControl } from "@/components/selection";
import { sentimentCountsOf, type Sentiment } from "@/features/customers2/satisfaction/satisfactionModel";
import { SENTIMENT_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { monthDate, type OpinionMonth } from "./summaryModel";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const CHART_HEIGHT = 260;

/** Lo que se puede mirar mes a mes. */
const MEASURES = ["rating", "csat", "nps", "sentiment"] as const;
type Measure = (typeof MEASURES)[number];
const MEASURE_KEYS: Readonly<Record<Measure, AppMessageKey>> = { rating: "loyalty.trend.rating", csat: "loyalty.trend.csat", nps: "loyalty.trend.nps", sentiment: "loyalty.trend.sentiment" };
const HINT_KEYS: Readonly<Record<Measure, AppMessageKey>> = { rating: "loyalty.trend.ratingHint", csat: "loyalty.trend.csatHint", nps: "loyalty.trend.npsHint", sentiment: "loyalty.trend.sentimentHint" };
/** El eje de cada línea: las estrellas, el porcentaje de contentos y el índice de recomendación. */
const AXIS: Readonly<Record<Exclude<Measure, "sentiment">, { min: number; max: number; interval: number }>> = { rating: { min: 1, max: 5, interval: 1 }, csat: { min: 0, max: 100, interval: 25 }, nps: { min: -100, max: 100, interval: 50 } };
/** De abajo arriba: lo bueno es la base y lo malo queda a la vista, encima. */
const STACK: readonly Sentiment[] = ["positive", "mixed", "negative"];

interface OpinionTrendChartProps {
  months: readonly OpinionMonth[];
  onMonth: (month: string) => void;
  className?: string;
}

/**
 * La tendencia de la satisfacción, mes a mes: la calificación, los contentos o el NPS como línea sobre cuántos
 * contestaron, o los comentarios repartidos por cómo suenan. Tocar un mes abre su detalle.
 */
export function OpinionTrendChart({ months, onMonth, className }: OpinionTrendChartProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const [measure, setMeasure] = React.useState<Measure>("rating");
  const total = months.reduce((sum, row) => sum + row.summary.count, 0);
  const option: EChartsOption = React.useMemo(() => {
    const base = {
      tooltip: { trigger: "axis" as const },
      grid: { left: 8, right: 8, top: 16, bottom: 36, containLabel: true },
      xAxis: { type: "category" as const, data: months.map((row) => formatDate(monthDate(row.month), MONTH).replace(".", "")) },
    };
    if (measure === "sentiment") {
      const colors: Readonly<Record<Sentiment, string>> = { positive: palette.brand, mixed: palette.gold[1] ?? palette.neutral, negative: palette.negative };
      const counts = months.map((row) => sentimentCountsOf(row.items));
      return {
        ...base,
        legend: { bottom: 0 },
        yAxis: { type: "value", minInterval: 1 },
        series: STACK.map((id, index) => ({ name: t(SENTIMENT_KEYS[id]), type: "bar", stack: "sentiment", barMaxWidth: 28, data: counts.map((row) => row[id]), itemStyle: { color: colors[id], borderRadius: index === STACK.length - 1 ? [6, 6, 0, 0] : 0 } })),
      };
    }
    const valueOf = { rating: (row: OpinionMonth) => row.summary.average, csat: (row: OpinionMonth) => row.summary.csat, nps: (row: OpinionMonth) => row.summary.nps }[measure];
    return {
      ...base,
      legend: { bottom: 0 },
      yAxis: [
        { type: "value", minInterval: 1 },
        { type: "value", ...AXIS[measure], splitLine: { show: false } },
      ],
      series: [
        { name: t("loyalty.dash.answers"), type: "bar", data: months.map((row) => row.summary.count), barMaxWidth: 28, itemStyle: { color: palette.gold[palette.gold.length - 1] ?? palette.neutral, borderRadius: [6, 6, 0, 0] } },
        { name: t(MEASURE_KEYS[measure]), type: "line", yAxisIndex: 1, smooth: true, symbolSize: 8, connectNulls: true, data: months.map(valueOf), itemStyle: { color: palette.brand }, lineStyle: { width: 3, color: palette.brand } },
      ],
    };
  }, [formatDate, measure, months, palette, t]);
  const onReady = useChartClick((click) => {
    const row = months[click.dataIndex];
    if (row && row.summary.count > 0) onMonth(row.month);
  });
  return (
    <ChartCard
      className={className}
      title={t("loyalty.trend.title")}
      description={t(HINT_KEYS[measure], { count: formatNumber(total) })}
      filters={<SegmentedControl size="sm" ariaLabel={t("loyalty.trend.measure")} value={measure} onChange={(value) => setMeasure(value as Measure)} options={MEASURES.map((id) => ({ value: id, label: t(MEASURE_KEYS[id]) }))} />}
      option={option}
      height={CHART_HEIGHT}
      empty={total === 0}
      onChartReady={onReady}
    />
  );
}
