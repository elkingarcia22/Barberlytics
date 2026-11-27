import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { CompositionDonut, HeatmapChart } from "@/components/charts";
import { SectionHeader } from "@/components/utility";
import type { Forecast, VisitGap } from "../journey";
import type { ProfileStats } from "../profileStats";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { ALL_TIME, DAY_SLOTS, countBy, monthlyOf, weekGridOf } from "../visitStats";
import { GapChart } from "./JourneyGapChart";
import { NumbersMosaic } from "./NumbersMosaic";
import { ProfileForecast } from "./ProfileForecast";
import { MomentTiles } from "./ProfileMoment";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";

const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;

/**
 * «Resumen 2»: todas las cifras de la ficha en una sola pestaña, sin filtros y sobre toda su historia: su momento (ritmo,
 * etapa y de quién es cliente, en tarjetas), lo que viene (cuándo se le espera y un año a su ritmo), sus números (relación, visitas y fidelidad en un mosaico) y cuándo y cómo viene (ritmo, días y franjas, cómo reserva
 * y paga). Qué pide y con quién se corta no va aquí: ya son sub-pestañas de «Su historial» en Visitas, con su detalle. Reusa las piezas de Resumen, Visitas y Fidelidad, así que una cifra se lee igual en las tres.
 */
export function ProfileMetrics({ detail, customer, nameOf, showMoney, formatMoney, now, stats, gaps, forecast }: ProfileV2TabProps & { stats: ProfileStats; gaps: readonly VisitGap[]; forecast: Forecast }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  const lastVisit = detail.visits.find((visit) => visit.status === "completed");
  const months = React.useMemo(() => monthlyOf(completed, ALL_TIME, now), [completed, now]);

  const weekdays = Array.from({ length: 7 }, (_, index) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY).replace(".", ""));
  const slotLabels = DAY_SLOTS.map((slot) => t(`book.v2.visits.slot.${slot}`));
  const grid = weekGridOf(completed).map((cell) => ({ x: weekdays[cell.weekday], y: slotLabels[DAY_SLOTS.indexOf(cell.slot)], value: cell.count }));
  const sources = countBy(completed, (visit) => visit.source);
  const methods = countBy(completed, (visit) => visit.method);
  const empty = completed.length === 0;

  return (
    <div className="flex flex-col gap-8" data-testid="profile-v2-metrics">
      {/* Dónde está hoy —su ritmo, su etapa y de quién es cliente—, con la forma de las demás tarjetas. */}
      <MetricsSection title={t("book.v2.moment.title")}>
        <MomentTiles row={detail.item} visits={detail.visits} barbers={detail.barbers} nameOf={nameOf} now={now} lastBarber={lastVisit ? nameOf(lastVisit.barberId) : null} />
      </MetricsSection>

      {/* Lo que viene si sigue su ritmo: cuándo se le espera y lo que daría un año (lo calculan las reglas, no la IA). */}
      <MetricsSection title={t("book.v2.forecast.title")}>
        <ProfileForecast tiled row={detail.item} forecast={forecast} nameOf={nameOf} avgTicket={stats.avgTicket} showMoney={showMoney} formatMoney={formatMoney} now={now} />
      </MetricsSection>

      {/* Todas sus cifras en un mosaico: su relación, sus visitas y su fidelidad, cada una con su forma. */}
      <MetricsSection title={t("book.v2.metrics.numbersTitle")}>
        <NumbersMosaic detail={detail} customer={customer} stats={stats} completed={completed} months={months} showMoney={showMoney} formatMoney={formatMoney} now={now} />
      </MetricsSection>

      {/* Cuándo y cómo viene, en un mosaico: el ritmo manda (más ancho), el mapa de días y franjas lo acompaña, y debajo
          por dónde reserva y con qué paga. */}
      <MetricsSection title={t("book.v2.metrics.rhythmTitle")}>
        <div className="grid grid-cols-1 gap-stack lg:grid-cols-6">
          <div className="min-w-0 lg:col-span-4">
            <GapChart gaps={gaps} rhythm={detail.item.state.rhythmDays} />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <HeatmapChart className="h-full" title={t("book.v2.visits.when")} xLabels={weekdays} yLabels={[...slotLabels].reverse()} data={grid} min={0} seriesName={t("book.v2.visits.visitsSeries")} height={200} empty={empty} />
          </div>
          <CompositionDonut
            className="lg:col-span-3"
            title={t("book.v2.visits.sourceLabel")}
            slices={SOURCES.map((source) => ({ id: source, label: t(SOURCE_KEYS[source]), value: sources.find((row) => row.id === source)?.count ?? 0 })).filter((slice) => slice.value > 0)}
            center={{ value: formatNumber(completed.length), label: t("book.v2.visits.unit") }}
            showShare
            size={120}
            emptyLabel={t("book.v2.visits.none")}
          />
          <CompositionDonut
            className="lg:col-span-3"
            title={t("book.v2.visits.methodLabel")}
            slices={methods.map((row) => ({ id: row.id, label: t(METHOD_KEYS[row.id as keyof typeof METHOD_KEYS]), value: row.count }))}
            center={{ value: formatNumber(methods.reduce((sum, row) => sum + row.count, 0)), label: t("book.v2.visits.unit") }}
            showShare
            size={120}
            emptyLabel={t("book.v2.visits.none")}
          />
        </div>
      </MetricsSection>
    </div>
  );
}

/** Un bloque de la pestaña: un título liviano (sin línea ni descripción) y sus piezas pegadas debajo. */
function MetricsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-stack" aria-label={title}>
      <SectionHeader title={title} className="border-0 pb-0" />
      {children}
    </section>
  );
}
