import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { EChart, useChartPalette, type EChartsOption } from "@/components/charts";
import { Text } from "@/components/typography";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { themeCountsOf } from "@/features/customers2/satisfaction/satisfactionModel";
import { THEME_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import type { SatisfactionResponse, SatisfactionTheme } from "@/features/customers2/satisfaction/satisfactionTypes";

const RADAR_HEIGHT = 280;
/** Las puntas de la red. Los nombres largos van abajo, donde caben en un celular; a los lados, los cortos. */
const AXES: readonly SatisfactionTheme[] = ["result", "treatment", "wait", "punctuality", "cleanliness", "price", "ambience"];

interface ThemesRadarProps {
  items: readonly SatisfactionResponse[];
  onPick: (theme: SatisfactionTheme) => void;
  className?: string;
}

/**
 * Lo que más mencionan, como una red: cada punta es un tema, en dorado lo que gusta y en rojo lo que molesta. Donde el
 * rojo se sale del dorado hay algo que arreglar. Al lado, cada tema con sus dos cifras; tocarlo abre a esos clientes.
 */
export function ThemesRadar({ items, onPick, className }: ThemesRadarProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const counts = React.useMemo(() => themeCountsOf(items), [items]);
  const rows = React.useMemo(() => [...counts].sort((a, b) => b.good + b.bad - (a.good + a.bad)), [counts]);
  const option: EChartsOption = React.useMemo(() => {
    // Las puntas, siempre en el mismo orden y todas, para que la red no cambie de forma al filtrar.
    const axes = AXES.map((id) => counts.find((row) => row.id === id) ?? { id, good: 0, bad: 0 });
    const max = Math.max(1, ...axes.flatMap((row) => [row.good, row.bad]));
    const sides = [
      { name: t("book.sat.themes.good"), color: palette.brand, values: axes.map((row) => row.good) },
      { name: t("book.sat.themes.bad"), color: palette.negative, values: axes.map((row) => row.bad) },
    ].filter((side) => side.values.some((value) => value > 0));
    return {
      tooltip: { trigger: "item" },
      radar: { indicator: axes.map((row) => ({ name: t(THEME_KEYS[row.id]), max })), splitNumber: 4, axisNameGap: 8, radius: "60%" },
      series: [{ type: "radar", symbol: "circle", symbolSize: 6, data: sides.map((side) => ({ name: side.name, value: side.values, itemStyle: { color: side.color }, lineStyle: { color: side.color, width: 2 }, areaStyle: { color: side.color, opacity: 0.18 } })) }],
    };
  }, [counts, palette, t]);

  return (
    <RetentionCard className={className} title={t("book.sat.themes.title")} description={t("book.sat.themes.hint")} testId="satisfaction-themes">
      {rows.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.sat.themes.none")}
        </Text>
      ) : (
        <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div aria-hidden className="min-w-0">
            <EChart option={option} height={RADAR_HEIGHT} />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center justify-end gap-3 px-2 text-xs text-text-muted">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-brand" />
                {t("loyalty.themes.good")}
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-status-negative" />
                {t("loyalty.themes.bad")}
              </span>
            </div>
            <ul className="flex flex-col">
              {rows.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => onPick(row.id)}
                    aria-label={t("loyalty.themes.aria", { theme: t(THEME_KEYS[row.id]), good: formatNumber(row.good), bad: formatNumber(row.bad) })}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors duration-fast hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <span className="min-w-0 flex-1 truncate text-text-primary">{t(THEME_KEYS[row.id])}</span>
                    <span className="w-8 text-right font-semibold tabular-nums text-text-primary">{formatNumber(row.good)}</span>
                    <span className="w-12 text-right font-semibold tabular-nums text-text-primary">{formatNumber(row.bad)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </RetentionCard>
  );
}
