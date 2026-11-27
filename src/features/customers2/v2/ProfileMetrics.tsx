import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarList, CompositionDonut, HeatmapChart } from "@/components/charts";
import { SectionHeader } from "@/components/utility";
import { barberStatsOf } from "../historyModel";
import type { VisitGap } from "../journey";
import type { ProfileStats } from "../profileStats";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { ALL_TIME, DAY_SLOTS, countBy, monthlyOf, serviceStatsOf, weekGridOf } from "../visitStats";
import { GapChart } from "./JourneyGapChart";
import { ProfileLoyaltyKpis } from "./ProfileLoyalty";
import { ProfileSummaryKpis } from "./ProfileSummaryKpis";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { VisitKpis } from "./VisitKpis";

const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;
/** Cuántas filas enseña cada ranking: más ya es una tabla (y la tabla está en Visitas). */
const RANK_LIMIT = 6;

/**
 * «Resumen 2»: todas las cifras de la ficha en una sola pestaña, sin filtros y sobre toda su historia, en tres bloques:
 * sus números (las tarjetas de relación, visitas y fidelidad), cuándo y cómo viene (ritmo, días y franjas, cómo reserva
 * y paga) y qué pide y con quién. Reusa las piezas de Resumen, Visitas y Fidelidad, así que una cifra se lee igual en las tres.
 */
export function ProfileMetrics({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, stats, gaps }: ProfileV2TabProps & { stats: ProfileStats; gaps: readonly VisitGap[] }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  const months = React.useMemo(() => monthlyOf(completed, ALL_TIME, now), [completed, now]);
  const services = React.useMemo(() => serviceStatsOf(completed), [completed]);
  const barbers = React.useMemo(() => barberStatsOf(detail.visits).filter((row) => row.completed > 0), [detail.visits]);

  const weekdays = Array.from({ length: 7 }, (_, index) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY).replace(".", ""));
  const slotLabels = DAY_SLOTS.map((slot) => t(`book.v2.visits.slot.${slot}`));
  const grid = weekGridOf(completed).map((cell) => ({ x: weekdays[cell.weekday], y: slotLabels[DAY_SLOTS.indexOf(cell.slot)], value: cell.count }));
  const sources = countBy(completed, (visit) => visit.source);
  const methods = countBy(completed, (visit) => visit.method);
  const empty = completed.length === 0;

  return (
    <div className="flex flex-col gap-8" data-testid="profile-v2-metrics">
      {/* Todas las tarjetas de cifras juntas, una fila por tema: su relación, sus visitas y su fidelidad. */}
      <MetricsSection title={t("book.v2.metrics.numbersTitle")}>
        <ProfileSummaryKpis detail={detail} stats={stats} showMoney={showMoney} formatMoney={formatMoney} now={now} />
        <VisitKpis visits={completed} months={months} showMoney={showMoney} formatMoney={formatMoney} withSpend={false} />
        <ProfileLoyaltyKpis detail={detail} customer={customer} nameOf={nameOf} showMoney={showMoney} showContact={showContact} formatMoney={formatMoney} now={now} />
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

      <MetricsSection title={t("book.v2.metrics.whatTitle")}>
        <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-2">
          <BarList
            title={t("book.v2.metrics.services")}
            count={formatNumber(services.length)}
            items={services.map((row) => ({ id: row.service, label: row.service, value: row.count, meta: showMoney ? formatMoney(row.total) : undefined }))}
            limit={RANK_LIMIT}
            emptyLabel={t("book.v2.visits.none")}
          />
          <BarList
            title={t("book.v2.metrics.barbers")}
            count={formatNumber(barbers.length)}
            items={barbers.map((row) => ({ id: row.barberId, label: nameOf(row.barberId) ?? "—", value: row.completed, meta: row.requested > 0 ? t("book.v2.metrics.requested", { count: row.requested }) : undefined }))}
            limit={RANK_LIMIT}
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
