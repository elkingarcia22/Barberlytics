import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarChart, BarList, DistributionBar } from "@/components/charts";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { BookVisitsTimeline } from "../BookVisitsTimeline";
import { spendByMonth } from "../journey";
import type { BookDetail, BookVisit } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";

/**
 * «Visitas y cortes»: arriba, lo que dicen sus visitas en conjunto —cuánto deja cada mes, qué pide, cómo reserva y
 * cómo paga—; abajo, el detalle: su historial visita a visita y, al lado, la fórmula de cada corte para repetirlo.
 */

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const SOURCES: readonly BookVisit["source"][] = ["online", "internal", "walkin"];
const METHODS: readonly NonNullable<BookVisit["method"]>[] = ["card", "cash", "transfer", "link", "mixed"];

export function ProfileVisits({ detail, customer, nameOf, showMoney, formatMoney, now, historyInJourney = false }: { detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; now: Date; /** Con el Explorador del Recorrido, el historial vive allá y aquí quedan solo los productos. */ historyInJourney?: boolean }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const completed = detail.visits.filter((visit) => visit.status === "completed");
  const months = spendByMonth(detail.visits, now);
  const services = countBy(completed, (visit) => visit.service);
  const chartTitle = showMoney ? t("book.v2.visits.spend") : t("book.v2.visits.perMonth");
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-visits">
      <div className="grid gap-stack lg:grid-cols-3">
        <BarChart
          className="lg:col-span-2"
          title={chartTitle}
          description={t("book.v2.visits.spendHint")}
          seriesName={showMoney ? t("book.v2.visits.spendSeries") : t("book.v2.visits.visitsSeries")}
          data={months.map((month) => ({ label: formatDate(new Date(`${month.month}-15T12:00:00`), MONTH), value: showMoney ? month.total : month.visits }))}
          empty={completed.length === 0}
          height={300}
        />
        <InfoCard title={t("book.v2.visits.how")} description={t("book.v2.visits.howHint")}>
          <div className="flex flex-col gap-6">
            <Breakdown title={t("book.v2.visits.sourceLabel")} segments={SOURCES.map((source) => ({ id: source, label: t(SOURCE_KEYS[source]), value: completed.filter((visit) => visit.source === source).length }))} />
            <Breakdown title={t("book.v2.visits.methodLabel")} segments={METHODS.map((method) => ({ id: method, label: t(METHOD_KEYS[method]), value: completed.filter((visit) => visit.method === method).length }))} />
          </div>
        </InfoCard>
      </div>
      <BarList
        title={t("book.v2.visits.services")}
        description={t("book.v2.visits.servicesHint")}
        items={services.map(([service, list]) => ({ id: service, label: service, value: list.length, meta: showMoney ? formatMoney(list.reduce((sum, visit) => sum + visit.total, 0)) : undefined }))}
        formatValue={formatNumber}
        limit={6}
        emptyLabel={t("book.v2.visits.none")}
      />
      {historyInJourney ? (
        <InfoCard title={t("book.v2.visits.products")} description={t("book.v2.visits.productsHint")}>
          <BookVisitsTimeline filterable={false} visits={[]} products={customer?.products ?? []} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />
        </InfoCard>
      ) : (
        <InfoCard title={t("book.v2.visits.history")} description={t("book.v2.visits.historyHint")}>
          <BookVisitsTimeline filterable={false} visits={detail.visits} products={customer?.products ?? []} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />
        </InfoCard>
      )}
    </div>
  );
}

/** Un reparto con su nombre encima; sin los tramos en cero, que solo alargan la leyenda. */
function Breakdown({ title, segments }: { title: string; segments: { id: string; label: string; value: number }[] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <h3 className="text-xs font-medium text-text-muted">{title}</h3>
      <DistributionBar segments={segments.filter((segment) => segment.value > 0)} unit={t("book.v2.visits.unit")} formatValue={formatNumber} emptyLabel={t("book.v2.visits.none")} ariaLabel={title} />
    </section>
  );
}

function countBy<T>(items: readonly T[], keyOf: (item: T) => string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(keyOf(item), [...(groups.get(keyOf(item)) ?? []), item]);
  return [...groups.entries()];
}
