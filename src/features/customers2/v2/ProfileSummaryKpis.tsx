import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import type { ProfileStats } from "../profileStats";
import type { BookDetail } from "../types";
import { ALL_TIME, monthlyOf } from "../visitStats";

const DAY_MS = 86_400_000;
/** Cuántas visitas recientes dibuja la línea de antelación. */
const LEAD_POINTS = 12;
/** Por debajo de este cumplimiento la tarjeta se pinta en rojo: falla más de lo normal. */
const LOW_COMPLETION = 70;

/**
 * Las cuatro cifras de toda su vida con la barbería, cada una con su gráfica, como las de Visitas (que son del periodo):
 * lo que lleva (y cómo creció), cómo cumple sus citas, si agenda al salir y con cuánta antelación reserva.
 */
export function ProfileSummaryKpis({ detail, stats, showMoney, formatMoney, now }: { detail: BookDetail; stats: ProfileStats; showMoney: boolean; formatMoney: (value: number) => string; now: Date }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const { item } = detail;
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);

  // Cómo fue creciendo: lo acumulado mes a mes desde su primera visita.
  const growth = React.useMemo(
    () =>
      monthlyOf(completed, ALL_TIME, now).reduce<{ label: string; value: number }[]>((points, row) => {
        const before = points[points.length - 1]?.value ?? 0;
        return [...points, { label: row.month, value: before + (showMoney ? row.total : row.visits) }];
      }, []),
    [completed, now, showMoney]
  );

  // Con cuántos días de antelación reservó cada una de sus últimas visitas (sin las de sin cita).
  const lead = React.useMemo(
    () =>
      completed
        .filter((visit) => !visit.walkIn)
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(-LEAD_POINTS)
        .map((visit) => ({ label: visit.start, value: Math.max(0, Math.round((new Date(visit.start).getTime() - new Date(visit.bookedAt).getTime()) / DAY_MS)) })),
    [completed]
  );

  const percent = (value: number) => `${formatNumber(value)}%`;
  return (
    <section aria-label={t("book.v2.summary.numbers")} className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="profile-summary-kpis">
      {showMoney ? (
        <MetricCard
          label={t("book.column.ltv")}
          value={formatMoney(item.ltv)}
          caption={stats.avgTicket === null ? t("book.v2.summary.ltvCaptionNone") : t("book.v2.summary.ltvCaption", { ticket: formatMoney(stats.avgTicket), count: item.state.completedVisits })}
          hint={t("book.v2.summary.ltvHint")}
          icon="analytics"
          chartPlacement="bottom"
          chart={growth.length > 1 ? <SparklineChart data={growth} height={40} ariaLabel={t("book.v2.summary.ltvGrowth")} /> : undefined}
        />
      ) : (
        <MetricCard
          label={t("book.profile.completed")}
          value={formatNumber(item.state.completedVisits)}
          icon="calendar"
          chartPlacement="bottom"
          chart={growth.length > 1 ? <SparklineChart data={growth} height={40} ariaLabel={t("book.profile.completed")} /> : undefined}
        />
      )}
      <MetricCard
        label={t("customers.overview.reliability")}
        value={stats.booked === 0 ? "—" : percent(stats.completedRate)}
        caption={t("book.v2.summary.reliabilityCaption", { cancelled: formatNumber(item.state.cancellations), noShow: formatNumber(item.state.noShows) })}
        tone={stats.booked > 0 && stats.completedRate < LOW_COMPLETION ? "negative" : "brand"}
        icon="check"
        chart={stats.booked === 0 ? undefined : <MetricRing value={stats.completedRate} color={stats.completedRate < LOW_COMPLETION ? palette.negative : palette.brand} ariaLabel={`${t("customers.overview.reliability")}: ${percent(stats.completedRate)}`} />}
      />
      <MetricCard
        label={t("customers.overview.rebook")}
        value={stats.rebookRate === null ? "—" : percent(stats.rebookRate)}
        caption={t("book.v2.summary.rebookCaption")}
        icon="refresh"
        chart={stats.rebookRate === null ? undefined : <MetricRing value={stats.rebookRate} color={palette.brand} ariaLabel={`${t("customers.overview.rebook")}: ${percent(stats.rebookRate)}`} />}
      />
      <MetricCard
        label={t("customers.overview.leadTime")}
        value={stats.leadTimeDays === null ? "—" : stats.leadTimeDays === 0 ? t("book.profile.sameDay") : t("book.v2.summary.leadValue", { count: stats.leadTimeDays })}
        caption={t("book.v2.summary.leadCaption", { count: lead.length })}
        icon="clock"
        chartPlacement="bottom"
        chart={lead.length > 1 ? <SparklineChart data={lead} height={40} ariaLabel={t("customers.overview.leadTime")} /> : undefined}
      />
    </section>
  );
}
