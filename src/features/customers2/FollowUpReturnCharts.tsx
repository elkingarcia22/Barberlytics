import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { ChartLegend, SegmentDonut } from "@/components/charts";
import { InfoCard } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { RESULT_CHANNELS } from "./followUpResultsModel";
import { MIN_SAMPLE, type RateRow } from "./whatWorksModel";

/** Las dos tarjetas lado a lado: la de responsables pide más ancho. */
export const RETURN_CHARTS_GRID = "grid grid-cols-1 gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]";

const CHANNEL_KEYS = { message: "book.fu.metrics.channel.message", call: "book.fu.metrics.channel.call" } as const;
const RETURNED_COLOR = "var(--color-brand)";
const MISSED_COLOR = "var(--color-negative)";
/** Los que se ven de entrada, de más a menos casos: con eso la tarjeta mide lo que la de canales. */
const OWNERS_SHOWN = 8;
const DONUT = { size: 152, thickness: 18 } as const;

/** Un anillo por canal: qué parte volvió de los casos cerrados. Un canal sin casos se dice, no se esconde. */
export function ChannelReturns({ rows }: { rows: readonly RateRow[] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <InfoCard accent title={t("book.fu.metrics.byChannel")} description={t("book.fu.metrics.byChannelHint")} testId="follow-up-by-channel">
      <ul className="my-auto flex flex-wrap items-start justify-evenly gap-6 py-2">
        {RESULT_CHANNELS.map((channel) => {
          const row = rows.find((item) => item.id === channel);
          return (
            <li key={channel} className="flex flex-col items-center gap-3 text-center">
              <SegmentDonut
                {...DONUT}
                segments={[
                  { id: "returned", value: row?.returned ?? 0, color: RETURNED_COLOR },
                  { id: "missed", value: row ? row.closed - row.returned : 0, color: MISSED_COLOR },
                ]}
              >
                <span className={cn("text-2xl font-semibold tabular-nums", row ? "text-text-primary" : "text-text-muted")}>{row ? `${formatNumber(row.rate)} %` : "—"}</span>
              </SegmentDonut>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-text-primary">{t(CHANNEL_KEYS[channel])}</span>
                <span className="text-xs tabular-nums text-text-muted">{row ? t("book.works.count", { returned: formatNumber(row.returned), closed: formatNumber(row.closed) }) : t("book.fu.metrics.noClosed")}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </InfoCard>
  );
}

/**
 * Una barra por responsable: el largo son sus casos cerrados y el color, cuántos volvieron. Así un 100 % de un solo caso
 * no se lee igual que uno de dieciséis. Van primero los que más casos cerraron; con menos de `MIN_SAMPLE` el porcentaje va apagado.
 */
export function OwnerReturns({ rows, nameOf }: { rows: readonly RateRow[]; nameOf: (barberId: string | null) => string | null }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const sorted = [...rows].sort((a, b) => b.closed - a.closed || b.rate - a.rate);
  const max = sorted[0]?.closed ?? 0;
  const [showAll, setShowAll] = React.useState(false);
  const visible = showAll ? sorted : sorted.slice(0, OWNERS_SHOWN);
  return (
    <InfoCard accent title={t("book.fu.metrics.byOwner")} description={t("book.fu.metrics.byOwnerHint")} testId="follow-up-by-owner">
      {sorted.length === 0 ? (
        <p className="text-sm text-text-muted">{t("book.fu.metrics.noClosed")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <ChartLegend
            align="start"
            items={[
              { id: "returned", label: t("book.fu.metrics.returned"), color: RETURNED_COLOR },
              { id: "missed", label: t("book.fu.metrics.missed"), color: MISSED_COLOR },
            ]}
          />
          <ol className="flex flex-col gap-2.5">
            {visible.map((row) => (
              <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_3.5rem_5rem] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[8.5rem_minmax(0,1fr)_3.5rem_5rem]">
                <span className="truncate text-text-secondary">{row.id === "desk" ? t("book.fu.assignee.desk") : (nameOf(row.id) ?? row.id)}</span>
                <span aria-hidden className="order-last col-span-3 flex h-3 sm:order-none sm:col-span-1">
                  <span className="flex min-w-1.5 gap-0.5 overflow-hidden rounded-sm" style={{ width: `${(row.closed / max) * 100}%` }}>
                    {row.returned > 0 && <span style={{ flexGrow: row.returned, backgroundColor: RETURNED_COLOR }} />}
                    {row.closed > row.returned && <span style={{ flexGrow: row.closed - row.returned, backgroundColor: MISSED_COLOR }} />}
                  </span>
                </span>
                <span className={cn("text-right tabular-nums", row.closed < MIN_SAMPLE ? "text-text-muted" : "font-semibold text-text-primary")}>{formatNumber(row.rate)} %</span>
                <span className="text-right text-xs tabular-nums text-text-muted">{t("book.works.count", { returned: formatNumber(row.returned), closed: formatNumber(row.closed) })}</span>
              </li>
            ))}
          </ol>
          {sorted.length > OWNERS_SHOWN && (
            <Button variant="ghost" size="sm" className="self-start" aria-expanded={showAll} onClick={() => setShowAll((current) => !current)}>
              {showAll ? t("book.fu.metrics.showFewer") : t("book.fu.metrics.showAll", { count: sorted.length })}
            </Button>
          )}
        </div>
      )}
    </InfoCard>
  );
}
