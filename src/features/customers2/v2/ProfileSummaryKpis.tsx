import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import type { ProfileStats } from "../profileStats";
import type { BookDetail } from "../types";
import { useSummarySeries } from "./summarySeries";

/** Por debajo de este cumplimiento la tarjeta se pinta en rojo: falla más de lo normal. */
const LOW_COMPLETION = 70;

interface SummaryCardProps {
  detail: BookDetail;
  stats: ProfileStats;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  className?: string;
}

/** Lo que lleva con la barbería (o sus visitas, sin permiso de dinero), con su curva; `chartHeight` la agranda. */
export function LifetimeCard({ detail, stats, showMoney, formatMoney, growth, chartHeight = 40, className }: SummaryCardProps & { growth: { label: string; value: number }[]; chartHeight?: number }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const { item } = detail;
  const chart = growth.length > 1 ? (label: string) => <SparklineChart data={growth} height={chartHeight} ariaLabel={label} /> : () => undefined;
  return showMoney ? (
    <MetricCard
      className={className}
      label={t("book.column.ltv")}
      value={formatMoney(item.ltv)}
      caption={stats.avgTicket === null ? t("book.v2.summary.ltvCaptionNone") : t("book.v2.summary.ltvCaption", { ticket: formatMoney(stats.avgTicket), count: item.state.completedVisits })}
      hint={t("book.v2.summary.ltvHint")}
      icon="analytics"
      chartPlacement="bottom"
      chart={chart(t("book.v2.summary.ltvGrowth"))}
    />
  ) : (
    <MetricCard className={className} label={t("book.profile.completed")} value={formatNumber(item.state.completedVisits)} icon="calendar" chartPlacement="bottom" chart={chart(t("book.profile.completed"))} />
  );
}

export function ReliabilityCard({ detail, stats, className }: Omit<SummaryCardProps, "showMoney" | "formatMoney">) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const percent = (value: number) => `${formatNumber(value)}%`;
  return (
    <MetricCard
      className={className}
      label={t("customers.overview.reliability")}
      value={stats.booked === 0 ? "—" : percent(stats.completedRate)}
      caption={t("book.v2.summary.reliabilityCaption", { cancelled: formatNumber(detail.item.state.cancellations), noShow: formatNumber(detail.item.state.noShows) })}
      tone={stats.booked > 0 && stats.completedRate < LOW_COMPLETION ? "negative" : "brand"}
      icon="check"
      chart={stats.booked === 0 ? undefined : <MetricRing value={stats.completedRate} color={stats.completedRate < LOW_COMPLETION ? palette.negative : palette.brand} ariaLabel={`${t("customers.overview.reliability")}: ${percent(stats.completedRate)}`} />}
    />
  );
}

export function RebookCard({ stats, className }: { stats: ProfileStats; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const value = stats.rebookRate === null ? null : `${formatNumber(stats.rebookRate)}%`;
  return (
    <MetricCard
      className={className}
      label={t("customers.overview.rebook")}
      value={value ?? "—"}
      caption={t("book.v2.summary.rebookCaption")}
      icon="refresh"
      chart={stats.rebookRate === null ? undefined : <MetricRing value={stats.rebookRate} color={palette.brand} ariaLabel={`${t("customers.overview.rebook")}: ${value}`} />}
    />
  );
}

export function LeadCard({ stats, lead, className }: { stats: ProfileStats; lead: { label: string; value: number }[]; className?: string }) {
  const t = useAppT();
  return (
    <MetricCard
      className={className}
      label={t("customers.overview.leadTime")}
      value={stats.leadTimeDays === null ? "—" : stats.leadTimeDays === 0 ? t("book.profile.sameDay") : t("book.v2.summary.leadValue", { count: stats.leadTimeDays })}
      caption={t("book.v2.summary.leadCaption", { count: lead.length })}
      icon="clock"
      chartPlacement="bottom"
      chart={lead.length > 1 ? <SparklineChart data={lead} height={40} ariaLabel={t("customers.overview.leadTime")} /> : undefined}
    />
  );
}

/**
 * Las cuatro cifras de toda su vida con la barbería, cada una con su gráfica, como las de Visitas (que son del periodo):
 * lo que lleva (y cómo creció), cómo cumple sus citas, si agenda al salir y con cuánta antelación reserva.
 */
export function ProfileSummaryKpis({ detail, stats, showMoney, formatMoney, now }: { detail: BookDetail; stats: ProfileStats; showMoney: boolean; formatMoney: (value: number) => string; now: Date }) {
  const t = useAppT();
  const { growth, lead } = useSummarySeries(detail, now, showMoney);
  return (
    <section aria-label={t("book.v2.summary.numbers")} className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="profile-summary-kpis">
      <LifetimeCard detail={detail} stats={stats} showMoney={showMoney} formatMoney={formatMoney} growth={growth} />
      <ReliabilityCard detail={detail} stats={stats} />
      <RebookCard stats={stats} />
      <LeadCard stats={stats} lead={lead} />
    </section>
  );
}
