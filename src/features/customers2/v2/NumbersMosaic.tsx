import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { AreaChart, BarChart, DistributionBar, MetricCard } from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";
import type { CustomerDetail } from "@/features/customers/types";
import type { ProfileStats } from "../profileStats";
import type { BookDetail, BookVisit } from "../types";
import { serviceStatsOf, totalsOf } from "../visitStats";
import { BroughtCard, InFavorCard, MembershipCard } from "./LoyaltyCards";
import { useLoyaltyNumbers } from "./loyaltyNumbers";
import { LeadCard, LifetimeCard, RebookCard } from "./ProfileSummaryKpis";
import { useSummarySeries } from "./summarySeries";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
/** Alto de la curva de la tarjeta grande: ocupa lo que le dejan dos filas de tarjetas a su lado. */
const HERO_CHART_HEIGHT = 168;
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
}

/**
 * «Sus números» como mosaico, no como filas iguales: cada cifra con la forma que mejor la cuenta. Arriba su relación con
 * la barbería —lo que lleva en grande con su curva, cómo cumple sus citas repartido en una barra, si reagenda y con
 * cuánta antelación—; en medio sus visitas mes a mes en barras con el ticket y los servicios al lado; abajo la fidelidad,
 * con la membresía y lo suyo a un lado y cuánto se le escribe en una curva al otro.
 */
export function NumbersMosaic({ detail, customer, stats, completed, months, showMoney, formatMoney, now }: NumbersMosaicProps) {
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

  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-12" data-testid="metrics-mosaic">
      {/* Su relación: la tarjeta grande ocupa dos filas; a su lado, el reparto de sus citas y dos cifras pequeñas. */}
      <LifetimeCard className="h-full sm:col-span-2 lg:col-span-5 lg:row-span-2" detail={detail} stats={stats} showMoney={showMoney} formatMoney={formatMoney} growth={growth} chartHeight={HERO_CHART_HEIGHT} />
      <div className="min-w-0 sm:col-span-2 lg:col-span-7">
        <DistributionBar
          title={t("customers.overview.reliability")}
          description={stats.booked === 0 ? t("book.v2.metrics.reliabilityNone") : t("book.v2.metrics.reliabilityHint", { rate: formatNumber(stats.completedRate), count: formatNumber(stats.booked) })}
          unit={t("book.v2.metrics.appointments")}
          segments={[
            { id: "kept", label: t("book.v2.metrics.kept"), value: state.completedVisits, tone: "positive" },
            { id: "cancelled", label: t("book.v2.metrics.cancelled"), value: state.cancellations, tone: "warning" },
            { id: "noShow", label: t("book.v2.metrics.noShow"), value: state.noShows, tone: "negative" },
          ]}
          emptyLabel={t("book.v2.visits.none")}
        />
      </div>
      <RebookCard className="lg:col-span-3" stats={stats} />
      <LeadCard className="lg:col-span-4" stats={stats} lead={lead} />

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
        />
      </div>
      <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
        {showMoney && (
          <MetricCard
            label={t("customers.overview.avgTicket")}
            value={totals.avgTicket === null ? "—" : formatMoney(totals.avgTicket)}
            caption={totals.minTicket === null || totals.maxTicket === null ? undefined : t("book.v2.visits.kpiTicketRange", { min: formatMoney(totals.minTicket), max: formatMoney(totals.maxTicket) })}
            icon="award"
          />
        )}
        <MetricCard label={t("book.v2.visits.kpiServices")} value={formatNumber(services.length)} caption={services[0] ? t("book.v2.metrics.topService", { service: services[0].service }) : "—"} icon="scissors" />
        <MetricCard label={t("book.v2.metrics.online")} value={`${formatNumber(totals.onlineShare)}%`} caption={t("book.v2.metrics.onlineHint")} icon="calendar" />
      </div>

      {/* Su fidelidad: la membresía y lo suyo apilados, y cuánto se le escribe en una curva. */}
      {loyalty ? (
        <>
          <div className="grid min-w-0 gap-stack sm:col-span-2 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1" data-testid="loyalty-kpis">
            <MembershipCard numbers={loyalty} />
            <InFavorCard numbers={loyalty} showMoney={showMoney} formatMoney={formatMoney} />
            <BroughtCard numbers={loyalty} showMoney={showMoney} formatMoney={formatMoney} />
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
            />
          </div>
        </>
      ) : (
        <Skeleton className="h-64 w-full rounded-2xl sm:col-span-2 lg:col-span-12" />
      )}
    </div>
  );
}
