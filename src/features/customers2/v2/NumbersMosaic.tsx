import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { AreaChart, BarChart, CompositionDonut, MetricCard, useChartClick, type CompositionSlice } from "@/components/charts";
import type { CustomerDetail } from "@/features/customers/types";
import type { ProfileStats } from "../profileStats";
import type { BookDetail, BookVisit } from "../types";
import { serviceStatsOf, totalsOf } from "../visitStats";
import { BroughtCard, InFavorCard, MembershipCard } from "./LoyaltyCards";
import { useLoyaltyNumbers } from "./loyaltyNumbers";
import { LeadCard } from "./ProfileSummaryKpis";
import { useLeadSeries } from "./summarySeries";
import { FieldAction, OpenTile } from "./profileActions";
import { inMonthOf, leadDaysOf, pastOf, reservedAheadOf } from "./metricsLists";
import type { VisitList } from "./VisitListDrawer";
import type { MetricsDetail } from "./MetricsDetailDrawer";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
/** Diámetro del anillo de cumplimiento: cabe al lado de las barras de visitas sin estirar la fila. */
const RELIABILITY_RING = 150;
/** Alto de las gráficas de visitas y contacto: lo que miden tres tarjetas apiladas a su lado. */
const SIDE_CHART_HEIGHT = 268;

interface NumbersMosaicProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  stats: ProfileStats;
  completed: readonly BookVisit[];
  months: readonly { month: string; visits: number; total: number }[];
  showMoney: boolean;
  formatMoney: (value: number) => string;
  now: Date;
  /** Abrir la lista de visitas que hay detrás de una cifra o una parte de su gráfica. */
  onOpenList: (list: VisitList) => void;
  /** Abrir el detalle de una cifra que no es una lista de visitas (servicios, fidelidad, mensajes). */
  onOpenDetail: (detail: MetricsDetail) => void;
}

/**
 * El detalle de Métricas, debajo de las 8 cifras de arriba (`ProfileKpiStrip`): aquí no se repite ninguna, va lo que
 * las explica. Cómo cumple sus citas en el anillo y sus visitas mes a mes; con cuánta antelación reserva, qué se hace
 * y cuánto se le escribe; y su fidelidad (membresía, lo que tiene a su favor y a quién trajo).
 */
export function NumbersMosaic({ detail, customer, stats, completed, months, showMoney, formatMoney, now, onOpenList, onOpenDetail }: NumbersMosaicProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const lead = useLeadSeries(detail, now);
  const loyalty = useLoyaltyNumbers(detail.item.id, customer);
  const totals = totalsOf([...completed], months.length);
  const services = serviceStatsOf([...completed]);
  const { state } = detail.item;
  const monthLabel = (key: string) => {
    const [year, month] = key.split("-").map(Number);
    return formatDate(new Date(year, month - 1, 1), MONTH).replace(".", "");
  };
  const all = detail.visits;
  const see = t("book.act.seeDetail");
  const open = (title: string, visits: readonly BookVisit[], extra: Partial<VisitList> = {}) => onOpenList({ title, visits, ...extra });
  const reliabilityTitle = t("book.v2.metrics.reliabilitySplit");
  const sliceStatus = { kept: "completed", cancelled: "cancelled", noShow: "noShow" } as const;
  const sliceLabel = { kept: t("book.v2.metrics.kept"), cancelled: t("book.v2.metrics.cancelled"), noShow: t("book.v2.metrics.noShow") } as const;
  const monthlyTitle = t("book.v2.metrics.monthlyTitle");
  const onMonth = useChartClick((click) => {
    const row = months[click.dataIndex];
    if (!row) return;
    const [year, month] = row.month.split("-").map(Number);
    open(`${monthlyTitle} · ${formatDate(new Date(year, month - 1, 1), MONTH_YEAR)}`, inMonthOf(completed, row.month));
  });

  const leadAndServices = (
    <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
      <OpenTile
        label={`${see}: ${t("book.act.leadTitle")}`}
        onOpen={() => open(t("book.act.leadTitle"), reservedAheadOf(all), { metaOf: (visit) => t("book.act.leadDays", { count: leadDaysOf(visit) }) })}
      >
        <LeadCard stats={stats} lead={lead} />
      </OpenTile>
      <OpenTile label={`${see}: ${t("book.v2.visits.kpiServices")}`} onOpen={() => onOpenDetail({ kind: "services", completed })} testId="metrics-services-open">
        <MetricCard label={t("book.v2.visits.kpiServices")} value={formatNumber(services.length)} caption={services[0] ? t("book.v2.metrics.topService", { service: services[0].service }) : "—"} icon="scissors" />
      </OpenTile>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-12" data-testid="metrics-mosaic">
      {/* Cómo cumple sus citas en el anillo (el reparto que la cifra de arriba no dice) y sus visitas mes a mes. */}
      <div className="min-w-0 sm:col-span-2 lg:col-span-4">
        <CompositionDonut
          className="h-full"
          title={reliabilityTitle}
          description={stats.booked === 0 ? t("book.v2.metrics.reliabilityNone") : t("book.v2.metrics.reliabilityHint", { rate: formatNumber(stats.completedRate), count: formatNumber(stats.booked) })}
          slices={([
            { id: "kept", label: t("book.v2.metrics.kept"), value: state.completedVisits },
            { id: "cancelled", label: t("book.v2.metrics.cancelled"), value: state.cancellations },
            { id: "noShow", label: t("book.v2.metrics.noShow"), value: state.noShows },
          ] satisfies CompositionSlice[]).filter((slice) => slice.value > 0)}
          center={{ value: stats.booked === 0 ? "—" : `${formatNumber(stats.completedRate)}%`, label: t("book.v2.metrics.keptShort") }}
          showShare
          size={RELIABILITY_RING}
          emptyLabel={t("book.v2.metrics.reliabilityNone")}
          onSliceClick={(id) => {
            const key = id as keyof typeof sliceStatus;
            open(`${reliabilityTitle} · ${sliceLabel[key]}`, pastOf(all).filter((visit) => visit.status === sliceStatus[key]));
          }}
          actions={stats.booked > 0 ? <FieldAction label={see} onClick={() => open(reliabilityTitle, pastOf(all))} testId="metrics-reliability-detail" /> : undefined}
        />
      </div>
      <div className="min-w-0 sm:col-span-2 lg:col-span-8">
        <BarChart
          className="h-full"
          title={t("book.v2.metrics.monthlyTitle")}
          description={t("book.v2.metrics.monthlyHint", { count: formatNumber(totals.visits), months: formatNumber(months.length) })}
          data={months.map((row) => ({ label: monthLabel(row.month), value: row.visits }))}
          seriesName={t("book.v2.visits.visitsSeries")}
          height={SIDE_CHART_HEIGHT}
          empty={completed.length === 0}
          onChartReady={onMonth}
          actions={completed.length > 0 ? <FieldAction label={see} onClick={() => open(monthlyTitle, completed)} testId="metrics-monthly-detail" /> : undefined}
        />
      </div>

      {/* Con cuánta antelación reserva y qué se hace, al lado de cuánto se le escribe; debajo, su fidelidad. */}
      {leadAndServices}
      {loyalty ? (
        <>
          <div className="min-w-0 sm:col-span-2 lg:col-span-8">
            <AreaChart
              className="h-full"
              title={t("book.v2.loyalty.written")}
              description={t("book.v2.metrics.writtenHint", { count: formatNumber(loyalty.written) })}
              data={loyalty.monthly.map((row) => ({ label: monthLabel(row.label), value: row.value }))}
              seriesName={t("book.v2.loyalty.written")}
              height={SIDE_CHART_HEIGHT - 60}
              empty={loyalty.written === 0}
              actions={<FieldAction label={see} onClick={() => onOpenDetail({ kind: "messages", numbers: loyalty })} testId="metrics-messages-open" />}
            />
          </div>
          {/* Lo de fidelidad abre su detalle aquí; desde él se va a Fidelidad. */}
          <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-3 lg:col-span-12" data-testid="loyalty-kpis">
            <OpenTile label={`${see}: ${t("customers.rel.membership")}`} onOpen={() => onOpenDetail({ kind: "membership", numbers: loyalty })} testId="metrics-membership-open">
              <MembershipCard numbers={loyalty} />
            </OpenTile>
            <OpenTile label={`${see}: ${t("book.v2.loyalty.inFavor")}`} onOpen={() => onOpenDetail({ kind: "favor", numbers: loyalty })}>
              <InFavorCard numbers={loyalty} showMoney={showMoney} formatMoney={formatMoney} />
            </OpenTile>
            <OpenTile label={`${see}: ${t("customers.referral.brought")}`} onOpen={() => onOpenDetail({ kind: "brought", numbers: loyalty })}>
              <BroughtCard numbers={loyalty} showMoney={showMoney} formatMoney={formatMoney} />
            </OpenTile>
          </div>
        </>
      ) : (
        <>
          {/* Mientras llega su fidelidad: la gráfica y las tres tarjetas con su título, sin números en cero. */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-8">
            <AreaChart className="h-full" title={t("book.v2.loyalty.written")} data={[]} seriesName={t("book.v2.loyalty.written")} height={SIDE_CHART_HEIGHT - 60} loading />
          </div>
          <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-3 lg:col-span-12">
            <MetricCard loading label={t("customers.rel.membership")} value="" />
            <MetricCard loading label={t("book.v2.loyalty.inFavor")} value="" />
            <MetricCard loading label={t("customers.referral.brought")} value="" />
          </div>
        </>
      )}
    </div>
  );
}
