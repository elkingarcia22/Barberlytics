import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ChartCard, goldCss, useChartPalette, type EChartsInstance, type EChartsOption } from "@/components/charts";
import { thresholdsOf, type EscalationRules } from "@/features/customers/engine";
import { useShopEscalation } from "../queries";
import { rhythmLabel } from "../bookModel";
import type { VisitGap } from "../journey";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Cuántos intervalos se ven: los últimos, para que las barras no se vuelvan hilos. */
const MAX_GAPS = 12;
const HEIGHT = 200;

type GapKind = "onTime" | "long" | "absence";

/** Cómo le fue a cada vuelta contra su ritmo de hoy: a tiempo, tardó tanto que se estaba yendo, o fue una ausencia (los mismos umbrales del motor). */
function gapKind(days: number, rhythm: number | null, rules: EscalationRules): GapKind {
  if (rhythm === null) return "onTime";
  const { slippingAt, lostAt } = thresholdsOf(rhythm, rules);
  if (days >= lostAt) return "absence";
  if (slippingAt !== null && days >= slippingAt) return "long";
  return "onTime";
}

/**
 * «Cada cuánto vuelve» con la tarjeta de gráfica del sistema (`ChartCard` + ECharts con su tema): barras en píldora con
 * los días entre una visita y la siguiente, la línea punteada de su ritmo y el color de lo que pasó —dorado a tiempo,
 * dorado claro si tardó el doble, rojo si fue una ausencia—. Tocar una barra despliega esa visita en el historial.
 */
export function GapChart({ gaps, rhythm, onSelect }: { gaps: readonly VisitGap[]; rhythm: number | null; /** Con él, cada barra se toca para abrir esa visita. */ onSelect?: (at: string) => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const escalation = useShopEscalation();
  const recent = React.useMemo(() => gaps.slice(-MAX_GAPS), [gaps]);
  const rhythmText = rhythm === null ? null : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  const selectable = Boolean(onSelect);
  // El clic llega a la instancia una sola vez: la función vigente vive en una referencia.
  const selectRef = React.useRef(onSelect);
  React.useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  const option: EChartsOption = React.useMemo(() => {
    const colorOf: Readonly<Record<GapKind, string>> = { onTime: palette.brand, long: palette.gold[1], absence: palette.negative };
    return {
      grid: { left: 4, right: 8, top: 16, bottom: 4, containLabel: true },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const [point] = params as { dataIndex: number }[];
          const gap = recent[point.dataIndex];
          return `${formatDate(new Date(gap.at), SHORT)}<br/><b>${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}</b>`;
        },
      },
      xAxis: { type: "category", data: recent.map((gap) => formatDate(new Date(gap.at), SHORT)), axisTick: { show: false }, axisLabel: { hideOverlap: true } },
      yAxis: { type: "value", minInterval: 1, axisLabel: { formatter: (value: number) => `${value} d` } },
      series: [
        {
          type: "bar",
          barMaxWidth: 12,
          cursor: selectable ? "pointer" : "default",
          data: recent.map((gap) => ({ value: gap.days, itemStyle: { color: colorOf[gapKind(gap.days, rhythm, escalation)], borderRadius: 999 } })),
          markLine:
            rhythm === null
              ? undefined
              : {
                  silent: true,
                  symbol: "none",
                  lineStyle: { type: [4, 4], width: 1, color: palette.neutral },
                  label: { position: "insideEndTop", color: palette.neutral, fontSize: 11, formatter: t("book.v2.journey.rhythmMark") },
                  data: [{ yAxis: rhythm }],
                },
        },
      ],
    };
  }, [recent, rhythm, palette, formatDate, formatNumber, t, selectable, escalation]);

  const onChartReady = React.useCallback(
    (instance: EChartsInstance) => {
      // Las barras son finas: responde toda la columna de cada una (la misma franja que se ilumina al pasar).
      instance.getZr().on("click", (event: { offsetX: number; offsetY: number }) => {
        const point = [event.offsetX, event.offsetY];
        if (!instance.containPixel("grid", point)) return;
        const [index] = instance.convertFromPixel({ seriesIndex: 0 }, point) as number[];
        const gap = recent[Math.round(index)];
        if (gap) selectRef.current?.(gap.at);
      });
    },
    [recent]
  );

  const legend = (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
      {rhythmText && (
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="w-4 border-t border-dashed border-text-muted" />
          {t("book.v2.journey.rhythmLegend", { rhythm: rhythmText.toLocaleLowerCase() })}
        </li>
      )}
      {(["onTime", "long", "absence"] as const).map((kind, index) => (
        <li key={kind} className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: kind === "absence" ? "var(--color-negative)" : goldCss(index) }} />
          {t(`book.v2.journey.gap.${kind}`)}
        </li>
      ))}
    </ul>
  );

  return (
    <div data-testid="profile-v2-gaps">
      <ChartCard
        title={t("book.v2.journey.gaps")}
        description={recent.length === 0 ? t("book.v2.journey.gapsEmpty") : t(selectable ? "book.v2.journey.gapsHint" : "book.v2.journey.gapsHintStatic")}
        option={option}
        height={HEIGHT}
        empty={recent.length === 0}
        ariaLabel={t("book.v2.journey.gaps")}
        summary={recent.map((gap) => `${formatDate(new Date(gap.at), SHORT)}: ${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}`).join(", ")}
        footer={recent.length > 0 ? legend : undefined}
        onChartReady={onChartReady}
      />
    </div>
  );
}
