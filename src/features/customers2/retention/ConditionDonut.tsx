import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { SegmentDonut } from "@/components/charts";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CONDITION_KEYS } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import type { BookConditionKind } from "../types";
import { CONDITION_COLOR, usePercent } from "./retentionFormat";
import { PULSE_ORDER, valueOf } from "./retentionModel";

/**
 * La clientela por condición en un anillo, con los colores de «Su ritmo y lo que viene» de la ficha. Al lado, la
 * leyenda: cada condición con cuántos son, su parte y lo que dejaban al año. Pasar por una fila (o por su porción)
 * la destaca y el centro dice sus cifras; tocarla abre a sus personas. El anillo es apoyo: la leyenda es el control
 * accesible.
 */
export function ConditionDonut({ report, total, onSelect }: { report: RetentionReport; total: number; onSelect: (kind: BookConditionKind) => void }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const [focus, setFocus] = React.useState<BookConditionKind | null>(null);
  const share = (count: number) => (total === 0 ? null : Math.round((count / total) * 1000) / 10);

  const slices = PULSE_ORDER.map((kind) => ({ kind, count: report.book.conditions[kind].length })).filter((slice) => slice.count > 0);
  const focused = focus ? report.book.conditions[focus].length : null;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center" data-testid="retention-donut">
      <SegmentDonut segments={slices.map((slice) => ({ id: slice.kind, value: slice.count, color: CONDITION_COLOR[slice.kind] }))} focusId={focus} onFocusChange={(id) => setFocus(id as BookConditionKind | null)} onSelect={(id) => onSelect(id as BookConditionKind)}>
        {/* El centro: el total o, con una condición destacada, sus cifras. */}
        <span className="text-3xl font-semibold tabular-nums text-text-primary">{formatNumber(focused ?? total)}</span>
        <span className="max-w-28 text-xs text-text-muted">{focus ? `${t(CONDITION_KEYS[focus])} · ${percent(share(focused ?? 0))}` : t("book.ret.pulse.donutCenter")}</span>
      </SegmentDonut>

      <ul className="grid w-full min-w-0 gap-x-4 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-1" aria-label={t("book.ret.pulse.barAria")}>
        {PULSE_ORDER.map((kind) => {
          const ids = report.book.conditions[kind];
          return (
            <li key={kind}>
              <button
                type="button"
                disabled={ids.length === 0}
                onClick={() => onSelect(kind)}
                onMouseEnter={() => setFocus(kind)}
                onMouseLeave={() => setFocus(null)}
                onFocus={() => setFocus(kind)}
                onBlur={() => setFocus(null)}
                className={cn(
                  "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  ids.length > 0 ? "hover:bg-surface-muted" : "opacity-50",
                  focus === kind && "bg-surface-muted",
                )}
                data-testid={`retention-condition-${kind}`}
              >
                <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: CONDITION_COLOR[kind] }} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-text-secondary">{t(CONDITION_KEYS[kind])}</span>
                  <span className="truncate text-xs tabular-nums text-text-muted">
                    {percent(share(ids.length))} · {t("book.ret.pulse.perYear", { money: formatMoney(valueOf(ids, report.people)) })}
                  </span>
                </span>
                <span className="text-right text-base font-semibold tabular-nums text-text-primary">{formatNumber(ids.length)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
