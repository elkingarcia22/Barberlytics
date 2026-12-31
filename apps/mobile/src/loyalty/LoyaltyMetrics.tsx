import * as React from "react";
import { View } from "react-native";

import { breakdownOf, byBarber } from "@/features/customers2/satisfaction/clientSatisfaction";
import { SENTIMENT_KEYS, THEME_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { DEFAULT_PERIOD, deltaOf, SENTIMENTS, sentimentCountsOf, summaryOf, themeCountsOf } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse, SatisfactionTheme } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { MomentGoalId, MomentImpact, TouchSummary } from "@/features/customers2/touches";
import { liftOfMoment, loyaltyMomentsOf, MOMENT_GOAL_KEYS, VERDICT_VARIANT, verdictOf, type MomentVerdict } from "@/features/loyalty/summary/momentsModel";
import { opinionViewOf, type OpinionView } from "@/features/loyalty/summary/opinionView";
import { hasRange, hasSummaryFilters, NO_SUMMARY_FILTERS, touchFiltersOf } from "@/features/loyalty/summary/summaryFilters";
import { broughtByKindOf, broughtTotalsOf, broughtVisitsOf, monthDate, recoveryOf } from "@/features/loyalty/summary/summaryModel";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { pct } from "@/lib/number/percent";
import { useNow } from "~/agenda/useNow";
import { openCampaigns } from "~/campaigns/campaignRoutes";
import { useCampaignAccess } from "~/campaigns/useCampaignAccess";
import { shortDay } from "~/customers/customerText";
import { useMomentsImpact, useRespondHours, useSatisfaction, useTouchSummary } from "~/data/loyalty";
import { t } from "~/i18n";
import { countText, useMetricsFormat } from "~/metrics/useMetricsFormat";
import { LoadFailure } from "~/register/LoadFailure";
import { DashboardSection, MetricRow, useDetailDrawer } from "~/vaho/blocks";
import { AreaChart, BarList, ChartCard, CompositionDonut, DistributionBar } from "~/vaho/charts";
import { Avatar, ProgressRing, StatusBadge, type StatusVocabulary } from "~/vaho/data-display";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { ChipRow } from "~/vaho/primitives";

import { openClientSatisfaction } from "./loyaltyRoutes";
import { MOMENT_NAME, starsText } from "./loyaltyText";
import { useLoyaltyAccess } from "./useLoyaltyAccess";
import { useSettingsAction } from "./useSettingsAction";
import { LoyaltyFilters, NothingFiltered, type LoyaltyFilterState } from "./LoyaltyFilters";

/** Cuántas filas de personas enseña un detalle: el resto se busca en Satisfacción. */
const PEOPLE_SHOWN = 30;
const monthLabel = (month: string) => new Intl.DateTimeFormat(DATE_LOCALE, { month: "short" }).format(monthDate(month)).replace(".", "");

/** Si los clientes quieren volver y qué los trae: la encuesta de los últimos meses y lo que dejó cada mensaje. */
export function LoyaltyMetrics({ tabs, filters, onFilters }: { tabs: React.ReactNode } & LoyaltyFilterState) {
  const { isDemo } = useLoyaltyAccess();
  const settings = useSettingsAction();
  const satisfaction = useSatisfaction();
  const touches = useTouchSummary(touchFiltersOf(filters));
  const moments = useMomentsImpact(touchFiltersOf(filters));
  const failed = [satisfaction, touches].find((query) => query.error && !query.data);
  const refresh = () => void Promise.all([satisfaction.refetch(), touches.refetch(), moments.refetch()]);
  const items = satisfaction.data?.items ?? [];
  const now = useNow();
  const opinion = opinionViewOf(items, filters, now);
  const ranged = hasRange(filters);

  return (
    <ModuleScreen title={t("loyalty.title")} actions={[{ id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: refresh }, ...settings]} control={tabs}>
      <OfflineBanner lastSync={satisfaction.dataUpdatedAt ? new Date(satisfaction.dataUpdatedAt) : undefined} />
      <View className="gap-section" testID="fidelizacion-metricas">
        {isDemo ? null : failed ? (
          <LoadFailure error={failed.error} onRetry={refresh} />
        ) : satisfaction.data && touches.data ? (
          <>
            <ChipRow className="-mx-page">
              <LoyaltyFilters filters={filters} onFilters={onFilters} items={items} resultCount={opinion.shown.length} noun="respuesta" nounPlural="respuestas" />
            </ChipRow>
            <Opinion view={opinion} ranged={ranged} onClear={hasSummaryFilters(filters) && items.length > 0 ? () => onFilters(NO_SUMMARY_FILTERS) : undefined} />
            <Brought touches={touches.data} moments={moments.data?.items ?? []} ranged={ranged} />
          </>
        ) : (
          <>
            <InfoCardSkeleton rows={2} />
            <InfoCardSkeleton rows={5} />
            <InfoCardSkeleton rows={4} />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

/** Filas de quién dijo qué; cada una abre todo lo de ese cliente. */
function ResponseRows({ items }: { items: readonly SatisfactionResponse[] }) {
  return (
    <ListSection>
      {items.slice(0, PEOPLE_SHOWN).map((item) => (
        <NavRow key={item.id} leading={<Avatar name={item.clientName} src={item.avatarUrl} />} title={item.clientName} description={item.comment || t("book.sat.detail.visitValue", { service: item.service, barber: item.barberName })} meta={`${item.rating} ★`} onPress={() => openClientSatisfaction(item.clientId)} />
      ))}
    </ListSection>
  );
}

function Opinion({ view, ranged, onClear }: { view: OpinionView; ranged: boolean; onClear?: () => void }) {
  const respondHours = useRespondHours();
  const { months, current, previous, shown, clients } = view;
  const totals = summaryOf(shown, 0);
  const themes = themeCountsOf(shown);
  const sentiment = sentimentCountsOf(shown);
  const recovery = recoveryOf(shown);
  const averageDelta = deltaOf(current.average, previous.average);
  const npsDelta = deltaOf(current.nps, previous.nps);
  const signed = (value: number, text: string) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${text}`;

  const [theme, setTheme] = React.useState<SatisfactionTheme | null>(null);
  const picked = themes.find(({ id }) => id === theme);
  const mentions = shown.filter((item) => item.themes.some(({ id }) => id === theme));
  const themeTab = (tone: "good" | "bad") => mentions.filter((item) => item.themes.some((entry) => entry.id === theme && entry.tone === tone));
  const openTheme = useDetailDrawer({
    title: theme ? t(THEME_KEYS[theme]) : t("book.sat.themes.title"),
    hero: picked && { eyebrow: t("loyalty.detail.heroMentions", { count: picked.good + picked.bad }), value: t("loyalty.detail.heroLiked", { pct: pct(picked.good, picked.good + picked.bad) }) },
    tabs: [
      { id: "bad", label: t("loyalty.themes.bad"), count: themeTab("bad").length, body: <ResponseRows items={themeTab("bad")} /> },
      { id: "good", label: t("loyalty.themes.good"), count: themeTab("good").length, body: <ResponseRows items={themeTab("good")} /> },
    ],
  });
  const openRating = useDetailDrawer({
    title: t("book.sat.card.average"),
    description: ranged ? t("loyalty.dash.opinionHintRange") : t("loyalty.dash.opinionHint", { months: months.length }),
    hero: { eyebrow: t("loyalty.dash.average"), value: totals.average === null ? "Sin datos" : `${starsText(totals.average)} ★`, lead: `${countText(totals.count)} ${totals.count === 1 ? "respuesta" : "respuestas"}` },
    chart: <BarList title={t("loyalty.dash.stars")} sorted={false} items={[5, 4, 3, 2, 1].map((stars) => ({ id: String(stars), label: `${stars} ★`, value: totals.stars[stars - 1] ?? 0 }))} unit="respuestas" />,
    children: <BarList title={t("book.sat.client.byBarber")} items={breakdownOf(shown, byBarber).map((row) => ({ id: row.id, label: row.label, value: row.average, meta: `${countText(row.count)} ${row.count === 1 ? "respuesta" : "respuestas"}` }))} formatValue={starsText} />,
  });

  if (shown.length === 0 && onClear) return <NothingFiltered onClear={onClear} />;
  if (shown.length === 0) return <EmptyState icon="star" title={t("book.sat.empty.title")} description={t("book.sat.empty.hint")} />;
  const open = clients.reduce((sum, row) => sum + row.open, 0);
  return (
    <DashboardSection title={t("loyalty.dash.opinion")} description={ranged ? "La encuesta en el periodo elegido. Las cifras se comparan con el periodo anterior, igual de largo." : `La encuesta después de cada visita. Las cifras comparan los últimos ${DEFAULT_PERIOD} días con los ${DEFAULT_PERIOD} anteriores.`}>
      <MetricRow
        label={t("loyalty.dash.pulse")}
        items={[
          {
            label: t("book.sat.card.average"),
            value: current.average === null ? null : `${starsText(current.average)} ★`,
            delta: averageDelta ?? undefined,
            deltaLabel: averageDelta === null ? undefined : signed(averageDelta, starsText(Math.abs(averageDelta))),
            caption: current.csat === null ? t("book.sat.card.noAnswers") : t("book.sat.card.averageCaption", { csat: current.csat }),
            chart: current.csat === null ? undefined : <ProgressRing value={current.csat} size="lg" label={t("book.sat.card.csatAria", { csat: current.csat })} />,
            onOpen: openRating,
          },
          { label: "NPS", value: current.nps, delta: npsDelta ?? undefined, deltaLabel: npsDelta === null ? undefined : signed(npsDelta, countText(Math.abs(npsDelta))), hint: t("book.sat.card.npsHint") },
          { label: t("book.sat.card.attention"), value: countText(open), caption: open === 0 ? t("book.sat.card.attentionNone") : `Contéstalas antes de ${respondHours} horas`, tone: open > 0 ? "warning" : "positive", hint: t("book.sat.card.attentionHint") },
        ]}
      />
      <AreaChart title={t("loyalty.dash.ratingTrend")} seriesName={t("loyalty.dash.average")} data={months.map(({ month, summary }) => ({ label: monthLabel(month), value: summary.average }))} formatValue={starsText} />
      <CompositionDonut
        title={t("loyalty.dash.npsSplit")}
        description={t("loyalty.dash.npsSplitHint", { count: totals.npsCount })}
        center={totals.nps === null ? undefined : { value: countText(totals.nps), label: "NPS" }}
        slices={[
          { id: "promoters", label: t("loyalty.dash.promoters"), value: totals.promoters, tone: "positive" },
          { id: "passives", label: t("loyalty.dash.passives"), value: totals.passives, tone: "neutral" },
          { id: "detractors", label: t("loyalty.dash.detractors"), value: totals.detractors, tone: "negative" },
        ]}
        showShare
        emptyLabel={t("book.sat.card.noAnswers")}
      />
      <BarList
        title={t("book.sat.themes.title")}
        description="Toca un tema para leer lo que dijeron."
        items={themes.map((row) => ({ id: row.id, label: t(THEME_KEYS[row.id]), value: row.good + row.bad, tone: row.bad > row.good ? "negative" : "brand", meta: `${countText(row.bad)} en contra` }))}
        unit="menciones"
        onItemPress={(id) => {
          setTheme(id as SatisfactionTheme);
          openTheme();
        }}
        emptyLabel={t("book.sat.themes.none")}
      />
      <DistributionBar
        title={t("loyalty.health.sentimentTitle")}
        description={t("loyalty.health.sentimentHint", { count: sentiment.total, answers: shown.length })}
        segments={SENTIMENTS.map((id) => ({ id, label: t(SENTIMENT_KEYS[id]), value: sentiment[id], tone: ({ positive: "positive", mixed: "warning", negative: "negative" } as const)[id] }))}
        emptyLabel={t("loyalty.health.noComments")}
      />
      <DistributionBar
        title={t("loyalty.dash.recovery")}
        description={t("loyalty.dash.recoveryHint", { count: recovery.total })}
        segments={[
          { id: "resolved", label: t("loyalty.dash.recoveryResolved"), value: recovery.resolved, tone: "positive" },
          { id: "contacted", label: t("loyalty.dash.recoveryContacted"), value: recovery.contacted, tone: "neutral" },
          { id: "open", label: t("loyalty.dash.recoveryOpen"), value: recovery.open, tone: "negative" },
        ]}
        emptyLabel={t("loyalty.dash.recoveryNone")}
      />
    </DashboardSection>
  );
}

const VERDICT_VOCABULARY = (verdict: MomentVerdict, label: string): StatusVocabulary<"verdict"> => ({ verdict: { variant: VERDICT_VARIANT[verdict] === "warning" ? "caution" : VERDICT_VARIANT[verdict] === "outline" ? "neutral" : (VERDICT_VARIANT[verdict] as "info" | "positive" | "negative"), label } });

function Brought({ touches, moments, ranged }: { touches: TouchSummary; moments: readonly MomentImpact[]; ranged: boolean }) {
  const { money, moneyRound } = useMetricsFormat();
  const totals = broughtTotalsOf(touches);
  const visits = broughtVisitsOf(touches, null);
  const openVisits = useDetailDrawer({
    title: t("loyalty.dash.broughtCard"),
    description: ranged ? t("loyalty.dash.broughtHintRange") : t("loyalty.dash.broughtHint"),
    hero: { eyebrow: ranged ? "En el periodo" : "En el último año", value: countText(totals.brought), stats: [{ label: t("loyalty.detail.revenue"), value: moneyRound(totals.revenue) }, { label: "Mensajes enviados", value: countText(totals.touches) }] },
    tabs: broughtByKindOf(touches, null).map(({ kind }) => {
      const rows = visits.filter((visit) => visit.kind === kind);
      return {
        id: kind,
        label: kind === "moment" ? t("loyalty.tab.moments") : "Campañas",
        count: rows.length,
        body: (
          <ListSection>
            {rows.slice(0, PEOPLE_SHOWN).map((visit) => (
              <ListItem key={`${visit.clientId}-${visit.id}`} leading={<Avatar name={visit.name} src={visit.avatarUrl} />} title={visit.name} description={[shortDay(visit.start), visit.campaignName].filter(Boolean).join(" · ")} meta={money(visit.total)} />
            ))}
          </ListSection>
        ),
      };
    }),
    empty: t("loyalty.dash.nothingBrought"),
  });

  const list = loyaltyMomentsOf(moments).filter((item) => item.sent > 0);
  const [reason, setReason] = React.useState<MomentGoalId | null>(null);
  const picked = list.find((item) => item.reason === reason);
  const openMoment = useDetailDrawer({
    title: picked ? t(MOMENT_NAME[picked.reason]) : t("loyalty.dash.moments"),
    description: picked && t(MOMENT_GOAL_KEYS[picked.reason], { days: picked.days }),
    hero: picked && {
      eyebrow: t("loyalty.detail.momentSent", { count: picked.sent }),
      value: verdictText(picked),
      stats: [
        ...(picked.revenue === null ? [] : [{ label: t("loyalty.detail.revenue"), value: moneyRound(picked.revenue) }]),
        ...(picked.measuring > 0 ? [{ label: "Aún en plazo", value: countText(picked.measuring) }] : []),
      ],
    },
    chart: picked && (
      <BarList
        title="Cuántos cumplieron la meta"
        sorted={false}
        formatValue={(value) => `${value} %`}
        items={[
          { id: "with", label: t("loyalty.moments.withMessage"), value: pct(picked.met, picked.measured), meta: `${countText(picked.met)} de ${countText(picked.measured)}` },
          ...(picked.heldOutMeasured > 0 ? [{ id: "without", label: t("loyalty.moments.withoutMessage"), value: pct(picked.heldOutMet, picked.heldOutMeasured), tone: "neutral" as const, meta: `${countText(picked.heldOutMet)} de ${countText(picked.heldOutMeasured)}` }] : []),
        ]}
      />
    ),
  });

  const campaigns = useCampaignAccess();
  const responds = touches.responds + touches.ignores;
  return (
    <DashboardSection title={t("loyalty.dash.brought")} description={ranged ? "Visitas reservadas en los 14 días siguientes a un mensaje, en el periodo elegido." : "Visitas reservadas en los 14 días siguientes a un mensaje, en el último año."}>
      <ChartCard
        title={t("loyalty.dash.broughtCard")}
        description={t("loyalty.dash.broughtCaption", { revenue: moneyRound(totals.revenue), pct: pct(totals.brought, totals.touches) })}
        onOpen={openVisits}
        empty={totals.brought === 0}
        emptyLabel={t("loyalty.dash.nothingBrought")}
        spec={{
          categories: touches.monthly.map(({ month }) => monthLabel(month)),
          stacked: true,
          series: [
            { id: "moment", label: t("loyalty.tab.moments"), kind: "bar", values: touches.monthly.map((row) => row.moment), tone: "brand" },
            { id: "campaign", label: "Campañas", kind: "bar", values: touches.monthly.map((row) => row.campaign), tone: "neutral" },
          ],
          summary: `${countText(totals.brought)} ${totals.brought === 1 ? "visita" : "visitas"} ${ranged ? "en el periodo" : "en el último año"}`,
        }}
      />
      {campaigns.forbidden ? null : (
        <ListSection>
          <NavRow title={t("campaigns.title")} description="Mensajes de WhatsApp y lo que dejaron" onPress={openCampaigns} />
        </ListSection>
      )}
      {list.length > 0 ? (
        <ListSection title={t("loyalty.dash.moments")} footer="Compara a quienes recibieron el mensaje con unos pocos apartados, sin él.">
          {list.map((item) => {
            const verdict = verdictOf(item);
            return (
              <NavRow
                key={item.reason}
                title={t(MOMENT_NAME[item.reason])}
                description={`${countText(item.sent)} ${item.sent === 1 ? "enviado" : "enviados"}`}
                badge={<StatusBadge status="verdict" vocabulary={VERDICT_VOCABULARY(verdict, verdictText(item))} />}
                onPress={() => {
                  setReason(item.reason);
                  openMoment();
                }}
              />
            );
          })}
        </ListSection>
      ) : null}
      <BarList
        title={t("loyalty.all.stagesTitle")}
        description="De cada etapa, qué parte vino por un mensaje."
        items={touches.stages.filter(({ touched }) => touched > 0).map((row) => ({ id: row.stage, label: t(STAGE_KEYS[row.stage]), value: pct(row.brought, row.touched), meta: t("loyalty.all.stageOf", { brought: row.brought, touched: row.touched }) }))}
        formatValue={(value) => `${value} %`}
        emptyLabel={t("loyalty.dash.nothingBrought")}
      />
      {responds > 0 ? (
        <DistributionBar
          title={t("loyalty.all.promoTitle")}
          description={t("loyalty.all.promoHint")}
          segments={[
            { id: "responds", label: t("book.promo.responds"), value: touches.responds, tone: "brand" },
            { id: "ignores", label: t("book.promo.ignores"), value: touches.ignores, tone: "neutral" },
          ]}
        />
      ) : null}
    </DashboardSection>
  );
}

const verdictText = (item: MomentImpact): string => t(`loyalty.verdict.${verdictOf(item)}`, { points: liftOfMoment(item) ?? 0 });
