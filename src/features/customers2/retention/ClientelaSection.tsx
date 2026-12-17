import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarChart, BarList, CompositionDonut, MetricCard, MetricRing, useChartClick, useChartPalette } from "@/components/charts";
import { LoadingRegion, SkeletonChart, SkeletonMetricRow } from "@/components/feedback";
import { useMoney } from "@/features/calendar/calendarFormat";
import { SOURCE_KEYS } from "@/features/customers/customersUtils";
import type { CustomerSource } from "@/features/customers/loyalty";
import { STAGE_KEYS, UNKNOWN_SOURCE, rhythmLabel } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import type { BookRow } from "../types";
import { OpenTile } from "../v2/profileActions";
import { RetentionSection } from "./retentionShared";
import { pulseOf } from "./retentionModel";
import { keepByBandOf, type RatingBand } from "./ratingsCross";
import { useRatingsCross } from "./useRatingsCross";
import type { OpenDrill } from "./retentionFormat";
import { avgYearOf, clientelaOf, shareOfClients, type PeopleBucket, type RhythmBucketId, type ValueQuintileId, type VisitBucketId } from "./clientelaModel";

/** Por debajo de este cumplimiento la cifra se pinta en rojo, como en la ficha. */
const LOW_COMPLETION = 70;
/** Alto de las gráficas de barras: el mismo de las de la ficha al lado de un anillo. */
const CHART_HEIGHT = 240;

const RHYTHM_KEYS: Readonly<Record<RhythmBucketId, AppMessageKey>> = { w2: "book.met.rhythm.w2", w4: "book.met.rhythm.w4", w6: "book.met.rhythm.w6", w8: "book.met.rhythm.w8", more: "book.met.rhythm.more" };
const VISIT_KEYS: Readonly<Record<VisitBucketId, AppMessageKey>> = { one: "book.met.visits.one", few: "book.met.visits.few", some: "book.met.visits.some", many: "book.met.visits.many" };
const VALUE_KEYS: Readonly<Record<ValueQuintileId, AppMessageKey>> = { q1: "book.met.value.q1", q2: "book.met.value.q2", q3: "book.met.value.q3", q4: "book.met.value.q4", q5: "book.met.value.q5" };

/**
 * «Clientela», la primera vista de Métricas: la clientela entera leída como la pestaña Métricas de la ficha lee a una
 * persona. Arriba, ocho cifras (cuántos son, cada cuánto vuelven, cuánto vienen y dejan, si cumplen, si ya tienen la
 * siguiente y a cuántos se recuperó); debajo, cómo se reparten (quién deja el valor, en qué etapa están, su ritmo,
 * cuántas veces han venido, cómo llegaron y de quién son clientes). Cada cifra y cada parte de una gráfica abre a sus
 * personas en el drawer de Retención. Sigue la sede y el periodo de arriba.
 */
export function ClientelaSection({ report, rows, rowsPending = false, onOpen }: { report: RetentionReport; rows: readonly BookRow[]; /** La lista aún no llega: las cifras salen de ella, así que van en skeleton y no en cero. */ rowsPending?: boolean; onOpen: OpenDrill }) {
  const t = useAppT();
  const numbers = React.useMemo(() => clientelaOf(rows, report), [rows, report]);
  if (rowsPending) return <ClientelaSkeleton />;
  const open = (title: string, groups: readonly { label: string; ids: readonly string[] }[], description?: string) => onOpen({ title, description, groups });
  return (
    <div className="flex min-w-0 flex-col gap-8" data-testid="clientela">
      <RetentionSection title={t("book.met.numbers.section")} description={t("book.met.numbers.sectionHint")}>
        <ClientelaKpis report={report} numbers={numbers} open={open} />
      </RetentionSection>
      <RetentionSection title={t("book.met.split.section")} description={t("book.met.split.sectionHint")}>
        <ClientelaSplit numbers={numbers} open={open} />
        <KeepByRating report={report} clients={numbers.clients} open={open} />
      </RetentionSection>
    </div>
  );
}

/** «Clientela» mientras llega la lista: las dos secciones con su título; las cuatro cifras y las gráficas en skeleton. */
export function ClientelaSkeleton() {
  const t = useAppT();
  return (
    <div className="flex min-w-0 flex-col gap-8" data-testid="clientela-loading">
      <RetentionSection title={t("book.met.numbers.section")} description={t("book.met.numbers.sectionHint")}>
        <LoadingRegion>
          <SkeletonMetricRow count={4} />
        </LoadingRegion>
      </RetentionSection>
      <RetentionSection title={t("book.met.split.section")} description={t("book.met.split.sectionHint")}>
        <LoadingRegion className="grid grid-cols-1 gap-stack lg:grid-cols-6">
          <SkeletonChart className="lg:col-span-4" />
          <SkeletonChart className="lg:col-span-2" shape="donut" />
          <SkeletonChart className="lg:col-span-3" />
          <SkeletonChart className="lg:col-span-3" />
        </LoadingRegion>
      </RetentionSection>
    </div>
  );
}

type Numbers = ReturnType<typeof clientelaOf>;
type Open = (title: string, groups: readonly { label: string; ids: readonly string[] }[], description?: string) => void;

function ClientelaKpis({ report, numbers, open }: { report: RetentionReport; numbers: Numbers; open: Open }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const palette = useChartPalette();
  const see = t("book.act.seeDetail");
  const percent = (value: number | null) => (value === null ? "—" : `${formatNumber(value, { maximumFractionDigits: 1 })}%`);
  const rhythm = numbers.medianRhythm === null ? null : rhythmLabel(numbers.medianRhythm);
  const avgYear = avgYearOf(report, numbers.clients);
  const nextShare = shareOfClients(numbers.withNext, numbers.clients);
  const barberShare = shareOfClients(numbers.withBarber, numbers.clients);
  const lowCompletion = numbers.reliability !== null && numbers.reliability < LOW_COMPLETION;
  const withoutNext = numbers.clients.filter((id) => !numbers.withNext.includes(id));
  const tile = (label: string, groups: readonly { label: string; ids: readonly string[] }[], card: React.ReactNode, testId?: string) => (
    <OpenTile label={`${see}: ${label}`} onOpen={() => open(label, groups)} testId={testId}>
      {card}
    </OpenTile>
  );

  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-4" data-testid="clientela-kpis">
      {tile(
        t("book.met.kpi.clients"),
        [
          { label: t("book.met.kpi.newcomers"), ids: numbers.newcomers },
          { label: t("book.met.kpi.clients"), ids: numbers.clients },
        ],
        <MetricCard label={t("book.met.kpi.clients")} value={formatNumber(numbers.clients.length)} caption={t("book.met.kpi.clientsCaption", { count: formatNumber(numbers.newcomers.length) })} icon="users" />,
        "clientela-kpi-clients",
      )}
      <MetricCard
        label={t("book.met.kpi.rhythm")}
        value={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")}
        caption={t("book.met.kpi.rhythmCaption", { count: formatNumber(numbers.withRhythm) })}
        icon="refresh"
      />
      <MetricCard label={t("book.met.kpi.visits")} value={numbers.avgVisits === null ? "—" : formatNumber(numbers.avgVisits, { maximumFractionDigits: 1 })} caption={t("book.met.kpi.visitsCaption")} icon="calendar" />
      <MetricCard label={t("book.met.kpi.ltv")} value={numbers.avgLtv === null ? "—" : formatMoney(numbers.avgLtv)} caption={t("book.met.kpi.ltvCaption")} icon="analytics" />
      <MetricCard label={t("book.met.kpi.year")} value={avgYear === null ? "—" : formatMoney(avgYear)} caption={t("book.met.kpi.yearCaption", { ticket: formatMoney(report.avgTicket) })} icon="award" />
      {tile(
        t("customers.overview.reliability"),
        [{ label: t("book.met.kpi.noShowers"), ids: numbers.noShowers }],
        <MetricCard
          label={t("customers.overview.reliability")}
          value={percent(numbers.reliability)}
          caption={t("book.v2.summary.reliabilityCaption", { cancelled: formatNumber(numbers.cancellations), noShow: formatNumber(numbers.noShows) })}
          tone={lowCompletion ? "negative" : "brand"}
          icon="check"
          chart={numbers.reliability === null ? undefined : <MetricRing value={numbers.reliability} color={lowCompletion ? palette.negative : palette.brand} ariaLabel={`${t("customers.overview.reliability")}: ${percent(numbers.reliability)}`} />}
        />,
        "clientela-kpi-reliability",
      )}
      {tile(
        t("book.met.kpi.next"),
        [
          { label: t("book.met.kpi.withoutNext"), ids: withoutNext },
          { label: t("book.met.kpi.next"), ids: numbers.withNext },
        ],
        <MetricCard
          label={t("book.met.kpi.next")}
          value={percent(nextShare)}
          caption={t("book.met.kpi.nextCaption", { count: formatNumber(numbers.withNext.length) })}
          icon="calendar"
          chart={nextShare === null ? undefined : <MetricRing value={nextShare} color={palette.brand} ariaLabel={`${t("book.met.kpi.next")}: ${percent(nextShare)}`} />}
        />,
        "clientela-kpi-next",
      )}
      {tile(
        t("book.met.kpi.barber"),
        [
          { label: t("book.met.kpi.barber"), ids: numbers.withBarber },
          { label: t("book.met.kpi.shop"), ids: numbers.shopOnly },
        ],
        <MetricCard
          label={t("book.met.kpi.barber")}
          value={percent(barberShare)}
          caption={t("book.met.kpi.barberCaption", { count: formatNumber(numbers.shopOnly.length) })}
          icon="star"
          chart={barberShare === null ? undefined : <MetricRing value={barberShare} color={palette.brand} ariaLabel={`${t("book.met.kpi.barber")}: ${percent(barberShare)}`} />}
        />,
      )}
    </div>
  );
}

const BAND_KEYS: Readonly<Record<RatingBand, AppMessageKey>> = { good: "book.met.ratings.good", fair: "book.met.ratings.fair", bad: "book.met.ratings.bad", none: "book.met.ratings.none" };
const BAND_TONE: Readonly<Record<RatingBand, "positive" | "warning" | "negative" | "neutral">> = { good: "positive", fair: "warning", bad: "negative", none: "neutral" };

/**
 * «¿Vuelven más los que califican bien?»: por cómo califican (bien, regular, mal o sin contestar), qué parte sigue
 * viniendo. Cruza Satisfacción con el ritmo: si los que califican mal se van más, la opinión es lo que hay que cuidar.
 * Cada fila abre a sus personas, separadas entre los que siguen viniendo y los que no.
 */
function KeepByRating({ report, clients, open }: { report: RetentionReport; clients: readonly string[]; open: Open }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const ratings = useRatingsCross();
  const bands = React.useMemo(() => keepByBandOf(clients, ratings.clients, new Set(pulseOf(report).active)), [clients, ratings.clients, report]);
  if (!ratings.ready) return <SkeletonChart className="mt-stack" />;
  const title = t("book.met.ratings.title");
  const items = bands
    .filter((band) => band.ids.length > 0)
    .map((band) => ({ id: band.id, label: t(BAND_KEYS[band.id]), value: band.share ?? 0, tone: BAND_TONE[band.id], meta: t("book.met.ratings.meta", { count: formatNumber(band.ids.length) }) }));
  return (
    <div className="mt-stack min-w-0" data-testid="clientela-ratings">
      <BarList
        title={title}
        description={t("book.met.ratings.caption")}
        items={items}
        sorted={false}
        formatValue={(value) => `${formatNumber(value, { maximumFractionDigits: 1 })} %`}
        emptyLabel={t("book.met.empty")}
        onItemClick={(id) => {
          const band = bands.find((item) => item.id === id);
          if (!band) return;
          const active = new Set(band.active);
          open(`${title} · ${t(BAND_KEYS[band.id])}`, [
            { label: t("book.ret.pulse.active"), ids: band.active },
            { label: t("book.met.ratings.notActive"), ids: band.ids.filter((clientId) => !active.has(clientId)) },
          ]);
        }}
      />
    </div>
  );
}

/** Una gráfica de barras de grupos de personas: tocar una barra abre a sus personas. */
function PeopleBars<Id extends string>({ title, description, buckets, labelOf, amountOf, seriesName, open, testId }: { title: string; description?: string; buckets: readonly PeopleBucket<Id>[]; labelOf: (id: Id) => string; amountOf?: (bucket: PeopleBucket<Id>) => number; seriesName: string; open: Open; testId?: string }) {
  const onChartReady = useChartClick((click) => {
    const bucket = buckets[click.dataIndex];
    if (bucket) open(`${title} · ${labelOf(bucket.id)}`, [{ label: labelOf(bucket.id), ids: bucket.ids }]);
  });
  const data = buckets.map((bucket) => ({ label: labelOf(bucket.id), value: amountOf ? amountOf(bucket) : bucket.ids.length }));
  return (
    <div className="min-w-0" data-testid={testId}>
      <BarChart title={title} description={description} data={data} seriesName={seriesName} height={CHART_HEIGHT} empty={data.every((row) => row.value === 0)} onChartReady={onChartReady} />
    </div>
  );
}

function ClientelaSplit({ numbers, open }: { numbers: Numbers; open: Open }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const clientsUnit = t("book.met.unit");
  const center = { value: formatNumber(numbers.clients.length), label: clientsUnit };
  const sourceLabel = (id: string) => (id === UNKNOWN_SOURCE ? t("customers.origin.none") : SOURCE_KEYS[id as CustomerSource] ? t(SOURCE_KEYS[id as CustomerSource]) : id);
  const stageSlices = numbers.stages.filter((stage) => stage.ids.length > 0).map((stage) => ({ id: stage.id, label: t(STAGE_KEYS[stage.id]), value: stage.ids.length }));
  const relationSlices = [
    { id: "barber", label: t("book.met.kpi.barber"), value: numbers.withBarber.length },
    { id: "shop", label: t("book.met.kpi.shop"), value: numbers.shopOnly.length },
  ].filter((slice) => slice.value > 0);
  const byId = <Id extends string>(buckets: readonly PeopleBucket<Id>[], id: string) => buckets.find((bucket) => bucket.id === id)?.ids ?? [];

  return (
    <div className="grid grid-cols-1 gap-stack lg:grid-cols-6" data-testid="clientela-split">
      <div className="min-w-0 lg:col-span-4">
        <PeopleBars
          title={t("book.met.value.title")}
          description={numbers.topShare === null ? undefined : t("book.met.value.caption", { share: formatNumber(numbers.topShare, { maximumFractionDigits: 1 }) })}
          buckets={numbers.value}
          labelOf={(id) => t(VALUE_KEYS[id])}
          amountOf={(bucket) => numbers.value.find((row) => row.id === bucket.id)?.share ?? 0}
          seriesName={t("book.met.value.series")}
          open={open}
          testId="clientela-value"
        />
      </div>
      <CompositionDonut
        className="lg:col-span-2"
        title={t("book.met.stage.title")}
        slices={stageSlices}
        center={center}
        showShare
        size={120}
        emptyLabel={t("book.met.empty")}
        onSliceClick={(id) => open(`${t("book.met.stage.title")} · ${t(STAGE_KEYS[id as keyof typeof STAGE_KEYS])}`, [{ label: t(STAGE_KEYS[id as keyof typeof STAGE_KEYS]), ids: byId(numbers.stages, id) }])}
      />
      <div className="min-w-0 lg:col-span-3">
        <PeopleBars title={t("book.met.rhythm.title")} description={t("book.met.rhythm.caption")} buckets={numbers.rhythm} labelOf={(id) => t(RHYTHM_KEYS[id])} seriesName={clientsUnit} open={open} testId="clientela-rhythm" />
      </div>
      <div className="min-w-0 lg:col-span-3">
        <PeopleBars title={t("book.met.visits.title")} description={t("book.met.visits.caption")} buckets={numbers.visits} labelOf={(id) => t(VISIT_KEYS[id])} seriesName={clientsUnit} open={open} testId="clientela-visits" />
      </div>
      <CompositionDonut
        className="lg:col-span-3"
        title={t("book.met.source.title")}
        slices={numbers.sources.map((source) => ({ id: source.id, label: sourceLabel(source.id), value: source.ids.length }))}
        center={center}
        showShare
        size={120}
        emptyLabel={t("book.met.empty")}
        onSliceClick={(id) => open(`${t("book.met.source.title")} · ${sourceLabel(id)}`, [{ label: sourceLabel(id), ids: byId(numbers.sources, id) }])}
      />
      <CompositionDonut
        className="lg:col-span-3"
        title={t("book.met.relation.title")}
        slices={relationSlices}
        center={center}
        showShare
        size={120}
        emptyLabel={t("book.met.empty")}
        onSliceClick={(id) => open(t("book.met.relation.title"), [{ label: id === "barber" ? t("book.met.kpi.barber") : t("book.met.kpi.shop"), ids: id === "barber" ? numbers.withBarber : numbers.shopOnly }])}
      />
    </div>
  );
}
