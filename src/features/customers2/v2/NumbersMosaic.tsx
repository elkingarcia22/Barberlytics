import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { AreaChart, BarChart, CompositionDonut, MetricCard, useChartClick, type CompositionSlice } from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";
import type { CustomerDetail } from "@/features/customers/types";
import type { ProfileStats } from "../profileStats";
import type { BookDetail, BookVisit } from "../types";
import { serviceStatsOf, totalsOf } from "../visitStats";
import { BroughtCard, InFavorCard, MembershipCard } from "./LoyaltyCards";
import { useLoyaltyNumbers } from "./loyaltyNumbers";
import { LeadCard, LifetimeCard, RebookCard } from "./ProfileSummaryKpis";
import { useSummarySeries } from "./summarySeries";
import { FieldAction, OpenTile } from "./profileActions";
import { inMonthOf, leadDaysOf, pastOf, rebookOf, reservedAheadOf } from "./metricsLists";
import type { VisitList } from "./VisitListDrawer";
import type { MetricsDetail } from "./MetricsDetailDrawer";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
/** Diámetro del anillo de cumplimiento: la tarjeta grande ocupa dos filas y el anillo las llena. */
const RELIABILITY_RING = 184;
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
 * «Sus números» como mosaico, no como filas iguales: cada cifra con la forma que mejor la cuenta. Arriba su relación con
 * la barbería —cómo cumple sus citas en grande con el anillo de vino, canceló y no vino; lo que lleva alargado con su
 * curva; si reagenda y con cuánta antelación—; en medio sus visitas mes a mes en barras con el ticket y los servicios al lado; abajo la fidelidad,
 * con la membresía y lo suyo a un lado y cuánto se le escribe en una curva al otro.
 */
export function NumbersMosaic({ detail, customer, stats, completed, months, showMoney, formatMoney, now, onOpenList, onOpenDetail }: NumbersMosaicProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { growth, lead } = useSummarySeries(detail, now, showMoney);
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
  const reliabilityTitle = t("customers.overview.reliability");
  const sliceStatus = { kept: "completed", cancelled: "cancelled", noShow: "noShow" } as const;
  const sliceLabel = { kept: t("book.v2.metrics.kept"), cancelled: t("book.v2.metrics.cancelled"), noShow: t("book.v2.metrics.noShow") } as const;
  const monthlyTitle = t("book.v2.metrics.monthlyTitle");
  const onMonth = useChartClick((click) => {
    const row = months[click.dataIndex];
    if (!row) return;
    const [year, month] = row.month.split("-").map(Number);
    open(`${monthlyTitle} · ${formatDate(new Date(year, month - 1, 1), MONTH_YEAR)}`, inMonthOf(completed, row.month));
  });

  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-12" data-testid="metrics-mosaic">
      {/* Su relación: cómo cumple sus citas manda (grande, en dos filas, con el anillo del reparto en los dorados del
          tema, como las demás gráficas); a su lado, alargado,
          lo que lleva con su curva, y debajo si reagenda y con cuánta antelación. */}
      <div className="min-w-0 sm:col-span-2 lg:col-span-5 lg:row-span-2">
        <CompositionDonut
          className="h-full"
          title={t("customers.overview.reliability")}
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
      <OpenTile className="sm:col-span-2 lg:col-span-7" label={`${see}: ${t("book.profile.completed")}`} onOpen={() => open(t("book.profile.completed"), completed)} testId="metrics-lifetime-open">
        <LifetimeCard detail={detail} stats={stats} showMoney={showMoney} formatMoney={formatMoney} growth={growth} />
      </OpenTile>
      <OpenTile
        className="lg:col-span-3"
        label={`${see}: ${t("book.act.rebookTitle")}`}
        onOpen={() => {
          const rows = rebookOf(all);
          const flags = new Map(rows.map((row) => [row.visit.id, row.rebooked]));
          open(t("book.act.rebookTitle"), rows.map((row) => row.visit), { metaOf: (visit) => (flags.get(visit.id) ? t("book.act.rebookYes") : t("book.act.rebookNo")) });
        }}
      >
        <RebookCard stats={stats} />
      </OpenTile>
      <OpenTile
        className="lg:col-span-4"
        label={`${see}: ${t("book.act.leadTitle")}`}
        onOpen={() => open(t("book.act.leadTitle"), reservedAheadOf(all), { metaOf: (visit) => t("book.act.leadDays", { count: leadDaysOf(visit) }) })}
      >
        <LeadCard stats={stats} lead={lead} />
      </OpenTile>

      {/* Sus visitas: mes a mes en barras, con el ticket y los servicios apilados al lado. */}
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
      <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
        {showMoney && (
          <OpenTile label={`${see}: ${t("customers.overview.avgTicket")}`} onOpen={() => open(t("customers.overview.avgTicket"), [...completed].sort((a, b) => b.total - a.total))}>
            <MetricCard
              label={t("customers.overview.avgTicket")}
              value={totals.avgTicket === null ? "—" : formatMoney(totals.avgTicket)}
              caption={totals.minTicket === null || totals.maxTicket === null ? undefined : t("book.v2.visits.kpiTicketRange", { min: formatMoney(totals.minTicket), max: formatMoney(totals.maxTicket) })}
              icon="award"
            />
          </OpenTile>
        )}
        <OpenTile label={`${see}: ${t("book.v2.visits.kpiServices")}`} onOpen={() => onOpenDetail({ kind: "services", completed })} testId="metrics-services-open">
          <MetricCard label={t("book.v2.visits.kpiServices")} value={formatNumber(services.length)} caption={services[0] ? t("book.v2.metrics.topService", { service: services[0].service }) : "—"} icon="scissors" />
        </OpenTile>
        <OpenTile label={`${see}: ${t("book.v2.metrics.online")}`} onOpen={() => open(t("book.v2.metrics.online"), all.filter((visit) => visit.source === "online"))}>
          <MetricCard label={t("book.v2.metrics.online")} value={`${formatNumber(totals.onlineShare)}%`} caption={t("book.v2.metrics.onlineHint")} icon="calendar" />
        </OpenTile>
      </div>

      {/* Su fidelidad: la membresía y lo suyo apilados, y cuánto se le escribe en una curva. */}
      {loyalty ? (
        <>
          <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1" data-testid="loyalty-kpis">
            {/* Lo de fidelidad abre su detalle aquí; desde él se va a Fidelidad y contacto. */}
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
          <div className="min-w-0 sm:col-span-2 lg:col-span-8">
            <AreaChart
              className="h-full"
              title={t("book.v2.loyalty.written")}
              description={t("book.v2.metrics.writtenHint", { count: formatNumber(loyalty.written) })}
              data={loyalty.monthly.map((row) => ({ label: monthLabel(row.label), value: row.value }))}
              seriesName={t("book.v2.loyalty.written")}
              height={SIDE_CHART_HEIGHT}
              empty={loyalty.written === 0}
              actions={<FieldAction label={see} onClick={() => onOpenDetail({ kind: "messages", numbers: loyalty })} testId="metrics-messages-open" />}
            />
          </div>
        </>
      ) : (
        <Skeleton className="h-64 w-full rounded-2xl sm:col-span-2 lg:col-span-12" />
      )}
    </div>
  );
}
