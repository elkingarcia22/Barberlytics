import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { MetricCard, SparklineChart } from "@/components/charts";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CONDITION_KEYS, CONDITION_HINT_KEYS } from "../bookModel";
import type { TodayReason } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import type { BookConditionKind } from "../types";
import { PULSE_ORDER, pulseOf, valueOf } from "./retentionModel";
import { RetentionCard } from "./retentionShared";
import { CONDITION_COLOR, usePercent, type Drill, type OpenDrill } from "./retentionFormat";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };

/** Con qué motivo de Seguimiento se atiende cada condición que pide moverse. */
const FOLLOW_UP: Partial<Record<BookConditionKind, TodayReason>> = { late: "late", slipping: "slipping", lost: "lost" };

const PAIRS = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,30rem),1fr))] gap-stack";
const PAIR = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-stack";

const focusRing = "rounded-2xl text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-0.5";

/**
 * «La clientela hoy»: el 100 % del libro, no solo quien pasa por la agenda. Arriba, cuatro cifras —siguen viniendo
 * (con su curva mes a mes), se están alejando, perdidos y recuperados—; debajo, cada condición en una barra con los
 * colores de la ficha y lo que dejaba cada grupo en el último año. Todo se abre a sus personas.
 */
export function BookPulse({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatDate, formatNumber } = useLocale();
  const pulse = React.useMemo(() => pulseOf(report), [report]);
  const trend = report.trend.map((point) => ({ label: formatDate(new Date(`${point.month}-15T12:00:00`), MONTH), value: point.total === 0 ? 0 : Math.round((point.active / point.total) * 100) }));
  const drill = (drill: Drill) => () => onOpen(drill);
  const wonBack = report.book.wonBack;

  return (
    <div className="flex flex-col gap-stack">
      {/* En parejas: cuatro en fila si cabe, dos por dos en anchos medios, una por fila en el celular; nunca tres y una suelta. */}
      <div className={PAIRS} data-testid="retention-pulse">
        <div className={PAIR}>
          <button type="button" className={focusRing} onClick={drill({ title: t("book.ret.pulse.active"), groups: [{ label: t("book.ret.people.all"), ids: pulse.active }] })}>
            <MetricCard
              label={t("book.ret.pulse.active")}
              value={percent(pulse.activeShare)}
              caption={t("book.ret.pulse.activeCaption", { count: formatNumber(pulse.active.length), total: formatNumber(pulse.total) })}
              hint={t("book.ret.pulse.activeHint")}
              delta={pulse.activeDelta ?? undefined}
              deltaLabel={pulse.activeDelta === null ? undefined : t("book.ret.pulse.delta", { value: `${pulse.activeDelta > 0 ? "+" : ""}${formatNumber(pulse.activeDelta, { maximumFractionDigits: 1 })}` })}
              tone="positive"
              icon="users"
              chartPlacement="bottom"
              chart={trend.length > 1 ? <SparklineChart data={trend} height={40} ariaLabel={t("book.ret.pulse.trend")} /> : undefined}
            />
          </button>
          <button
            type="button"
            className={focusRing}
            onClick={drill({
              title: t("book.ret.pulse.atRisk"),
              groups: [
                { label: t(CONDITION_KEYS.slipping), ids: report.book.conditions.slipping },
                { label: t(CONDITION_KEYS.late), ids: report.book.conditions.late },
              ],
              followUp: "slipping",
            })}
          >
            <MetricCard
              label={t("book.ret.pulse.atRisk")}
              value={formatNumber(pulse.atRisk.length)}
              caption={t("book.ret.pulse.valueCaption", { money: formatMoney(pulse.atRiskValue) })}
              hint={t("book.ret.pulse.atRiskHint")}
              tone="warning"
              icon="trendDown"
            />
          </button>
        </div>
        <div className={PAIR}>
          <button type="button" className={focusRing} onClick={drill({ title: t("book.ret.pulse.lost"), groups: [{ label: t("book.ret.people.all"), ids: pulse.lost }], followUp: "lost", listQuery: "condicion=lost" })}>
            <MetricCard
              label={t("book.ret.pulse.lost")}
              value={formatNumber(pulse.lost.length)}
              caption={t("book.ret.pulse.valueCaption", { money: formatMoney(pulse.lostValue) })}
              hint={t("book.ret.pulse.lostHint")}
              tone="negative"
              icon="warning"
            />
          </button>
          <button type="button" className={focusRing} onClick={drill({ title: t("book.ret.pulse.wonBack"), groups: [{ label: t("book.ret.people.all"), ids: wonBack }], listQuery: "recuperado=si" })}>
            <MetricCard label={t("book.ret.pulse.wonBack")} value={formatNumber(wonBack.length)} caption={t("book.ret.pulse.wonBackCaption")} hint={t("book.ret.pulse.wonBackHint")} tone="brand" icon="refresh" />
          </button>
        </div>
      </div>

      <RetentionCard
        title={t("book.ret.pulse.barTitle")}
        description={
          report.book.conditions.none.length === 0
            ? t("book.ret.pulse.barDescriptionAll", { total: formatNumber(pulse.total) })
            : t("book.ret.pulse.barDescription", { total: formatNumber(pulse.total), none: formatNumber(report.book.conditions.none.length) })
        }
        testId="retention-book"
      >
        {pulse.total === 0 ? (
          <p className="text-sm text-text-secondary">{t("book.ret.pulse.empty")}</p>
        ) : (
          <>
            {/* La barra: un tramo por condición, a escala; cada tramo abre a los suyos. */}
            <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={t("book.ret.pulse.barAria")}>
              {PULSE_ORDER.map((kind) => {
                const count = report.book.conditions[kind].length;
                if (count === 0) return null;
                return (
                  <span
                    key={kind}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{ width: `${(count / pulse.total) * 100}%`, backgroundColor: CONDITION_COLOR[kind] }}
                    title={`${t(CONDITION_KEYS[kind])}: ${formatNumber(count)}`}
                  />
                );
              })}
            </div>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-x-4 gap-y-1">
              {PULSE_ORDER.map((kind) => {
                const ids = report.book.conditions[kind];
                return (
                  <li key={kind}>
                    <button
                      type="button"
                      disabled={ids.length === 0}
                      onClick={drill({ title: t(CONDITION_KEYS[kind]), description: t(CONDITION_HINT_KEYS[kind]), groups: [{ label: t("book.ret.people.all"), ids }], followUp: FOLLOW_UP[kind] ?? null, listQuery: `condicion=${kind}` })}
                      className={cn(
                        "flex w-full flex-col gap-0.5 rounded-xl p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        ids.length > 0 ? "hover:bg-surface-muted" : "opacity-50",
                      )}
                      data-testid={`retention-condition-${kind}`}
                    >
                      <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: CONDITION_COLOR[kind] }} />
                        <span className="truncate">{t(CONDITION_KEYS[kind])}</span>
                      </span>
                      <span className="text-xl font-semibold tabular-nums text-text-primary">{formatNumber(ids.length)}</span>
                      <span className="text-xs tabular-nums text-text-muted">
                        {percent(pulse.total === 0 ? null : Math.round((ids.length / pulse.total) * 1000) / 10)} · {t("book.ret.pulse.perYear", { money: formatMoney(valueOf(ids, report.people)) })}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </RetentionCard>
    </div>
  );
}
