import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import type { BookVisit } from "../types";
import { DAY_SLOTS, favoriteSlotOf, serviceStatsOf, totalsOf } from "../visitStats";

const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);

/**
 * Las cuatro cifras de un grupo de visitas cobradas, cada una con su gráfica: cuántas, cuánto dejó, el ticket y cuándo
 * suele venir. Visitas las pinta sobre el periodo elegido; «Resumen 2», sobre toda su historia.
 */
export function VisitKpis({ visits, months, showMoney, formatMoney, withSpend = true }: { visits: readonly BookVisit[]; months: readonly { month: string; visits: number; total: number }[]; showMoney: boolean; formatMoney: (value: number) => string; /** Sin él, «Lo que dejó» cede su sitio a los servicios distintos (cuando el valor de vida ya está al lado). */ withSpend?: boolean }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const totals = totalsOf([...visits], months.length);
  const services = serviceStatsOf([...visits]);
  const favorite = favoriteSlotOf([...visits]);
  const weekday = (index: number) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY).replace(".", "");
  const slotLabels = DAY_SLOTS.map((slot) => t(`book.v2.visits.slot.${slot}`));
  return (
    <section aria-label={t("book.v2.visits.kpis")} className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="visits-kpis">
      <MetricCard
        label={t("book.v2.visits.kpiVisits")}
        value={formatNumber(totals.visits)}
        caption={t("book.v2.visits.kpiVisitsCaption", { count: months.length })}
        icon="calendar"
        chartPlacement="bottom"
        chart={months.length > 1 ? <SparklineChart data={months.map((row) => ({ label: row.month, value: row.visits }))} height={40} ariaLabel={t("book.v2.visits.kpiVisits")} /> : undefined}
      />
      {showMoney && withSpend ? (
        <MetricCard
          label={t("book.v2.visits.kpiSpend")}
          value={formatMoney(totals.total)}
          caption={t("book.v2.visits.kpiSpendCaption", { amount: formatMoney(totals.perMonth) })}
          icon="analytics"
          chartPlacement="bottom"
          chart={months.length > 1 ? <SparklineChart data={months.map((row) => ({ label: row.month, value: row.total }))} height={40} ariaLabel={t("book.v2.visits.kpiSpend")} /> : undefined}
        />
      ) : (
        <MetricCard label={t("book.v2.visits.kpiServices")} value={formatNumber(services.length)} caption={services[0]?.service ?? "—"} icon="scissors" />
      )}
      {showMoney && (
        <MetricCard
          label={t("customers.overview.avgTicket")}
          value={totals.avgTicket === null ? "—" : formatMoney(totals.avgTicket)}
          caption={totals.minTicket === null || totals.maxTicket === null ? undefined : t("book.v2.visits.kpiTicketRange", { min: formatMoney(totals.minTicket), max: formatMoney(totals.maxTicket) })}
          icon="award"
        />
      )}
      <MetricCard
        label={t("book.v2.visits.kpiFavorite")}
        value={favorite ? <span className="first-letter:uppercase">{weekday(favorite.weekday)}</span> : "—"}
        caption={favorite ? t("book.v2.visits.kpiFavoriteCaption", { slot: slotLabels[DAY_SLOTS.indexOf(favorite.slot)].toLocaleLowerCase(), share: formatNumber(totals.onlineShare) }) : t("book.v2.visits.kpiOnline", { share: formatNumber(totals.onlineShare) })}
        icon="clock"
        chart={<MetricRing value={totals.onlineShare} color={palette.brand} label={`${totals.onlineShare}%`} ariaLabel={t("book.v2.visits.kpiOnline", { share: formatNumber(totals.onlineShare) })} />}
      />
    </section>
  );
}
