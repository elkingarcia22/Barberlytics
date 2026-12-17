import type * as React from "react";
import { ArrowDownRight } from "@/icons/glyphs/ArrowDownRight";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { ArrowUpRight } from "@/icons/glyphs/ArrowUpRight";
import { Minus } from "@/icons/glyphs/Minus";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Badge } from "@/components/ui/badge";
import { TREND_DELTA_KEYS, TREND_KEYS, trendVariantOf } from "./clientLabels";
import type { ClientTrend } from "./clientSatisfaction";

const TREND_ICON: Readonly<Record<ClientTrend, React.ReactNode>> = { up: <ArrowUpRight />, down: <ArrowDownRight />, steady: <ArrowRight />, single: <Minus /> };

/**
 * Hacia dónde va una calificación y cuánto cambió, en una insignia: la misma en la tabla, el cajón y el Resumen.
 * `level`: la calificación que se muestra al lado; con ella, el color de una bajada dice dónde quedó (ver `dropSeverityOf`).
 * `compact`: solo la flecha y el cambio, para una lista larga donde la palabra se repetiría en cada fila.
 */
export function TrendBadge({ trend, delta, level, compact = false }: { trend: ClientTrend; delta: number | null; level?: number | null; compact?: boolean }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(Math.abs(value), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const full = delta !== null && (trend === "up" || trend === "down") ? t(TREND_DELTA_KEYS[trend], { delta: one(delta) }) : t(TREND_KEYS[trend]);
  if (compact) {
    return (
      <Badge variant={trendVariantOf(trend, delta, level)} className="gap-1 tabular-nums [&>svg]:size-3.5" title={full}>
        {TREND_ICON[trend]}
        <span className="sr-only">{full}</span>
        {delta !== null && (trend === "up" || trend === "down") && <span aria-hidden>{`${delta > 0 ? "+" : "−"}${one(delta)}`}</span>}
      </Badge>
    );
  }
  return (
    <Badge variant={trendVariantOf(trend, delta, level)} className="gap-1 [&>svg]:size-3.5">
      {TREND_ICON[trend]}
      {full}
    </Badge>
  );
}
