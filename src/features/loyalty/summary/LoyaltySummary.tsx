import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarList, ChartCard, CompositionDonut, DistributionBar, MetricCard, SparklineChart, useChartClick, useChartPalette, type EChartsOption } from "@/components/charts";
import { SectionHeader } from "@/components/utility";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMoney } from "@/features/calendar/calendarFormat";
import { STAGES, STAGE_KEYS, PARAM } from "@/features/customers2/bookModel";
import { useTouchSummaryQuery } from "@/features/customers2/queries";
import { SatisfactionThemes } from "@/features/customers2/satisfaction/SatisfactionOverview";
import { DEFAULT_PERIOD, SATISFACTION_PARAM, deltaOf, inPeriod, summaryOf, topThemes, type SatisfactionSummary } from "@/features/customers2/satisfaction/satisfactionModel";
import { useSatisfactionQuery, useSurveySettingsQuery } from "@/features/customers2/satisfaction/satisfactionQueries";
import { DEFAULT_SURVEY_SETTINGS, type SatisfactionReport, type SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TouchKind, TouchSummary } from "@/features/customers2/touches";
import { OpenTile, FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { useBranchId } from "@/features/team/teamUtils";
import { LOYALTY_PATH } from "../loyaltyRoutes";
import { LoyaltyDetailDrawer, type LoyaltyDetail } from "./LoyaltyDetailDrawer";
import { KIND_KEYS, KIND_PATH, kindColor } from "./summaryKinds";
import { SummaryFilterBar } from "./SummaryFilterBar";
import { hasRange, inWindow, monthsOfWindow, parseSummaryFilters, previousWindowOf, scopeResponses, touchFiltersOf, windowOf, writeSummaryFilters, type SummaryFilters } from "./summaryFilters";
import { OPINION_MONTHS, TOUCH_KINDS, broughtIn, broughtTotalsOf, monthDate, opinionMonthsIn, opinionMonthsOf, recoveryOf, starsOf, type OpinionMonth } from "./summaryModel";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
/** Alto de las dos gráficas grandes: lo que mide el anillo que va a su lado. */
const MAIN_CHART_HEIGHT = 260;
/** Lo que va a Satisfacción desde el tablero mira todo lo que guarda la encuesta. */
/** Lo que guarda la encuesta: un periodo sin inicio empieza ahí. */
const SURVEY_KEPT_DAYS = 180;
const DAY_MS = 86_400_000;

/**
 * Fidelización › Resumen: el tablero de si los clientes quieren volver, con el lenguaje de Métricas y de la ficha.
 * Arriba el pulso (cuatro cifras con su curva); debajo qué opinan (mes a mes, el reparto del NPS, lo que mencionan y las
 * estrellas) y qué los trae de vuelta (mes a mes por cada cosa, su reparto, quién responde y qué pasó con las malas).
 * Cada gráfica, y cada parte de ella, abre su detalle o la pestaña donde vive.
 */
export function LoyaltySummary() {
  const [params, setParams] = useSearchParams();
  const filters = React.useMemo(() => parseSummaryFilters(params), [params]);
  const satisfaction = useSatisfactionQuery();
  const touches = useTouchSummaryQuery(touchFiltersOf(filters));
  const settings = useSurveySettingsQuery();
  const branchId = useBranchId();
  const now = React.useMemo(() => new Date(), []);
  const [detail, setDetail] = React.useState<LoyaltyDetail | null>(null);
  const branchItems = React.useMemo(() => (satisfaction.data?.items ?? []).filter((item) => item.branchId === branchId), [satisfaction.data, branchId]);
  const opinion = React.useMemo(() => opinionViewOf(branchItems, filters, now), [branchItems, filters, now]);
  const barbers = React.useMemo(() => barbersOf(branchItems), [branchItems]);
  const services = React.useMemo(() => [...new Set(branchItems.map((item) => item.service).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [branchItems]);
  if (!satisfaction.data || !touches.data) return <SummarySkeleton />;
  // Lo que se ve debajo del pulso, el detalle y la recuperación miran las mismas respuestas: las de los filtros.
  const report: SatisfactionReport = { ...satisfaction.data, items: opinion.shown, sent: [] };
  const onFilters = (next: SummaryFilters) => setParams((previous) => writeSummaryFilters(previous, next), { replace: true });
  return (
    <div className="flex flex-col gap-section" data-testid="loyalty-summary">
      <SummaryFilterBar filters={filters} onChange={onFilters} barbers={barbers} services={services} scoped={{ answers: opinion.shown.length, visits: broughtTotalsOf(touches.data).brought }} />
      <Dashboard report={report} opinion={opinion} filters={filters} touches={touches.data} lowRating={(settings.data ?? DEFAULT_SURVEY_SETTINGS).lowRating} onDetail={setDetail} />
      <LoyaltyDetailDrawer detail={detail} report={report} touches={touches.data} onClose={() => setDetail(null)} />
    </div>
  );
}

interface OpinionView {
  months: OpinionMonth[];
  /** El plazo del pulso y el de antes, para su comparación. */
  current: SatisfactionSummary;
  previous: SatisfactionSummary;
  /** Las respuestas de los meses que se ven: lo de debajo del pulso cuadra con la gráfica. */
  shown: SatisfactionResponse[];
}

/**
 * La encuesta según los filtros. Sin periodo, los seis meses de la gráfica y el pulso de 90 días frente a los 90 de
 * antes; con periodo, sus meses y el pulso del periodo frente al de igual largo justo antes.
 */
function opinionViewOf(items: readonly SatisfactionResponse[], filters: SummaryFilters, now: Date): OpinionView {
  const scoped = scopeResponses(items, filters);
  const window = windowOf(filters, now, new Date(now.getTime() - SURVEY_KEPT_DAYS * DAY_MS));
  if (!window) {
    const months = opinionMonthsOf(scoped, now);
    return { months, current: summaryOf(inPeriod(scoped, DEFAULT_PERIOD, now), 0), previous: summaryOf(inPeriod(scoped, DEFAULT_PERIOD, now, 1), 0), shown: months.flatMap((row) => row.items) };
  }
  const shown = inWindow(scoped, window);
  return { months: opinionMonthsIn(shown, monthsOfWindow(window)), current: summaryOf(shown, 0), previous: summaryOf(inWindow(scoped, previousWindowOf(window)), 0), shown };
}

/** Los barberos que tienen respuestas en la sede, por nombre. */
function barbersOf(items: readonly SatisfactionResponse[]): { id: string; name: string }[] {
  const byId = new Map<string, string>();
  for (const item of items) if (item.barberId) byId.set(item.barberId, item.barberName);
  return [...byId].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}

interface DashboardProps {
  report: SatisfactionReport;
  opinion: OpinionView;
  filters: SummaryFilters;
  touches: TouchSummary;
  /** Desde cuántas estrellas una respuesta es mala (lo que dice la encuesta). */
  lowRating: number;
  onDetail: (detail: LoyaltyDetail) => void;
}

function Dashboard({ report, opinion, filters, touches, lowRating, onDetail }: DashboardProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { months, current, previous, shown } = opinion;
  const wide = summaryOf(shown, 0);
  const ranged = hasRange(filters);
  // Satisfacción mira todo lo guardado y, si hay barbero, el mismo.
  const toSatisfaction = (params: Record<string, string> = {}) =>
    navigate(`${LOYALTY_PATH.satisfaction}?${new URLSearchParams({ ...(filters.from ? { [SATISFACTION_PARAM.from]: filters.from } : {}), ...(filters.to ? { [SATISFACTION_PARAM.to]: filters.to } : {}), ...(filters.barberId ? { [SATISFACTION_PARAM.barber]: filters.barberId } : {}), ...params })}`);
  const toAttention = () => toSatisfaction({ [SATISFACTION_PARAM.view]: "attention" });
  return (
    <>
      <Pulse current={current} previous={previous} months={months} touches={touches} onDetail={onDetail} onAttention={toAttention} />
      <DashboardSection
        title={t("loyalty.dash.opinion")}
        hint={ranged ? t("loyalty.dash.opinionHintRange") : t("loyalty.dash.opinionHint", { months: OPINION_MONTHS })}
        actions={
          <>
            {report.sample && <Badge variant="outline">{t("book.sat.sample.title")}</Badge>}
            <Button variant="outline" size="sm" onClick={() => toSatisfaction()}>
              {t("loyalty.summary.toSatisfaction")} <ArrowRight />
            </Button>
          </>
        }
        testId="loyalty-dash-opinion"
      >
        <div className="grid grid-cols-1 gap-stack lg:grid-cols-12">
          <OpinionChart className="lg:col-span-8" months={months} onMonth={(month) => onDetail({ kind: "opinionMonth", month })} />
          <NpsDonut className="lg:col-span-4" summary={wide} onGroup={(view) => toSatisfaction({ [SATISFACTION_PARAM.view]: view })} />
          <div className="min-w-0 lg:col-span-7">
            <SatisfactionThemes {...topThemes(shown, 5)} active={null} onPick={(theme) => theme && toSatisfaction({ [SATISFACTION_PARAM.theme]: theme })} />
          </div>
          <StarsList className="lg:col-span-5" summary={wide} lowRating={lowRating} onSee={() => onDetail({ kind: "stars" })} />
        </div>
      </DashboardSection>
      <DashboardSection title={t("loyalty.dash.brought")} hint={ranged ? t("loyalty.dash.broughtHintRange") : t("loyalty.all.hint")} testId="loyalty-dash-brought">
        <div className="grid grid-cols-1 gap-stack lg:grid-cols-12">
          <BroughtChart className="lg:col-span-8" touches={touches} ranged={ranged} onMonth={(month) => onDetail({ kind: "brought", month })} onSee={() => onDetail({ kind: "brought", month: null })} />
          <KindDonut className="lg:col-span-4" touches={touches} onKind={(kind) => navigate(KIND_PATH[kind])} />
          <StagesList className="lg:col-span-4" touches={touches} />
          <RecoveryCard className="lg:col-span-4" report={report} onAttention={toAttention} />
          <PromoCards className="lg:col-span-4" touches={touches} onList={(value) => navigate(`/clientes?${PARAM.promo}=${value}`)} />
        </div>
      </DashboardSection>
    </>
  );
}

/** Un bloque del tablero: el título liviano de Métricas de la ficha, con lo suyo a la derecha, y su mosaico debajo. */
function DashboardSection({ title, hint, actions, testId, children }: { title: string; hint: string; actions?: React.ReactNode; testId: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-stack" aria-label={title} data-testid={testId}>
      <SectionHeader title={title} description={hint} actions={actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : undefined} className="flex-col items-start gap-2 border-0 pb-0 sm:flex-row sm:items-end" />
      {children}
    </section>
  );
}

/** El pulso: las cuatro cifras que leen el módulo sin hacer scroll, cada una con su curva y su comparación. */
function Pulse({ current, previous, months, touches, onDetail, onAttention }: { current: ReturnType<typeof summaryOf>; previous: ReturnType<typeof summaryOf>; months: readonly OpinionMonth[]; touches: TouchSummary; onDetail: (detail: LoyaltyDetail) => void; onAttention: () => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const formatMoney = useMoney();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signed = (value: number) => `${value > 0 ? "+" : ""}${formatNumber(value)}`;
  const label = (key: string) => formatDate(monthDate(key), MONTH).replace(".", "");
  const averageDelta = deltaOf(current.average, previous.average);
  const npsDelta = deltaOf(current.nps, previous.nps);
  const totals = broughtTotalsOf(touches);
  const see = t("book.act.seeDetail");
  // La curva solo con los meses que tienen respuestas: un mes vacío no es un cero.
  const ratingTrend = months.filter((row) => row.summary.average !== null).map((row) => ({ label: label(row.month), value: row.summary.average as number }));
  const npsTrend = months.filter((row) => row.summary.nps !== null).map((row) => ({ label: label(row.month), value: row.summary.nps as number }));
  const broughtTrend = touches.monthly.map((row) => ({ label: label(row.month), value: broughtIn(row) }));
  return (
    <section aria-label={t("loyalty.dash.pulse")} className="grid grid-cols-1 gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="loyalty-pulse">
      <OpenTile label={`${see}: ${t("book.sat.card.average")}`} onOpen={() => onDetail({ kind: "stars" })} testId="loyalty-pulse-rating">
        <MetricCard
          label={t("book.sat.card.average")}
          value={current.average === null ? "—" : `${one(current.average)} ★`}
          caption={current.csat === null ? t("book.sat.card.noAnswers") : t("book.sat.card.averageCaption", { csat: formatNumber(current.csat) })}
          hint={t("book.sat.card.averageHint")}
          icon="star"
          {...(averageDelta !== null ? { delta: averageDelta, deltaLabel: `${averageDelta > 0 ? "+" : ""}${one(averageDelta)}` } : {})}
          chart={ratingTrend.length > 1 ? <SparklineChart data={ratingTrend} height={44} ariaLabel={t("loyalty.dash.ratingTrend")} /> : undefined}
          chartPlacement="bottom"
        />
      </OpenTile>
      <OpenTile label={`${see}: ${t("book.sat.card.nps")}`} onOpen={() => onDetail({ kind: "nps" })} testId="loyalty-pulse-nps">
        <MetricCard
          label={t("book.sat.card.nps")}
          value={current.nps === null ? "—" : signed(current.nps)}
          caption={current.npsCount === 0 ? t("book.sat.card.noAnswers") : t("book.sat.card.npsCaption", { promoters: formatNumber(current.promoters), passives: formatNumber(current.passives), detractors: formatNumber(current.detractors) })}
          hint={t("book.sat.card.npsHint")}
          icon="thumbsUp"
          tone={current.nps !== null && current.nps < 0 ? "negative" : "brand"}
          {...(npsDelta !== null ? { delta: npsDelta, deltaLabel: signed(npsDelta) } : {})}
          chart={npsTrend.length > 1 ? <SparklineChart data={npsTrend} height={44} ariaLabel={t("loyalty.dash.npsTrend")} /> : undefined}
          chartPlacement="bottom"
        />
      </OpenTile>
      <OpenTile label={`${see}: ${t("loyalty.dash.broughtCard")}`} onOpen={() => onDetail({ kind: "brought", month: null })} testId="loyalty-pulse-brought">
        <MetricCard
          label={t("loyalty.dash.broughtCard")}
          value={formatNumber(totals.brought)}
          caption={t("loyalty.dash.broughtCaption", { revenue: formatMoney(totals.revenue), pct: pct(totals.brought, totals.touches) })}
          hint={t("loyalty.dash.broughtHint")}
          icon="refresh"
          tone="brand"
          {...(totals.delta !== null ? { delta: totals.delta, deltaLabel: signed(totals.delta) } : {})}
          chart={broughtTrend.length > 1 ? <SparklineChart data={broughtTrend} height={44} ariaLabel={t("loyalty.dash.broughtTrend")} /> : undefined}
          chartPlacement="bottom"
        />
      </OpenTile>
      <OpenTile label={t("book.sat.card.attention")} onOpen={onAttention} testId="loyalty-pulse-attention">
        <MetricCard
          label={t("book.sat.card.attention")}
          value={formatNumber(current.open)}
          caption={current.open === 0 ? t("book.sat.card.attentionNone") : t("book.sat.card.attentionCaption", { low: formatNumber(current.low) })}
          hint={t("book.sat.card.attentionHint")}
          icon={current.open === 0 ? "success" : "warning"}
          tone={current.open === 0 ? "brand" : "negative"}
        />
      </OpenTile>
    </section>
  );
}

/** Mes a mes: cuántos contestaron (barras) y cómo calificaron (la línea, de 1 a 5). Tocar un mes abre sus respuestas. */
function OpinionChart({ months, onMonth, className }: { months: readonly OpinionMonth[]; onMonth: (month: string) => void; className?: string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const labels = months.map((row) => formatDate(monthDate(row.month), MONTH).replace(".", ""));
  const total = months.reduce((sum, row) => sum + row.summary.count, 0);
  const option: EChartsOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" },
      legend: { bottom: 0, data: [t("loyalty.dash.answers"), t("loyalty.dash.average")] },
      grid: { left: 8, right: 8, top: 16, bottom: 36, containLabel: true },
      xAxis: { type: "category", data: labels },
      yAxis: [
        { type: "value", minInterval: 1 },
        { type: "value", min: 1, max: 5, interval: 1, splitLine: { show: false } },
      ],
      series: [
        { name: t("loyalty.dash.answers"), type: "bar", data: months.map((row) => row.summary.count), barMaxWidth: 28, itemStyle: { color: palette.gold[palette.gold.length - 1] ?? palette.neutral, borderRadius: [6, 6, 0, 0] } },
        { name: t("loyalty.dash.average"), type: "line", yAxisIndex: 1, smooth: true, symbolSize: 8, connectNulls: true, data: months.map((row) => row.summary.average), itemStyle: { color: palette.brand }, lineStyle: { width: 3, color: palette.brand } },
      ],
    }),
    [labels, months, palette, t]
  );
  const onReady = useChartClick((click) => {
    const row = months[click.dataIndex];
    if (row && row.summary.count > 0) onMonth(row.month);
  });
  return (
    <ChartCard
      className={className}
      title={t("loyalty.dash.opinionChart")}
      description={t("loyalty.dash.opinionChartHint", { count: formatNumber(total) })}
      option={option}
      height={MAIN_CHART_HEIGHT}
      empty={total === 0}
      onChartReady={onReady}
    />
  );
}

/** Promotores, neutrales y detractores de todo lo guardado; tocar una parte abre esas respuestas en Satisfacción. */
function NpsDonut({ summary, onGroup, className }: { summary: ReturnType<typeof summaryOf>; onGroup: (view: "promoters" | "passives" | "detractors") => void; className?: string }) {
  const t = useAppT();
  const signed = (value: number) => `${value > 0 ? "+" : ""}${value}`;
  return (
    <CompositionDonut
      className={className}
      title={t("loyalty.dash.npsSplit")}
      description={t("loyalty.dash.npsSplitHint", { count: summary.npsCount })}
      slices={[
        // Dorado para quien recomienda o duda; el rojo solo para quien no nos recomendaría.
        { id: "promoters", label: t("loyalty.dash.promoters"), value: summary.promoters },
        { id: "passives", label: t("loyalty.dash.passives"), value: summary.passives },
        { id: "detractors", label: t("loyalty.dash.detractors"), value: summary.detractors, tone: "negative" as const },
      ].filter((slice) => slice.value > 0)}
      center={{ value: summary.nps === null ? "—" : signed(summary.nps), label: "NPS" }}
      showShare
      // Arriba el anillo y debajo cada grupo: la tarjeta es tan alta como la gráfica de al lado y así no queda vacía.
      layout="stacked"
      size={176}
      emptyLabel={t("book.sat.card.noAnswers")}
      onSliceClick={(id) => onGroup(id as "promoters" | "passives" | "detractors")}
    />
  );
}

/** Cuántas de cada estrella: el reparto que el promedio esconde. */
function StarsList({ summary, lowRating, onSee, className }: { summary: ReturnType<typeof summaryOf>; lowRating: number; onSee: () => void; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  // Dorado y, en rojo, las que cuentan como malas según la encuesta.
  const toneOf = (stars: number) => (stars <= lowRating ? ("negative" as const) : ("brand" as const));
  return (
    <BarList
      className={className}
      title={t("loyalty.dash.stars")}
      description={t("loyalty.dash.starsHint")}
      count={formatNumber(summary.count)}
      items={starsOf(summary).map((row) => ({ id: String(row.stars), label: "★".repeat(row.stars), value: row.count, tone: toneOf(row.stars), meta: summary.count === 0 ? undefined : `${pct(row.count, summary.count)}%` }))}
      sorted={false}
      formatValue={formatNumber}
      emptyLabel={t("book.sat.card.noAnswers")}
      actions={summary.count > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-stars-detail" /> : undefined}
    />
  );
}

/** Mes a mes, cuántas visitas trajo cada cosa (apiladas). Tocar un mes abre su reparto. */
function BroughtChart({ touches, ranged, onMonth, onSee, className }: { touches: TouchSummary; ranged: boolean; onMonth: (month: string) => void; onSee: () => void; className?: string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const total = touches.monthly.reduce((sum, row) => sum + broughtIn(row), 0);
  const option: EChartsOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      legend: { bottom: 0 },
      grid: { left: 8, right: 8, top: 16, bottom: 36, containLabel: true },
      xAxis: { type: "category", data: touches.monthly.map((row) => formatDate(monthDate(row.month), MONTH).replace(".", "")) },
      yAxis: { type: "value", minInterval: 1 },
      series: TOUCH_KINDS.map((kind, index) => ({
        name: t(KIND_KEYS[kind]),
        type: "bar",
        stack: "brought",
        barMaxWidth: 28,
        data: touches.monthly.map((row) => row[kind]),
        itemStyle: { color: kindColor(palette, index), borderRadius: index === TOUCH_KINDS.length - 1 ? [6, 6, 0, 0] : 0 },
      })),
    }),
    [touches.monthly, palette, formatDate, t]
  );
  const onReady = useChartClick((click) => {
    const row = touches.monthly[click.dataIndex];
    if (row && broughtIn(row) > 0) onMonth(row.month);
  });
  return (
    <ChartCard
      className={className}
      title={t("loyalty.dash.broughtChart")}
      description={t(ranged ? "loyalty.dash.broughtChartHintRange" : "loyalty.dash.broughtChartHint", { count: formatNumber(total) })}
      option={option}
      height={MAIN_CHART_HEIGHT}
      empty={total === 0}
      onChartReady={onReady}
      actions={total > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-brought-detail" /> : undefined}
    />
  );
}

/** De lo que trajimos, qué parte fue de cada cosa; tocar una abre su pestaña. */
function KindDonut({ touches, onKind, className }: { touches: TouchSummary; onKind: (kind: TouchKind) => void; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const totals = broughtTotalsOf(touches);
  return (
    <CompositionDonut
      className={className}
      title={t("loyalty.dash.kindSplit")}
      description={t("loyalty.dash.kindSplitHint")}
      slices={TOUCH_KINDS.map((kind) => touches.kinds.find((row) => row.kind === kind) ?? { kind, brought: 0 }).map((row) => ({ id: row.kind, label: t(KIND_KEYS[row.kind]), value: row.brought }))}
      center={{ value: formatNumber(totals.brought), label: t("loyalty.dash.visits") }}
      showShare
      layout="stacked"
      size={176}
      emptyLabel={t("loyalty.dash.nothingBrought")}
      onSliceClick={(id) => onKind(id as TouchKind)}
    />
  );
}

/** En qué etapa responde más la clientela: de los que recibieron algo, cuántos vinieron por eso. */
function StagesList({ touches, className }: { touches: TouchSummary; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const rows = STAGES.map((stage) => touches.stages.find((row) => row.stage === stage)).filter((row): row is TouchSummary["stages"][number] => row !== undefined && row.touched > 0);
  return (
    <BarList
      className={className}
      title={t("loyalty.all.stagesTitle")}
      description={t("loyalty.all.stagesHint")}
      items={rows.map((row) => ({ id: row.stage, label: t(STAGE_KEYS[row.stage]), value: pct(row.brought, row.touched), meta: t("loyalty.all.stageOf", { brought: formatNumber(row.brought), touched: formatNumber(row.touched) }) }))}
      sorted={false}
      formatValue={(value) => `${value}%`}
      tone="brand"
      emptyLabel={t("loyalty.dash.nothingBrought")}
    />
  );
}

/** Qué pasó con las malas: sin contactar, contactadas y resueltas. */
function RecoveryCard({ report, onAttention, className }: { report: SatisfactionReport; onAttention: () => void; className?: string }) {
  const t = useAppT();
  const split = recoveryOf(report.items);
  return (
    <DistributionBar
      className={className}
      title={t("loyalty.dash.recovery")}
      description={t("loyalty.dash.recoveryHint", { count: split.total })}
      segments={[
        { id: "open", label: t("loyalty.dash.recoveryOpen"), value: split.open, tone: "negative" },
        { id: "contacted", label: t("loyalty.dash.recoveryContacted"), value: split.contacted },
        { id: "resolved", label: t("loyalty.dash.recoveryResolved"), value: split.resolved, tone: "brand" },
      ]}
      emptyLabel={t("loyalty.dash.recoveryNone")}
      actions={split.open > 0 ? <FieldAction label={t("loyalty.dash.toAttention")} onClick={onAttention} testId="loyalty-recovery-attention" /> : undefined}
    />
  );
}

/** Cuántos responden a las promociones y cuántos no, cada uno con su lista ya filtrada en Clientes. */
function PromoCards({ touches, onList, className }: { touches: TouchSummary; onList: (value: "responde" | "ignora") => void; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <div className={`grid min-w-0 gap-stack sm:grid-cols-2 lg:grid-cols-1 ${className ?? ""}`} data-testid="loyalty-promo">
      <OpenTile label={`${t("loyalty.all.seeList")}: ${t("book.promo.responds")}`} onOpen={() => onList("responde")}>
        <MetricCard label={t("book.promo.responds")} value={formatNumber(touches.responds)} caption={t("loyalty.dash.promoCaption")} icon="success" tone="brand" />
      </OpenTile>
      <OpenTile label={`${t("loyalty.all.seeList")}: ${t("book.promo.ignores")}`} onOpen={() => onList("ignora")}>
        <MetricCard label={t("book.promo.ignores")} value={formatNumber(touches.ignores)} caption={t("loyalty.dash.ignoreCaption")} icon="clock" tone="brand" />
      </OpenTile>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="flex flex-col gap-section" data-testid="loyalty-summary-loading">
      <div className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-36 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-stack lg:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl lg:col-span-8" />
        <Skeleton className="h-80 rounded-2xl lg:col-span-4" />
      </div>
    </div>
  );
}
