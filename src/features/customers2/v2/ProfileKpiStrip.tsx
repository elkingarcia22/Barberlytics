import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing, useChartPalette } from "@/components/charts";
import { rhythmLabel } from "../bookModel";
import type { ProfileStats } from "../profileStats";
import type { BookDetail, BookVisit } from "../types";
import { totalsOf } from "../visitStats";
import { OpenTile } from "./profileActions";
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

  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-4" data-testid="metrics-kpis">
      <MetricCard
        label={t("book.v2.kpi.rhythm")}
        value={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")}
        caption={rhythm ? t("book.v2.kpi.rhythmCaption") : t("book.v2.kpi.rhythmLearning")}
        icon="refresh"
      />
      <MetricCard
        label={t("book.v2.kpi.away")}
        value={away === null ? "—" : t("book.v2.summary.leadValue", { count: away })}
        caption={state.lastVisitAt ? t("book.v2.kpi.awayCaption", { date: formatDate(new Date(state.lastVisitAt), LAST) }) : t("book.v2.kpi.awayNone")}
        icon="clock"
      />
      <OpenTile label={`${see}: ${t("book.profile.completed")}`} onOpen={() => onOpenList({ title: t("book.profile.completed"), visits: completed })} testId="metrics-kpi-visits">
        <MetricCard
          label={t("book.v2.kpi.visits")}
          value={formatNumber(completed.length)}
          caption={state.firstVisitAt ? t("book.v2.kpi.visitsSince", { date: formatDate(new Date(state.firstVisitAt), SINCE) }) : undefined}
          icon="calendar"
        />
      </OpenTile>
      {showMoney && (
        <OpenTile label={`${see}: ${t("book.column.ltv")}`} onOpen={() => onOpenList({ title: t("book.column.ltv"), visits: completed })} testId="metrics-kpi-ltv">
          <MetricCard label={t("book.column.ltv")} value={formatMoney(item.ltv)} caption={t("book.v2.summary.ltvHint")} icon="analytics" />
        </OpenTile>
      )}
      {showMoney && (
        <OpenTile label={`${see}: ${t("customers.overview.avgTicket")}`} onOpen={() => onOpenList({ title: t("customers.overview.avgTicket"), visits: [...completed].sort((a, b) => b.total - a.total) })}>
          <MetricCard
            label={t("customers.overview.avgTicket")}
            value={totals.avgTicket === null ? "—" : formatMoney(totals.avgTicket)}
            caption={totals.minTicket === null || totals.maxTicket === null ? undefined : t("book.v2.visits.kpiTicketRange", { min: formatMoney(totals.minTicket), max: formatMoney(totals.maxTicket) })}
            icon="award"
          />
        </OpenTile>
      )}
      <OpenTile label={`${see}: ${t("customers.overview.reliability")}`} onOpen={() => onOpenList({ title: t("customers.overview.reliability"), visits: pastOf(all) })} testId="metrics-kpi-reliability">
        <MetricCard
          label={t("customers.overview.reliability")}
          value={stats.booked === 0 ? "—" : percent(stats.completedRate)}
          caption={t("book.v2.summary.reliabilityCaption", { cancelled: formatNumber(state.cancellations), noShow: formatNumber(state.noShows) })}
          tone={lowCompletion ? "negative" : "brand"}
          icon="check"
          chart={stats.booked === 0 ? undefined : <MetricRing value={stats.completedRate} color={lowCompletion ? palette.negative : palette.brand} ariaLabel={`${t("customers.overview.reliability")}: ${percent(stats.completedRate)}`} />}
        />
      </OpenTile>
      <OpenTile
        label={`${see}: ${t("book.act.rebookTitle")}`}
        onOpen={() => {
          const rows = rebookOf(all);
          const flags = new Map(rows.map((row) => [row.visit.id, row.rebooked]));
          onOpenList({ title: t("book.act.rebookTitle"), visits: rows.map((row) => row.visit), metaOf: (visit) => (flags.get(visit.id) ? t("book.act.rebookYes") : t("book.act.rebookNo")) });
        }}
      >
        <MetricCard
          label={t("customers.overview.rebook")}
          value={stats.rebookRate === null ? "—" : percent(stats.rebookRate)}
          caption={t("book.v2.summary.rebookCaption")}
          icon="refresh"
          chart={stats.rebookRate === null ? undefined : <MetricRing value={stats.rebookRate} color={palette.brand} ariaLabel={`${t("customers.overview.rebook")}: ${percent(stats.rebookRate)}`} />}
        />
      </OpenTile>
      <OpenTile label={`${see}: ${t("book.v2.metrics.online")}`} onOpen={() => onOpenList({ title: t("book.v2.metrics.online"), visits: all.filter((visit) => visit.source === "online") })}>
        <MetricCard label={t("book.v2.metrics.online")} value={percent(totals.onlineShare)} caption={t("book.v2.metrics.onlineHint")} icon="calendar" />
      </OpenTile>
    </div>
  );
}
