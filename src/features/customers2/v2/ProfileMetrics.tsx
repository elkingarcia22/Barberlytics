import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { CompositionDonut, HeatmapChart, useChartClick } from "@/components/charts";
import { SectionHeader } from "@/components/utility";
import type { JourneyEvent, VisitGap } from "../journey";
import { useShopEscalation } from "../queries";
import { historyOf } from "../historyModel";
import { gapsOf } from "../journey";
import { profileStatsOf } from "../profileStats";
import { DateRangePicker } from "@/components/date";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { isScoped, scopeDetail, useVisitBranches } from "./metricsScope";
import { VisitDrawer } from "./JourneyHistory";
import { JourneyVisitDetail } from "./JourneyVisitDetail";
import { FilterBar } from "@/components/filters";
import type { DetailSubpage } from "@/components/blocks";
import type { ProfileStats } from "../profileStats";
import { PAID_MEANS, PAID_MEANS_KEYS, SOURCE_KEYS, paidMeansOf } from "../visitKeys";
import { ALL_TIME, DAY_SLOTS, countBy, monthlyOf, scopeVisits, weekGridOf, type VisitFilters } from "../visitStats";
import { GapChart } from "./JourneyGapChart";
import { NumbersMosaic } from "./NumbersMosaic";
import { PromoAnswerBadge, ProfileTouches } from "./ProfileTouches";
import { ProfileSatisfaction } from "./ProfileSatisfaction";
import { ProfileKpiStrip } from "./ProfileKpiStrip";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { PROFILE_SECTIONS } from "./profileActionsModel";
import { FieldAction } from "./profileActions";
import { inSlotOf } from "./metricsLists";
import { VisitListDrawer, type VisitList } from "./VisitListDrawer";
import { MetricsDetailDrawer, type MetricsDetail } from "./MetricsDetailDrawer";

const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
const VISIT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;
/** «Todos» en los selectores de barbero y sede. */
const ALL = "__all";

/**
 * La pestaña Métricas: todas las cifras de la ficha, sobre toda su historia o lo que diga el filtro de arriba (periodo,
 * barbero, sede y servicios, los mismos de Visitas): sus números (relación,
 * visitas y fidelidad en un mosaico) y cuándo y cómo viene (ritmo, días y franjas, cómo reserva y paga). Lo que toca
 * hoy y su momento (su ritmo y lo que viene, su etapa, de quién es cliente) viven solo en Resumen. Qué pide y con quién se corta no va aquí: ya son sub-pestañas de «Su historial» en Visitas, con su detalle. Reusa las piezas de Resumen, Visitas y Fidelidad, así que una cifra se lee igual en las tres.
 */
export function ProfileMetrics({ detail: fullDetail, customer, nameOf, showMoney, formatMoney, now, stats: fullStats, gaps: fullGaps, events }: ProfileV2TabProps & { stats: ProfileStats; gaps: readonly VisitGap[]; events: readonly JourneyEvent[] }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  /* El filtro manda sobre toda la pestaña: cada cifra, gráfica y cajón mira solo esas visitas. Abre en toda su historia. */
  const [filters, setFilters] = React.useState<VisitFilters>({ range: ALL_TIME, barberId: null, branchId: null, services: [] });
  const scoped = isScoped(filters);
  const scopedVisits = React.useMemo(() => scopeVisits(fullDetail.visits, filters), [fullDetail.visits, filters]);
  const detail = React.useMemo(() => (scoped ? scopeDetail(fullDetail, scopedVisits, now) : fullDetail), [scoped, fullDetail, scopedVisits, now]);
  const stats = React.useMemo(() => (scoped ? profileStatsOf(scopedVisits) : fullStats), [scoped, scopedVisits, fullStats]);
  const gaps = React.useMemo(() => (scoped ? gapsOf(scopedVisits) : fullGaps), [scoped, scopedVisits, fullGaps]);
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  const months = React.useMemo(() => monthlyOf(completed, filters.range, now), [completed, filters.range, now]);

  const weekdays = Array.from({ length: 7 }, (_, index) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY).replace(".", ""));
  const slotLabels = DAY_SLOTS.map((slot) => t(`book.v2.visits.slot.${slot}`));
  const grid = weekGridOf(completed).map((cell) => ({ x: weekdays[cell.weekday], y: slotLabels[DAY_SLOTS.indexOf(cell.slot)], value: cell.count }));
  const sources = countBy(completed, (visit) => visit.source);
  /* Cómo paga: cada forma con cuántas visitas la usaron (una visita con dos formas cuenta en las dos). */
  const methods = PAID_MEANS.map((means) => ({ id: means, count: completed.filter((visit) => paidMeansOf(visit).includes(means)).length })).filter((row) => row.count > 0);
  const empty = completed.length === 0;
  /* Cada gráfica, y cada parte de ella, abre aquí las visitas que hay detrás. */
  const [list, setList] = React.useState<VisitList | null>(null);
  const [metricsDetail, setMetricsDetail] = React.useState<MetricsDetail | null>(null);
  const reversedSlots = [...DAY_SLOTS].reverse();
  const onCell = useChartClick((click) => {
    const [x, y] = Array.isArray(click.value) ? (click.value as number[]) : [];
    const slot = reversedSlots[y];
    if (x === undefined || !slot) return;
    setList({ title: `${t("book.v2.visits.when")} · ${weekdays[x]} · ${t(`book.v2.visits.slot.${slot}`)}`, visits: inSlotOf(completed, x, slot) });
  });
  const bySource = (id: string) => setList({ title: `${t("book.v2.visits.sourceLabel")} · ${t(SOURCE_KEYS[id as (typeof SOURCES)[number]])}`, visits: completed.filter((visit) => visit.source === id) });
  const byMethod = (id: string) => setList({ title: `${t("book.v2.visits.methodLabel")} · ${t(PAID_MEANS_KEYS[id as keyof typeof PAID_MEANS_KEYS])}`, visits: completed.filter((visit) => paidMeansOf(visit).includes(id as (typeof PAID_MEANS)[number])) });
  /* El detalle de una visita se abre aquí mismo: en su cajón desde una barra de «Cada cuánto vuelve», o como página del
     cajón que ya está abierto (una lista o lo que le mandamos). */
  const escalation = useShopEscalation();
  const entries = React.useMemo(() => historyOf(detail.visits, events, escalation), [detail.visits, events, escalation]);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const openEntry = openId ? (entries.find((entry) => entry.visit.id === openId) ?? null) : null;
  const openGap = (at: string) => {
    const visit = completed.find((item) => item.start === at);
    if (visit) setOpenId(visit.id);
  };
  /* «Ver todas con él» desde el detalle: la lista de sus visitas con ese barbero, también aquí. */
  const withBarber = (barberId: string) => {
    setOpenId(null);
    setList({ title: t("book.act.withBarber", { name: nameOf(barberId) ?? barberId }), visits: completed.filter((visit) => visit.barberId === barberId) });
  };
  const visitPageOf = (visitId: string, onBack: () => void): DetailSubpage | null => {
    const entry = entries.find((item) => item.visit.id === visitId);
    if (!entry) return null;
    return {
      title: `${entry.visit.service} · ${formatDate(new Date(entry.visit.start), VISIT_DATE)}`,
      onBack,
      content: <JourneyVisitDetail entry={entry} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onBarber={withBarber} />,
    };
  };

  return (
    <div className="flex flex-col gap-8" data-testid="profile-v2-metrics">
      <MetricsFilters detail={fullDetail} filters={filters} onChange={setFilters} nameOf={nameOf} shown={scoped ? scopedVisits.filter((visit) => visit.status === "completed").length : null} total={fullDetail.visits.filter((visit) => visit.status === "completed").length} />
      {/* Las 8 cifras que lo leen sin hacer scroll, y debajo el detalle que las explica, sin repetirlas. */}
      <MetricsSection title={t("book.v2.metrics.numbersTitle")}>
        <ProfileKpiStrip detail={detail} stats={stats} completed={completed} showMoney={showMoney} formatMoney={formatMoney} now={now} onOpenList={setList} />
      </MetricsSection>
      <MetricsSection title={t("book.v2.metrics.detailTitle")}>
        <NumbersMosaic detail={detail} customer={customer} stats={stats} completed={completed} months={months} showMoney={showMoney} formatMoney={formatMoney} now={now} onOpenList={setList} onOpenDetail={setMetricsDetail} />
      </MetricsSection>

      {/* Cuándo y cómo viene, en un mosaico: el ritmo manda (más ancho), el mapa de días y franjas lo acompaña, y debajo
          por dónde reserva y con qué paga. */}
      <MetricsSection id={PROFILE_SECTIONS.rhythm} title={t("book.v2.metrics.rhythmTitle")}>
        <div className="grid grid-cols-1 gap-stack lg:grid-cols-6">
          <div className="min-w-0 lg:col-span-4">
            <GapChart gaps={gaps} rhythm={detail.item.state.rhythmDays} onSelect={openGap} />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <HeatmapChart className="h-full" title={t("book.v2.visits.when")} xLabels={weekdays} yLabels={[...slotLabels].reverse()} data={grid} min={0} seriesName={t("book.v2.visits.visitsSeries")} height={200} empty={empty} onChartReady={onCell} actions={empty ? undefined : <FieldAction label={t("book.act.seeDetail")} onClick={() => setList({ title: t("book.v2.visits.when"), visits: completed })} />} />
          </div>
          <CompositionDonut
            className="lg:col-span-3"
            title={t("book.v2.visits.sourceLabel")}
            slices={SOURCES.map((source) => ({ id: source, label: t(SOURCE_KEYS[source]), value: sources.find((row) => row.id === source)?.count ?? 0 })).filter((slice) => slice.value > 0)}
            center={{ value: formatNumber(completed.length), label: t("book.v2.visits.unit") }}
            showShare
            size={120}
            emptyLabel={t("book.v2.visits.none")}
            onSliceClick={bySource}
          />
          <CompositionDonut
            className="lg:col-span-3"
            title={t("book.v2.visits.methodLabel")}
            slices={methods.map((row) => ({ id: row.id, label: t(PAID_MEANS_KEYS[row.id]), value: row.count }))}
            center={{ value: formatNumber(completed.length), label: t("book.v2.visits.unit") }}
            showShare
            size={120}
            emptyLabel={t("book.v2.visits.none")}
            onSliceClick={byMethod}
          />
        </div>
      </MetricsSection>

      {/* Lo que calificó en la encuesta: sobre todo lo que guarda, no sobre el filtro (como lo que le mandamos). */}
      <MetricsSection id={PROFILE_SECTIONS.satisfaction} title={t("book.sat.profile.section")}>
        <ProfileSatisfaction clientId={fullDetail.item.id} />
      </MetricsSection>

      {/* Lo que le mandamos —campañas, momentos, seguimientos— y lo que hizo: sobre toda su historia, no sobre el filtro. */}
      <MetricsSection title={t("book.touches.section")} actions={<PromoAnswerBadge promo={fullDetail.item.promo} />}>
        <ProfileTouches clientId={fullDetail.item.id} visits={fullDetail.visits} now={now} visitPageOf={visitPageOf} />
      </MetricsSection>

      <MetricsDetailDrawer detail={metricsDetail} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onOpenList={setList} onClose={() => setMetricsDetail(null)} />
      <VisitListDrawer list={list} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onClose={() => { setList(null); setOpenId(null); }} onOpenVisit={(visit) => setOpenId(visit.id)} visitPage={list && openId ? visitPageOf(openId, () => setOpenId(null)) : null} />
      <VisitDrawer entry={list ? null : openEntry} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onClose={() => setOpenId(null)} onBarber={withBarber} />
    </div>
  );
}

/**
 * El filtro de Métricas, arriba de todo, en su tarjeta: «Filtros» a la izquierda y, a la derecha y sueltos, el periodo,
 * el barbero, la sede (si ha ido a más de una) y los servicios. Con algo puesto, una línea dice de cuántas visitas salen
 * las cifras y deja quitarlo todo.
 */
function MetricsFilters({ detail, filters, onChange, nameOf, shown, total }: { detail: ProfileV2TabProps["detail"]; filters: VisitFilters; onChange: (filters: VisitFilters) => void; nameOf: (id: string | null) => string | null; shown: number | null; total: number }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const update = (patch: Partial<VisitFilters>) => onChange({ ...filters, ...patch });
  // El rango a medio elegir (solo el inicio) vive aparte: las cifras cambian cuando el rango está completo.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const shownRange = draft ?? { from: filters.range.from ?? undefined, to: filters.range.to ?? undefined };
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraft(range);
    setDraft(null);
    update({ range: range?.from ? { from: range.from, to: range.to ?? null } : ALL_TIME });
  };
  const completed = detail.visits.filter((visit) => visit.status === "completed");
  const barberIds = [...new Set(completed.map((visit) => visit.barberId).filter((id): id is string => Boolean(id)))];
  const branches = useVisitBranches(detail.visits);
  const services = [...new Set(completed.map((visit) => visit.service))].sort();
  const clear = () => {
    setDraft(null);
    onChange({ range: ALL_TIME, barberId: null, branchId: null, services: [] });
  };
  return (
    <FilterBar
      title={t("calendar.filters.button")}
      aria-label={t("book.v2.metrics.filtersLabel")}
      data-testid="metrics-filters"
      summary={shown === null ? undefined : <span data-testid="metrics-scoped">{shown === 0 ? t("book.v2.metrics.scopedNone") : t("book.v2.metrics.scoped", { shown: formatNumber(shown), total: formatNumber(total) })}</span>}
      onClearFilters={shown === null ? undefined : clear}
      clearLabel={t("calendar.filters.clear")}
      clearTestId="metrics-filters-clear"
      filters={
        <>
          <DateRangePicker className="w-full sm:w-52" placeholder={t("book.v2.visits.range.all")} value={shownRange} onChange={pickRange} />
          {barberIds.length > 1 && (
            <SingleSelect
              className="h-10 w-full sm:w-52"
              options={[{ value: ALL, label: t("book.v2.explorer.allBarbers") }, ...barberIds.map((id) => ({ value: id, label: nameOf(id) ?? id }))]}
              value={filters.barberId ?? ALL}
              onValueChange={(value) => update({ barberId: value === ALL ? null : value })}
              searchPlaceholder={t("book.v2.explorer.searchBarber")}
              aria-label={t("book.v2.explorer.barber")}
              data-testid="metrics-filter-barber"
            />
          )}
          {branches.length > 1 && (
            <SingleSelect
              className="h-10 w-full sm:w-44"
              options={[{ value: ALL, label: t("book.v2.explorer.allBranches") }, ...branches]}
              value={filters.branchId ?? ALL}
              onValueChange={(value) => update({ branchId: value === ALL ? null : value })}
              aria-label={t("book.v2.explorer.branch")}
              data-testid="metrics-filter-branch"
            />
          )}
          {services.length > 1 && (
            <MultiSelect
              className="min-h-10 w-full py-1.5 sm:w-48"
              ariaLabel={t("book.v2.visits.services")}
              placeholder={t("book.v2.visits.allServices")}
              options={services.map((name) => ({ value: name, label: name }))}
              value={[...filters.services]}
              onValueChange={(next) => update({ services: next })}
              data-testid="metrics-filter-services"
            />
          )}
        </>
      }
    />
  );
}

/** Un bloque de la pestaña: un título liviano (sin línea ni descripción), con una marca opcional a la derecha, y sus piezas pegadas debajo. */
function MetricsSection({ id, title, actions, children }: { id?: string; title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-stack" aria-label={title}>
      <SectionHeader title={title} actions={actions} className="flex-col items-start gap-2 border-0 pb-0 sm:flex-row sm:items-center" />
      {children}
    </section>
  );
}
