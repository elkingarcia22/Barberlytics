import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricRow } from "@/components/blocks";
import { MetricRing, useChartPalette } from "@/components/charts";
import { rhythmLabel } from "../bookModel";
import type { ProfileStats } from "../profileStats";
import type { BookDetail, BookVisit } from "../types";
import { totalsOf } from "../visitStats";
import { pastOf, rebookOf } from "./metricsLists";
import type { VisitList } from "./VisitListDrawer";

const DAY_MS = 86_400_000;
const SINCE: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" };
const LAST: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Por debajo de este cumplimiento la cifra se pinta en rojo: falla más de lo normal. */
const LOW_COMPLETION = 70;

interface ProfileKpiStripProps {
  detail: BookDetail;
  stats: ProfileStats;
  completed: readonly BookVisit[];
  showMoney: boolean;
  formatMoney: (value: number) => string;
  now: Date;
  onOpenList: (list: VisitList) => void;
}

/**
 * Lo primero de Métricas: las 8 cifras que leen a un cliente sin hacer scroll (reunión con Gilbert del 2026-12-01).
 * Cada cuánto viene y cuánto lleva sin venir, cuánto ha venido y lo que deja, si cumple y si vuelve a reservar, y por
 * dónde reserva. Siguen el filtro de arriba; el detalle de cada una va debajo o en su lista. Sin permiso de dinero
 * salen el valor de vida y el ticket.
 */
export function ProfileKpiStrip({ detail, stats, completed, showMoney, formatMoney, now, onOpenList }: ProfileKpiStripProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const { item } = detail;
  const { state } = item;
  const totals = totalsOf([...completed], 0);
  const see = t("book.act.seeDetail");
  const all = detail.visits;
  const percent = (value: number) => `${formatNumber(value)}%`;
  const rhythm = state.rhythmDays === null ? null : rhythmLabel(state.rhythmDays);
  const away = state.lastVisitAt ? Math.max(0, Math.floor((now.getTime() - new Date(state.lastVisitAt).getTime()) / DAY_MS)) : null;
  const lowCompletion = stats.booked > 0 && stats.completedRate < LOW_COMPLETION;

  const rebooks = rebookOf(all);
  const rebooked = new Map(rebooks.map((row) => [row.visit.id, row.rebooked]));
  const opens = (label: string, list: Omit<VisitList, "title">) => ({ label, openLabel: `${see}: ${label}`, onOpen: () => onOpenList({ title: label, ...list }) });

  return (
    <MetricRow
      label={t("book.v2.kpi.aria")}
      testId="metrics-kpis"
      items={[
        { label: t("book.v2.kpi.rhythm"), value: rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none"), caption: rhythm ? t("book.v2.kpi.rhythmCaption") : t("book.v2.kpi.rhythmLearning"), icon: "refresh" },
        {
          label: t("book.v2.kpi.away"),
          value: away === null ? "—" : t("book.v2.summary.leadValue", { count: away }),
          caption: state.lastVisitAt ? t("book.v2.kpi.awayCaption", { date: formatDate(new Date(state.lastVisitAt), LAST) }) : t("book.v2.kpi.awayNone"),
          icon: "clock",
        },
        {
          ...opens(t("book.profile.completed"), { visits: completed }),
          label: t("book.v2.kpi.visits"),
          value: formatNumber(completed.length),
          caption: state.firstVisitAt ? t("book.v2.kpi.visitsSince", { date: formatDate(new Date(state.firstVisitAt), SINCE) }) : undefined,
          icon: "calendar",
          "data-testid": "metrics-kpi-visits",
        },
        showMoney && { ...opens(t("book.column.ltv"), { visits: completed }), value: formatMoney(item.ltv), caption: t("book.v2.summary.ltvHint"), icon: "analytics", "data-testid": "metrics-kpi-ltv" },
        showMoney && {
          ...opens(t("customers.overview.avgTicket"), { visits: [...completed].sort((a, b) => b.total - a.total) }),
          value: totals.avgTicket === null ? "—" : formatMoney(totals.avgTicket),
          caption: totals.minTicket === null || totals.maxTicket === null ? undefined : t("book.v2.visits.kpiTicketRange", { min: formatMoney(totals.minTicket), max: formatMoney(totals.maxTicket) }),
          icon: "award",
        },
        {
          ...opens(t("customers.overview.reliability"), { visits: pastOf(all) }),
          value: stats.booked === 0 ? "—" : percent(stats.completedRate),
          caption: t("book.v2.summary.reliabilityCaption", { cancelled: formatNumber(state.cancellations), noShow: formatNumber(state.noShows) }),
          tone: lowCompletion ? "negative" : "brand",
          icon: "check",
          chart: stats.booked === 0 ? undefined : <MetricRing value={stats.completedRate} color={lowCompletion ? palette.negative : palette.brand} ariaLabel={`${t("customers.overview.reliability")}: ${percent(stats.completedRate)}`} />,
          "data-testid": "metrics-kpi-reliability",
        },
        {
          ...opens(t("book.act.rebookTitle"), { visits: rebooks.map((row) => row.visit), metaOf: (visit) => (rebooked.get(visit.id) ? t("book.act.rebookYes") : t("book.act.rebookNo")) }),
          label: t("customers.overview.rebook"),
          value: stats.rebookRate === null ? "—" : percent(stats.rebookRate),
          caption: t("book.v2.summary.rebookCaption"),
          icon: "refresh",
          chart: stats.rebookRate === null ? undefined : <MetricRing value={stats.rebookRate} color={palette.brand} ariaLabel={`${t("customers.overview.rebook")}: ${percent(stats.rebookRate)}`} />,
        },
        { ...opens(t("book.v2.metrics.online"), { visits: all.filter((visit) => visit.source === "online") }), value: percent(totals.onlineShare), caption: t("book.v2.metrics.onlineHint"), icon: "calendar" },
      ]}
    />
  );
}
