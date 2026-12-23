import { ratingDropTone } from "@/features/customers2/satisfaction/clientLabels";
import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { useLocale } from "@/i18n";
import { BarList, ChartCard, CompositionDonut, SparklineChart, useChartClick, useChartPalette, type EChartsOption } from "@/components/charts";
import { DashboardGrid, DashboardParts, DashboardSection, MetricRow } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingRegion, SkeletonChart, SkeletonFilterRow } from "@/components/feedback";
import { ErrorState } from "@/lib/query";
import { useMoney } from "@/features/calendar/calendarFormat";
import { STAGES, STAGE_KEYS } from "@/features/customers2/bookModel";
import { useMomentImpactQuery, useTouchSummaryQuery } from "@/features/customers2/queries";
import { useAccess } from "@/features/access";
import { clientRowsOf, type ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { DEFAULT_PERIOD, deltaOf, inPeriod, summaryOf, type SatisfactionSummary } from "@/features/customers2/satisfaction/satisfactionModel";
import { useSatisfactionQuery, useSurveySettingsQuery } from "@/features/customers2/satisfaction/satisfactionQueries";
import { DEFAULT_SURVEY_SETTINGS, type SatisfactionReport, type SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { MomentImpact, PromoAnswer, TouchKind, TouchSummary, TouchedClient } from "@/features/customers2/touches";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { useBranchId } from "@/features/team/teamUtils";
import { useCampaignInsights, useCampaigns, type Campaign, type CampaignInsights } from "@/features/marketing/campaigns";
import { LOYALTY_PATH } from "../loyaltyRoutes";
import { CampaignCompare, CampaignRanking, CampaignStageChart } from "./CampaignsCards";
import { LoyaltyDetailDrawer, type LoyaltyDetail, type NpsView } from "./LoyaltyDetailDrawer";
import { KIND_KEYS, kindColor } from "./summaryKinds";
import { MomentsLift } from "./MomentsLift";
import { OpinionTrendChart } from "./OpinionTrendChart";
import { RecoveryGauge } from "./RecoveryGauge";
import { ClientHealthCard, SentimentCard } from "./SatisfactionHealth";
import { StarsByMonth } from "./StarsByMonth";
import { SummaryFilterBar } from "./SummaryFilterBar";
import { hasRange, inWindow, monthsOfWindow, parseSummaryFilters, previousWindowOf, scopeResponses, touchFiltersOf, windowOf, writeSummaryFilters, type SummaryFilters } from "./summaryFilters";
import { OPINION_MONTHS, TOUCH_KINDS, broughtIn, broughtTotalsOf, monthDate, opinionMonthsIn, opinionMonthsOf, type OpinionMonth } from "./summaryModel";
import { ThemesRadar } from "./ThemesRadar";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
/** Alto de las dos gráficas grandes: lo que mide el anillo que va a su lado. */
const MAIN_CHART_HEIGHT = 260;
/** Lo que guarda la encuesta: un periodo sin inicio empieza ahí. */
const SURVEY_KEPT_DAYS = 180;
const DAY_MS = 86_400_000;

/**
 * Fidelización › Métricas: el tablero de si los clientes quieren volver, con el lenguaje de Métricas y de la ficha.
 * Arriba el pulso (cuatro cifras con su curva); debajo qué opinan (la tendencia mes a mes, el reparto del NPS, la
 * clientela que va a mejor o a peor, cómo suenan los comentarios, lo que mencionan y las estrellas) y qué los trae de vuelta (mes a mes por cada cosa, su reparto, quién responde y qué pasó con las malas).
 * Cada gráfica, y cada parte de ella, abre su detalle en un cajón, nunca otra pantalla; desde el cajón sí se va a donde vive.
 */
export function LoyaltySummary() {
  const [params, setParams] = useSearchParams();
  const filters = React.useMemo(() => parseSummaryFilters(params), [params]);
  const satisfaction = useSatisfactionQuery();
  const touches = useTouchSummaryQuery(touchFiltersOf(filters));
  const moments = useMomentImpactQuery(touchFiltersOf(filters));
  const campaigns = useCampaigns();
  const campaignInsights = useCampaignInsights();
  const settings = useSurveySettingsQuery();
  const branchId = useBranchId();
  const access = useAccess();
  const now = React.useMemo(() => new Date(), []);
  const [detail, setDetail] = React.useState<LoyaltyDetail | null>(null);
  const branchItems = React.useMemo(() => (satisfaction.data?.items ?? []).filter((item) => item.branchId === branchId), [satisfaction.data, branchId]);
  const opinion = React.useMemo(() => opinionViewOf(branchItems, filters, now), [branchItems, filters, now]);
  const barbers = React.useMemo(() => barbersOf(branchItems), [branchItems]);
  const services = React.useMemo(() => [...new Set(branchItems.map((item) => item.service).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [branchItems]);
  // Sin respuestas o sin toques no hay tablero: si alguna falló, se dice y se puede reintentar; si no, se espera.
  const failed = [satisfaction, touches].find((query) => query.isError);
  if (failed) {
    return (
      <ErrorState
        error={failed.error}
        onRetry={() => {
          void satisfaction.refetch();
          void touches.refetch();
        }}
      />
    );
  }
  if (!satisfaction.data || !touches.data) return <SummarySkeleton />;
  // Lo que se ve debajo del pulso, el detalle y la recuperación miran las mismas respuestas: las de los filtros.
  const report: SatisfactionReport = { ...satisfaction.data, items: opinion.shown, sent: [] };
  const survey = settings.data ?? DEFAULT_SURVEY_SETTINGS;
  const linkTo = (extra: Record<string, string> = {}) => satisfactionLink(filters, extra);
  const onFilters = (next: SummaryFilters) => setParams((previous) => writeSummaryFilters(previous, next), { replace: true });
  return (
    <div className="flex flex-col gap-section" data-testid="loyalty-summary">
      <SummaryFilterBar filters={filters} onChange={onFilters} barbers={barbers} services={services} scoped={{ answers: opinion.shown.length, visits: broughtTotalsOf(touches.data).brought }} />
      <Dashboard report={report} opinion={opinion} filters={filters} onFilters={onFilters} linkTo={linkTo} touches={touches.data} moments={moments.data?.items} campaigns={campaigns.data?.items} campaignInsights={campaignInsights.data} lowRating={survey.lowRating} onDetail={setDetail} />
      <LoyaltyDetailDrawer
        detail={detail}
        items={opinion.shown}
        clients={opinion.clients}
        history={branchItems}
        touches={touches.data}
        moments={moments.data?.items ?? []}
        campaigns={campaigns.data?.items ?? []}
        campaignInsights={campaignInsights.data}
        linkTo={linkTo}
        readOnly={access.isBarber || access.previewing === true}
        respondHours={survey.respondHours}
        onClose={() => setDetail(null)}
      />
    </div>
  );
}

/** Satisfacción con los mismos filtros del tablero, para que las cifras de los dos cuadren. */
function satisfactionLink(filters: SummaryFilters, extra: Record<string, string>): string {
  const params = writeSummaryFilters(new URLSearchParams(), filters);
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  return `${LOYALTY_PATH.satisfaction}?${params}`;
}

interface OpinionView {
  months: OpinionMonth[];
  /** El plazo del pulso y el de antes, para su comparación. */
  current: SatisfactionSummary;
  previous: SatisfactionSummary;
  /** Las respuestas de los meses que se ven: lo de debajo del pulso cuadra con la gráfica. */
  shown: SatisfactionResponse[];
  /** Los clientes que calificaron: sin periodo, con todo lo guardado, como en Satisfacción. */
  clients: ClientSatisfaction[];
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
    return { months, current: summaryOf(inPeriod(scoped, DEFAULT_PERIOD, now), 0), previous: summaryOf(inPeriod(scoped, DEFAULT_PERIOD, now, 1), 0), shown: months.flatMap((row) => row.items), clients: clientRowsOf(scoped, now) };
  }
  const shown = inWindow(scoped, window);
  return { months: opinionMonthsIn(shown, monthsOfWindow(window)), current: summaryOf(shown, 0), previous: summaryOf(inWindow(scoped, previousWindowOf(window)), 0), shown, clients: clientRowsOf(shown, now) };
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
  onFilters: (filters: SummaryFilters) => void;
  linkTo: (params?: Record<string, string>) => string;
  touches: TouchSummary;
  /** Lo que dejó cada momento, con los mismos filtros; `undefined` mientras llega. */
  moments: readonly MomentImpact[] | undefined;
  /** Las campañas y lo que dicen juntas; `undefined` mientras llegan. */
  campaigns: readonly Campaign[] | undefined;
  campaignInsights: CampaignInsights | undefined;
  /** Desde cuántas estrellas una respuesta es mala (lo que dice la encuesta). */
  lowRating: number;
  onDetail: (detail: LoyaltyDetail) => void;
}

function Dashboard({ report, opinion, filters, onFilters, linkTo, touches, moments, campaigns, campaignInsights, lowRating, onDetail }: DashboardProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { months, current, previous, shown, clients } = opinion;
  const wide = summaryOf(shown, 0);
  const ranged = hasRange(filters);
  const compact = useCompactViewport();
  // En pantalla chica, un tema a la vez; ir a Satisfacción o a Campañas ya está en las pestañas de arriba.
  return (
    <>
      <Pulse current={current} previous={previous} months={months} touches={touches} onDetail={onDetail} />
      <DashboardParts
        testId="loyalty-parts"
        parts={[
          {
            id: "opinion",
            label: t("loyalty.part.opinion"),
            content: (
              <DashboardSection
                title={t("loyalty.dash.opinion")}
                description={ranged ? t("loyalty.dash.opinionHintRange") : t("loyalty.dash.opinionHint", { months: OPINION_MONTHS })}
                actions={
                  <>
                    {report.sample && <Badge variant="outline">{t("book.sat.sample.title")}</Badge>}
                    {!compact && (
                      <Button variant="outline" size="sm" onClick={() => navigate(linkTo())}>
                        {t("loyalty.summary.toSatisfaction")} <ArrowRight />
                      </Button>
                    )}
                  </>
                }
                testId="loyalty-dash-opinion"
              >
                <DashboardGrid>
                  <OpinionTrendChart className="lg:col-span-8" months={months} onMonth={(month) => onDetail({ kind: "opinionMonth", month })} />
                  <NpsDonut className="lg:col-span-4" summary={wide} onGroup={(tab) => onDetail({ kind: "nps", tab })} />
                  <ClientHealthCard className="lg:col-span-7" rows={clients} onSee={() => onDetail({ kind: "clients" })} onTrend={(tab) => onDetail({ kind: "clients", tab })} onClients={(ids) => onDetail({ kind: "clients", ids })} />
                  <SentimentCard className="lg:col-span-5" items={shown} active={filters.sentiment} onPick={(sentiment) => onFilters({ ...filters, sentiment })} onSee={() => onDetail({ kind: "sentiment" })} />
                  <ThemesRadar className="lg:col-span-7" items={shown} onPick={(theme) => onDetail({ kind: "theme", theme })} />
                  <StarsByMonth className="lg:col-span-5" months={months} lowRating={lowRating} onMonth={(month) => onDetail({ kind: "opinionMonth", month })} onSee={() => onDetail({ kind: "stars" })} />
                </DashboardGrid>
              </DashboardSection>
            ),
          },
          {
            id: "brought",
            label: t("loyalty.part.brought"),
            content: (
              <DashboardSection title={t("loyalty.dash.brought")} description={ranged ? t("loyalty.dash.broughtHintRange") : t("loyalty.all.hint")} testId="loyalty-dash-brought">
                <DashboardGrid>
                  <BroughtChart className="lg:col-span-8" touches={touches} ranged={ranged} onMonth={(month) => onDetail({ kind: "brought", month })} onSee={() => onDetail({ kind: "brought", month: null })} />
                  <KindDonut className="lg:col-span-4" touches={touches} onKind={(tab) => onDetail({ kind: "brought", month: null, tab })} />
                  <MomentsLift className="lg:col-span-7" items={moments} onMoment={(tab) => onDetail({ kind: "moment", tab })} />
                  <RecoveryGauge className="lg:col-span-5" items={report.items} onStatus={(tab) => onDetail({ kind: "recovery", tab })} />
                  <StagesList className="lg:col-span-6" touches={touches} onStage={(tab) => onDetail({ kind: "stages", tab })} />
                  <PromoCards className="lg:col-span-6" touches={touches} onAnswer={(tab) => onDetail({ kind: "promo", tab })} />
                </DashboardGrid>
              </DashboardSection>
            ),
          },
          {
            id: "campaigns",
            label: t("loyalty.part.campaigns"),
            content: (
              <DashboardSection
                title={t("loyalty.dash.campaigns")}
                description={t("loyalty.dash.campaignsHint")}
                actions={compact ? undefined : (
                  <Button variant="outline" size="sm" onClick={() => navigate(LOYALTY_PATH.campaigns)}>
                    {t("loyalty.dash.toCampaigns")} <ArrowRight />
                  </Button>
                )}
                testId="loyalty-dash-campaigns"
              >
                <DashboardGrid>
                  <CampaignRanking className="lg:col-span-7" items={campaigns} onCampaign={(tab) => onDetail({ kind: "campaign", tab })} />
                  <CampaignStageChart className="lg:col-span-5" insights={campaignInsights} onStage={(tab) => onDetail({ kind: "campaignStage", tab })} />
                  <CampaignCompare className="lg:col-span-12" insights={campaignInsights} />
                </DashboardGrid>
              </DashboardSection>
            ),
          },
        ]}
      />
    </>
  );
}

/** El pulso: las cuatro cifras que leen el módulo sin hacer scroll, cada una con su curva y su comparación. */
function Pulse({ current, previous, months, touches, onDetail }: { current: ReturnType<typeof summaryOf>; previous: ReturnType<typeof summaryOf>; months: readonly OpinionMonth[]; touches: TouchSummary; onDetail: (detail: LoyaltyDetail) => void }) {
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
    <MetricRow
      label={t("loyalty.dash.pulse")}
      testId="loyalty-pulse"
      items={[
        {
          label: t("book.sat.card.average"),
          value: current.average === null ? "—" : `${one(current.average)} ★`,
          caption: current.csat === null ? t("book.sat.card.noAnswers") : t("book.sat.card.averageCaption", { csat: formatNumber(current.csat) }),
          hint: t("book.sat.card.averageHint"),
          icon: "star",
          ...(averageDelta !== null ? { delta: averageDelta, deltaLabel: `${averageDelta > 0 ? "+" : ""}${one(averageDelta)}`, deltaTone: ratingDropTone(averageDelta, current.average) } : {}),
          chart: ratingTrend.length > 1 ? <SparklineChart data={ratingTrend} height={44} ariaLabel={t("loyalty.dash.ratingTrend")} /> : undefined,
          chartPlacement: "bottom",
          onOpen: () => onDetail({ kind: "stars" }),
          openLabel: `${see}: ${t("book.sat.card.average")}`,
          "data-testid": "loyalty-pulse-rating",
        },
        {
          label: t("book.sat.card.nps"),
          value: current.nps === null ? "—" : signed(current.nps),
          caption: current.npsCount === 0 ? t("book.sat.card.noAnswers") : t("book.sat.card.npsCaption", { promoters: formatNumber(current.promoters), passives: formatNumber(current.passives), detractors: formatNumber(current.detractors) }),
          hint: t("book.sat.card.npsHint"),
          icon: "thumbsUp",
          tone: current.nps !== null && current.nps < 0 ? "negative" : "brand",
          ...(npsDelta !== null ? { delta: npsDelta, deltaLabel: signed(npsDelta) } : {}),
          chart: npsTrend.length > 1 ? <SparklineChart data={npsTrend} height={44} ariaLabel={t("loyalty.dash.npsTrend")} /> : undefined,
          chartPlacement: "bottom",
          onOpen: () => onDetail({ kind: "nps" }),
          openLabel: `${see}: ${t("book.sat.card.nps")}`,
          "data-testid": "loyalty-pulse-nps",
        },
        {
          label: t("loyalty.dash.broughtCard"),
          value: formatNumber(totals.brought),
          caption: t("loyalty.dash.broughtCaption", { revenue: formatMoney(totals.revenue), pct: pct(totals.brought, totals.touches) }),
          hint: t("loyalty.dash.broughtHint"),
          icon: "refresh",
          tone: "brand",
          ...(totals.delta !== null ? { delta: totals.delta, deltaLabel: signed(totals.delta) } : {}),
          chart: broughtTrend.length > 1 ? <SparklineChart data={broughtTrend} height={44} ariaLabel={t("loyalty.dash.broughtTrend")} /> : undefined,
          chartPlacement: "bottom",
          onOpen: () => onDetail({ kind: "brought", month: null }),
          openLabel: `${see}: ${t("loyalty.dash.broughtCard")}`,
          "data-testid": "loyalty-pulse-brought",
        },
        {
          label: t("book.sat.card.attention"),
          value: formatNumber(current.open),
          caption: current.open === 0 ? t("book.sat.card.attentionNone") : t("book.sat.card.attentionCaption", { low: formatNumber(current.low) }),
          hint: t("book.sat.card.attentionHint"),
          icon: current.open === 0 ? "success" : "warning",
          tone: current.open === 0 ? "brand" : "negative",
          onOpen: () => onDetail({ kind: "recovery" }),
          openLabel: `${see}: ${t("book.sat.card.attention")}`,
          "data-testid": "loyalty-pulse-attention",
        },
      ]}
    />
  );
}

/** Promotores, neutrales y detractores de todo lo guardado; tocar una parte abre esas respuestas. */
function NpsDonut({ summary, onGroup, className }: { summary: ReturnType<typeof summaryOf>; onGroup: (view: NpsView) => void; className?: string }) {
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
      onSliceClick={(id) => onGroup(id as NpsView)}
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

/** De lo que trajimos, qué parte fue de cada cosa; tocar una abre quiénes vinieron por ella. */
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

/** En qué etapa responde más la clientela: de los que recibieron algo, cuántos vinieron por eso. Tocar una abre sus clientes. */
function StagesList({ touches, onStage, className }: { touches: TouchSummary; onStage: (stage: TouchedClient["stage"]) => void; className?: string }) {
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
      onItemClick={(id) => onStage(id as TouchedClient["stage"])}
      formatValue={(value) => `${value}%`}
      tone="brand"
      emptyLabel={t("loyalty.dash.nothingBrought")}
    />
  );
}

/** Cuántos responden a las promociones y cuántos no, cada uno con su detalle. */
function PromoCards({ touches, onAnswer, className }: { touches: TouchSummary; onAnswer: (answer: PromoAnswer) => void; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <MetricRow
      stacked
      label={t("loyalty.dash.promoAria")}
      className={className}
      testId="loyalty-promo"
      items={[
        { label: t("book.promo.responds"), value: formatNumber(touches.responds), caption: t("loyalty.dash.promoCaption"), icon: "success", tone: "brand", onOpen: () => onAnswer("responds"), openLabel: `${t("book.act.seeDetail")}: ${t("book.promo.responds")}`, "data-testid": "loyalty-promo-responds" },
        { label: t("book.promo.ignores"), value: formatNumber(touches.ignores), caption: t("loyalty.dash.ignoreCaption"), icon: "clock", tone: "brand", onOpen: () => onAnswer("ignores"), openLabel: `${t("book.act.seeDetail")}: ${t("book.promo.ignores")}`, "data-testid": "loyalty-promo-ignores" },
      ]}
    />
  );
}

/**
 * El tablero mientras llegan las respuestas y los toques: los filtros, el pulso con el título de cada cifra y las dos
 * secciones con su título; cada gráfica con su forma (línea, dona, barras) en el mismo lugar de la rejilla.
 */
function SummarySkeleton() {
  const t = useAppT();
  return (
    <div className="flex flex-col gap-section" data-testid="loyalty-summary-loading">
      <LoadingRegion>
        <SkeletonFilterRow count={3} />
      </LoadingRegion>
      <MetricRow
        loading
        label={t("loyalty.dash.pulse")}
        items={[
          { label: t("book.sat.card.average"), icon: "star" },
          { label: t("book.sat.card.nps"), icon: "thumbsUp" },
          { label: t("loyalty.dash.broughtCard"), icon: "refresh" },
          { label: t("book.sat.card.attention"), icon: "warning" },
        ]}
      />
      <DashboardSection title={t("loyalty.dash.opinion")} description={t("loyalty.dash.opinionHint", { months: OPINION_MONTHS })} testId="loyalty-dash-opinion-loading">
        <DashboardGrid loading>
          <SkeletonChart className="lg:col-span-8" shape="line" />
          <SkeletonChart className="lg:col-span-4" shape="donut" />
          <SkeletonChart className="lg:col-span-7" />
          <SkeletonChart className="lg:col-span-5" shape="donut" />
        </DashboardGrid>
      </DashboardSection>
      <DashboardSection title={t("loyalty.dash.brought")} description={t("loyalty.all.hint")} testId="loyalty-dash-brought-loading">
        <DashboardGrid loading>
          <SkeletonChart className="lg:col-span-8" />
          <SkeletonChart className="lg:col-span-4" shape="donut" />
        </DashboardGrid>
      </DashboardSection>
      <DashboardSection title={t("loyalty.dash.campaigns")} description={t("loyalty.dash.campaignsHint")} testId="loyalty-dash-campaigns-loading">
        <DashboardGrid loading>
          <SkeletonChart className="lg:col-span-7" />
          <SkeletonChart className="lg:col-span-5" />
        </DashboardGrid>
      </DashboardSection>
    </div>
  );
}
