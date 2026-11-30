import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { CompositionDonut, HeatmapChart, useChartClick } from "@/components/charts";
import { SectionHeader } from "@/components/utility";
import type { VisitGap } from "../journey";
import type { ProfileStats } from "../profileStats";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { ALL_TIME, DAY_SLOTS, countBy, monthlyOf, weekGridOf } from "../visitStats";
import { GapChart } from "./JourneyGapChart";
import { NumbersMosaic } from "./NumbersMosaic";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";
import { FieldAction } from "./profileActions";
import { inSlotOf } from "./metricsLists";
import { VisitListDrawer, type VisitList } from "./VisitListDrawer";
import { MetricsDetailDrawer, type MetricsDetail } from "./MetricsDetailDrawer";

const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;

/**
 * La pestaña Métricas: todas las cifras de la ficha, sin filtros y sobre toda su historia: sus números (relación,
 * visitas y fidelidad en un mosaico) y cuándo y cómo viene (ritmo, días y franjas, cómo reserva y paga). Lo que toca
 * hoy y su momento (su ritmo y lo que viene, su etapa, de quién es cliente) viven solo en Resumen. Qué pide y con quién se corta no va aquí: ya son sub-pestañas de «Su historial» en Visitas, con su detalle. Reusa las piezas de Resumen, Visitas y Fidelidad, así que una cifra se lee igual en las tres.
 */
export function ProfileMetrics({ detail, customer, nameOf, showMoney, formatMoney, now, stats, gaps }: ProfileV2TabProps & { stats: ProfileStats; gaps: readonly VisitGap[] }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  const months = React.useMemo(() => monthlyOf(completed, ALL_TIME, now), [completed, now]);

  const weekdays = Array.from({ length: 7 }, (_, index) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY).replace(".", ""));
  const slotLabels = DAY_SLOTS.map((slot) => t(`book.v2.visits.slot.${slot}`));
  const grid = weekGridOf(completed).map((cell) => ({ x: weekdays[cell.weekday], y: slotLabels[DAY_SLOTS.indexOf(cell.slot)], value: cell.count }));
  const sources = countBy(completed, (visit) => visit.source);
  const methods = countBy(completed, (visit) => visit.method);
  const empty = completed.length === 0;
  const act = useProfileActions();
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
  const byMethod = (id: string) => setList({ title: `${t("book.v2.visits.methodLabel")} · ${t(METHOD_KEYS[id as keyof typeof METHOD_KEYS])}`, visits: completed.filter((visit) => visit.method === id) });
  /* Una barra de «Cada cuánto vuelve» es una visita: abre su detalle en Visitas. */
  const openGap = (at: string) => {
    const visit = completed.find((item) => item.start === at);
    if (visit) act.openVisits({ openId: visit.id });
  };

  return (
    <div className="flex flex-col gap-8" data-testid="profile-v2-metrics">
      {/* Todas sus cifras en un mosaico: su relación, sus visitas y su fidelidad, cada una con su forma. */}
      <MetricsSection title={t("book.v2.metrics.numbersTitle")}>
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
            slices={methods.map((row) => ({ id: row.id, label: t(METHOD_KEYS[row.id as keyof typeof METHOD_KEYS]), value: row.count }))}
            center={{ value: formatNumber(methods.reduce((sum, row) => sum + row.count, 0)), label: t("book.v2.visits.unit") }}
            showShare
            size={120}
            emptyLabel={t("book.v2.visits.none")}
            onSliceClick={byMethod}
          />
        </div>
      </MetricsSection>

      <MetricsDetailDrawer detail={metricsDetail} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onOpenList={setList} onClose={() => setMetricsDetail(null)} />
      <VisitListDrawer list={list} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onClose={() => setList(null)} />
    </div>
  );
}

/** Un bloque de la pestaña: un título liviano (sin línea ni descripción) y sus piezas pegadas debajo. */
function MetricsSection({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-stack" aria-label={title}>
      <SectionHeader title={title} className="border-0 pb-0" />
      {children}
    </section>
  );
}
