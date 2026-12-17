import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useChartPalette, type EChartsOption } from "@/components/charts";
import type { ClientSatisfaction } from "./clientSatisfaction";
import type { SatisfactionResponse } from "./satisfactionTypes";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/**
 * La gráfica de sus calificaciones en el tiempo, una por respuesta (de la más vieja a la más nueva), con la línea de su
 * ponderado para ver si va por encima o por debajo. La usan este cajón y la ficha (Métricas › «Cómo vive sus visitas»).
 * `ordered` va en el mismo orden que los puntos: con él, un clic sabe qué respuesta es.
 */
export function useRatingTimeline(row: ClientSatisfaction | null): { option: EChartsOption; ordered: readonly SatisfactionResponse[] } {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const ordered = React.useMemo(() => (row ? [...row.responses].reverse() : []), [row]);
  const weighted = row?.weighted ?? 0;
  const option: EChartsOption = React.useMemo(
    () => ({
      grid: { left: 8, right: 16, top: 16, bottom: 8, containLabel: true },
      tooltip: { trigger: "axis" },
      xAxis: { type: "category", data: ordered.map((item) => formatDate(new Date(item.answeredAt), SHORT)), axisTick: { show: false } },
      yAxis: { type: "value", min: 1, max: 5, interval: 1, splitLine: { lineStyle: { type: "dashed", opacity: 0.4 } } },
      series: [
        {
          type: "line",
          name: t("book.sat.column.rating"),
          data: ordered.map((item) => ({ value: item.rating, itemStyle: { color: item.rating <= 2 ? palette.negative : palette.brand } })),
          smooth: 0.3,
          symbol: "circle",
          symbolSize: 9,
          lineStyle: { color: palette.brand, width: 2 },
          markLine: {
            silent: true,
            symbol: "none",
            label: { formatter: t("book.sat.client.weightedLine", { value: formatNumber(weighted, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }), position: "insideStartTop", color: palette.neutral },
            lineStyle: { color: palette.neutral, type: "dashed" },
            data: [{ yAxis: weighted }],
          },
        },
      ],
    }),
    [ordered, palette, weighted, formatDate, formatNumber, t]
  );
  return { option, ordered };
}

