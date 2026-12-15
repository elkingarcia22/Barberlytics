import type * as React from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Badge } from "@/components/ui/badge";
import { TREND_DELTA_KEYS, TREND_KEYS, TREND_VARIANT } from "./clientLabels";
import type { ClientTrend } from "./clientSatisfaction";

const TREND_ICON: Readonly<Record<ClientTrend, React.ReactNode>> = { up: <ArrowUpRight />, down: <ArrowDownRight />, steady: <ArrowRight />, single: <Minus /> };

/** Hacia dónde va una calificación y cuánto cambió, en una insignia: la misma en la tabla, el cajón y el Resumen. */
export function TrendBadge({ trend, delta }: { trend: ClientTrend; delta: number | null }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <Badge variant={TREND_VARIANT[trend]} className="gap-1 [&>svg]:size-3.5">
      {TREND_ICON[trend]}
      {delta !== null && (trend === "up" || trend === "down")
        ? t(TREND_DELTA_KEYS[trend], { delta: formatNumber(Math.abs(delta), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })
        : t(TREND_KEYS[trend])}
    </Badge>
  );
}
