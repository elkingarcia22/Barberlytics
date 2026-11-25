import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ChartCard, CompositionDonut, HeatmapChart, MetricCard, MetricRing, SparklineChart, useChartPalette, type EChartsOption } from "@/components/charts";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SegmentedControl } from "@/components/selection";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { BookVisitsTimeline } from "../BookVisitsTimeline";
import type { BookDetail } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { DAY_SLOTS, DEFAULT_VISIT_FILTERS, VISIT_RANGES, countBy, favoriteSlotOf, filterVisits, monthlyOf, serviceStatsOf, totalsOf, weekGridOf, type VisitFilters, type VisitRange } from "../visitStats";
import { VisitServices } from "./VisitServices";

/**
 * «Visitas»: lo que dicen sus visitas cobradas en conjunto, con filtros que mandan sobre todo lo de abajo —periodo,
 * barbero y servicios—. Arriba cuatro cifras con su gráfica; luego cuánto deja cada mes (barras y línea), cuándo viene
 * (mapa de día y franja), qué pide (con buscador y el detalle de cada servicio desplegado en su sitio) y cómo reserva y
 * paga (donas). Las visitas una por una viven en Recorrido; aquí no se repiten.
 */

const ALL = "__all";
const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;

export function ProfileVisits({ detail, customer, nameOf, showMoney, formatMoney, now }: { detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; now: Date }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const [filters, setFilters] = React.useState<VisitFilters>(DEFAULT_VISIT_FILTERS);
  const update = (patch: Partial<VisitFilters>) => setFilters((current) => ({ ...current, ...patch }));

  const allCompleted = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed"), [detail.visits]);
  const visits = React.useMemo(() => filterVisits(detail.visits, filters, now), [detail.visits, filters, now]);
  const months = React.useMemo(() => monthlyOf(visits, filters.range, now), [visits, filters.range, now]);
  const totals = totalsOf(visits, months.length);
  const services = React.useMemo(() => serviceStatsOf(visits), [visits]);
  const favorite = favoriteSlotOf(visits);
  const weekday = (index: number) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY).replace(".", "");

  const barberIds = [...new Set(allCompleted.map((visit) => visit.barberId).filter((id): id is string => Boolean(id)))];
  const serviceNames = [...new Set(allCompleted.map((visit) => visit.service))].sort();
  const activeFilters: ActiveFilter[] = [
    ...(filters.barberId ? [{ id: "barber", label: t("book.v2.explorer.barber"), value: nameOf(filters.barberId) ?? "—", onRemove: () => update({ barberId: null }) }] : []),
    ...filters.services.map((service) => ({ id: `service-${service}`, label: t("book.v2.visits.service"), value: service, onRemove: () => update({ services: filters.services.filter((item) => item !== service) }) })),
  ];

  // Barras en píldora con lo que dejó (o las visitas, si no ve dinero); el tooltip dice las dos cosas del mes.
  const monthOption: EChartsOption = React.useMemo(
    () => ({
      grid: { left: 8, right: 8, top: 16, bottom: 4, containLabel: true },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const [point] = params as { dataIndex: number; name: string }[];
          const row = months[point.dataIndex];
          const parts = [t("book.v2.visits.visitsCount", { count: row.visits }), showMoney ? formatMoney(row.total) : null].filter(Boolean);
          return `${point.name}<br/><b>${parts.join(" · ")}</b>`;
        },
      },
      xAxis: { type: "category", data: months.map((row) => formatDate(new Date(`${row.month}-15T12:00:00`), MONTH).replace(".", "")), axisTick: { show: false } },
      yAxis: { type: "value", minInterval: 1, axisLabel: { formatter: (value: number) => (showMoney ? formatMoney(value) : formatNumber(value)) } },
      series: [
        {
          name: showMoney ? t("book.v2.visits.spendSeries") : t("book.v2.visits.visitsSeries"),
          type: "bar",
          barMaxWidth: 12,
          data: months.map((row) => (showMoney ? row.total : row.visits)),
          itemStyle: { color: palette.brand, borderRadius: 999 },
        },
      ],
    }),
    [months, showMoney, formatMoney, formatNumber, palette, t, formatDate]
  );

  const weekdays = Array.from({ length: 7 }, (_, index) => weekday(index));
  const slotLabels = DAY_SLOTS.map((slot) => t(`book.v2.visits.slot.${slot}`));
  const grid = weekGridOf(visits).map((cell) => ({ x: weekdays[cell.weekday], y: slotLabels[DAY_SLOTS.indexOf(cell.slot)], value: cell.count }));
  const sources = countBy(visits, (visit) => visit.source);
  const methods = countBy(visits, (visit) => visit.method);
  const empty = visits.length === 0;

  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-visits">
      <FilterBar
        filters={
          <>
            <SegmentedControl
              size="sm"
              fullWidth
              className="sm:w-auto"
              ariaLabel={t("book.v2.visits.range")}
              value={filters.range}
              onChange={(range) => update({ range: range as VisitRange })}
              options={VISIT_RANGES.map((range) => ({ value: range, label: t(`book.v2.visits.range.${range}`) }))}
            />
            <SingleSelect
              className="w-full sm:w-52"
              options={[{ value: ALL, label: t("book.v2.explorer.allBarbers") }, ...barberIds.map((id) => ({ value: id, label: nameOf(id) ?? id }))]}
              value={filters.barberId ?? ALL}
              onValueChange={(value) => update({ barberId: value === ALL ? null : value })}
              searchPlaceholder={t("book.v2.explorer.searchBarber")}
            />
            <MultiSelect
              className="w-full py-1.5 sm:w-56"
              ariaLabel={t("book.v2.visits.services")}
              placeholder={t("book.v2.visits.allServices")}
              options={serviceNames.map((name) => ({ value: name, label: name }))}
              value={[...filters.services]}
              onValueChange={(next) => update({ services: next })}
              data-testid="visits-filter-services"
            />
          </>
        }
        activeFilters={activeFilters}
        onClearFilters={() => update({ barberId: null, services: [] })}
      />

      {/* Cuatro cifras del periodo, cada una con su gráfica: no repiten las de toda la vida del Resumen. */}
      <section aria-label={t("book.v2.visits.kpis")} className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="visits-kpis">
        <MetricCard
          label={t("book.v2.visits.kpiVisits")}
          value={formatNumber(totals.visits)}
          caption={t("book.v2.visits.kpiVisitsCaption", { count: months.length })}
          icon="calendar"
          chartPlacement="bottom"
          chart={months.length > 1 ? <SparklineChart data={months.map((row) => ({ label: row.month, value: row.visits }))} height={40} ariaLabel={t("book.v2.visits.kpiVisits")} /> : undefined}
        />
        {showMoney ? (
          <MetricCard
            label={t("book.v2.visits.kpiSpend")}
            value={formatMoney(totals.total)}
            caption={t("book.v2.visits.kpiSpendCaption", { amount: formatMoney(totals.perMonth) })}
            icon="analytics"
            chartPlacement="bottom"
            chart={months.length > 1 ? <SparklineChart data={months.map((row) => ({ label: row.month, value: row.total }))} height={40} ariaLabel={t("book.v2.visits.kpiSpend")} /> : undefined}
          />
        ) : (
          <MetricCard label={t("book.v2.visits.kpiServices")} value={formatNumber(services.length)} caption={services[0]?.service ?? "—"} icon="scissors" />
        )}
        {showMoney && (
          <MetricCard
            label={t("customers.overview.avgTicket")}
            value={totals.avgTicket === null ? "—" : formatMoney(totals.avgTicket)}
            caption={totals.minTicket === null || totals.maxTicket === null ? undefined : t("book.v2.visits.kpiTicketRange", { min: formatMoney(totals.minTicket), max: formatMoney(totals.maxTicket) })}
            icon="award"
          />
        )}
        <MetricCard
          label={t("book.v2.visits.kpiFavorite")}
          value={favorite ? <span className="first-letter:uppercase">{weekday(favorite.weekday)}</span> : "—"}
          caption={favorite ? t("book.v2.visits.kpiFavoriteCaption", { slot: slotLabels[DAY_SLOTS.indexOf(favorite.slot)].toLocaleLowerCase(), share: formatNumber(totals.onlineShare) }) : t("book.v2.visits.kpiOnline", { share: formatNumber(totals.onlineShare) })}
          icon="clock"
          chart={<MetricRing value={totals.onlineShare} color={palette.brand} label={`${totals.onlineShare}%`} ariaLabel={t("book.v2.visits.kpiOnline", { share: formatNumber(totals.onlineShare) })} />}
        />
      </section>

      <div className="grid gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ChartCard
          title={showMoney ? t("book.v2.visits.spend") : t("book.v2.visits.perMonth")}
          description={t("book.v2.visits.monthHint")}
          option={monthOption}
          height={260}
          empty={empty}
          ariaLabel={t("book.v2.visits.spend")}
        />
        <HeatmapChart
          title={t("book.v2.visits.when")}
          description={favorite ? t("book.v2.visits.whenHint", { day: weekday(favorite.weekday), slot: slotLabels[DAY_SLOTS.indexOf(favorite.slot)].toLocaleLowerCase() }) : t("book.v2.visits.none")}
          xLabels={weekdays}
          yLabels={[...slotLabels].reverse()}
          data={grid}
          min={0}
          seriesName={t("book.v2.visits.visitsSeries")}
          height={260}
          empty={empty}
        />
      </div>

      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <VisitServices services={services} nameOf={nameOf} barbers={detail.barbers} showMoney={showMoney} formatMoney={formatMoney} onOnly={(service) => update({ services: [service] })} />
        <div className="flex min-w-0 flex-col gap-stack">
          <CompositionDonut
            title={t("book.v2.visits.sourceLabel")}
            slices={SOURCES.map((source) => ({ id: source, label: t(SOURCE_KEYS[source]), value: sources.find((row) => row.id === source)?.count ?? 0 })).filter((slice) => slice.value > 0)}
            center={{ value: formatNumber(totals.visits), label: t("book.v2.visits.unit") }}
            showShare
            size={112}
            emptyLabel={t("book.v2.visits.none")}
          />
          <CompositionDonut
            title={t("book.v2.visits.methodLabel")}
            slices={methods.map((row) => ({ id: row.id, label: t(METHOD_KEYS[row.id as keyof typeof METHOD_KEYS]), value: row.count }))}
            center={{ value: formatNumber(methods.reduce((sum, row) => sum + row.count, 0)), label: t("book.v2.visits.unit") }}
            showShare
            size={112}
            emptyLabel={t("book.v2.visits.none")}
          />
        </div>
      </div>

      <InfoCard title={t("book.v2.visits.products")} description={t("book.v2.visits.productsHint")}>
        <BookVisitsTimeline filterable={false} visits={[]} products={customer?.products ?? []} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />
      </InfoCard>
    </div>
  );
}
