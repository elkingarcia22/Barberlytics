import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { EChart, useChartClick, useChartPalette, type EChartsOption } from "@/components/charts";
import type { ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { clientPointsOf, type ClientPoint } from "./summaryModel";

const MAP_HEIGHT = 240;
const DOT = 12;
const DOT_MAX = 28;
/** Cuántos nombres caben en la ayuda de un punto con varios clientes. */
const NAMES_SHOWN = 5;

/** La ayuda de un punto como elemento y no como HTML: los nombres los escriben personas. */
function tooltipOf(lines: readonly string[]): HTMLElement {
  const box = document.createElement("div");
  for (const line of lines) {
    const row = document.createElement("div");
    row.textContent = line;
    box.append(row);
  }
  return box;
}

interface ClientMapProps {
  rows: readonly ClientSatisfaction[];
  /** Al tocar un punto: sus clientes (los que están en el mismo sitio comparten punto). */
  onPoint: (clientIds: readonly string[]) => void;
}

/**
 * Cada cliente como un punto: a la derecha los que mejoran, a la izquierda los que empeoran, y más arriba cuanto mejor
 * nos califican. Abajo a la izquierda están los que más urge cuidar. Quien calificó una sola vez no tiene rumbo y no sale.
 */
export function ClientMap({ rows, onPoint }: ClientMapProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const points = React.useMemo(() => clientPointsOf(rows), [rows]);
  const option: EChartsOption = React.useMemo(() => {
    const colors: Readonly<Record<ClientPoint["trend"], string>> = { up: palette.brand, steady: palette.gold[1] ?? palette.neutral, down: palette.negative };
    const reach = Math.max(1, Math.ceil(Math.max(0, ...points.map((point) => Math.abs(point.delta)))));
    const one = (value: number) => formatNumber(value, { maximumFractionDigits: 1 });
    const signed = (value: number) => `${value > 0 ? "+" : ""}${one(value)}`;
    return {
      tooltip: {
        trigger: "item",
        formatter: (params: { dataIndex: number }) => {
          const point = points[params.dataIndex];
          if (!point) return "";
          const extra = point.clients.length - NAMES_SHOWN;
          return tooltipOf([...point.clients.slice(0, NAMES_SHOWN).map((client) => client.name), ...(extra > 0 ? [`+${extra}`] : []), `${one(point.weighted)} ★ · ${signed(point.delta)}`]);
        },
      },
      grid: { left: 4, right: 12, top: 12, bottom: 24, containLabel: true },
      xAxis: { type: "value", min: -reach, max: reach, interval: 1, name: t("loyalty.map.axis"), nameLocation: "middle", nameGap: 26, nameTextStyle: { color: palette.neutral, fontSize: 11 }, axisLabel: { formatter: signed }, splitLine: { show: false } },
      yAxis: { type: "value", min: 1, max: 5, interval: 1, axisLabel: { formatter: (value: number) => `${value} ★` } },
      series: [
        {
          type: "scatter",
          data: points.map((point) => ({ value: [point.delta, point.weighted], symbolSize: Math.min(DOT_MAX, DOT * Math.sqrt(point.clients.length)), itemStyle: { color: colors[point.trend], opacity: 0.9 } })),
          markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: palette.neutral, type: "dashed", opacity: 0.6 }, data: [{ xAxis: 0 }] },
        },
      ],
    };
  }, [formatNumber, palette, points, t]);
  const onReady = useChartClick((click) => {
    const point = points[click.dataIndex];
    if (point) onPoint(point.clients.map((client) => client.id));
  });
  if (points.length === 0) return <p className="text-sm text-text-muted">{t("loyalty.map.empty")}</p>;
  return (
    <div role="img" aria-label={t("loyalty.map.aria")}>
      <EChart option={option} height={MAP_HEIGHT} onChartReady={onReady} />
    </div>
  );
}
