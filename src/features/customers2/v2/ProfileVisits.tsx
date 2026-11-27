import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { CompositionDonut, HeatmapChart, MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { DateRangePicker } from "@/components/date";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { ThemaTabs } from "@/components/navigation";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { HISTORY_PAGE, barberStatsOf, historyOf } from "../historyModel";
import type { JourneyEvent, VisitGap } from "../journey";
import type { BookDetail } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { ALL_TIME, DAY_SLOTS, countBy, defaultVisitFilters, favoriteSlotOf, filterVisits, monthlyOf, scopeVisits, serviceStatsOf, totalsOf, weekGridOf, type VisitFilters } from "../visitStats";
import { JourneyBarbers } from "./JourneyBarbers";
import { GapChart } from "./JourneyGapChart";
import { JourneyHistory } from "./JourneyHistory";
import { VisitProducts } from "./VisitProducts";
import { VisitServices } from "./VisitServices";

/**
 * «Visitas»: el recorrido y las visitas en una sola pestaña. Arriba, los filtros que mandan sobre todo —periodo, barbero
 * y servicios— y cuatro cifras del periodo con su línea (lo de cada mes ya va ahí: no hay otra gráfica de meses). Luego,
 * de lado a lado: su historial (con sus filtros propios: buscar, estado, solo hitos) y, al lado, cada cuánto vuelve y
 * cuándo viene; lo que pide y con quién se corta; cómo reserva, cómo paga y los productos. Todo detalle se despliega en
 * su sitio. Filas de dos o tres paneles para que la pestaña no se vuelva un scroll interminable.
 */

const ALL = "__all";
/** Esperar a que la fila se pinte (y se despliegue) antes de llevarla a la vista. */
/** Las sub-pestañas de «Su historial». */
type HistoryTab = "citas" | "barberos" | "servicios" | "productos";

const SCROLL_DELAY_MS = 150;
const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;

export function ProfileVisits({ detail, customer, nameOf, showMoney, formatMoney, now, events, gaps }: { detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; now: Date; events: readonly JourneyEvent[]; gaps: readonly VisitGap[] }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const [filters, setFilters] = React.useState<VisitFilters>(() => defaultVisitFilters(now));
  const update = (patch: Partial<VisitFilters>) => setFilters((current) => ({ ...current, ...patch }));
  // El rango a medio elegir (solo el inicio) vive aparte: las cifras cambian cuando el rango está completo.
  const [draftRange, setDraftRange] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const shownRange = draftRange ?? { from: filters.range.from ?? undefined, to: filters.range.to ?? (filters.range.from ? now : undefined) };
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraftRange(range);
    setDraftRange(null);
    update({ range: range?.from ? { from: range.from, to: range.to ?? null } : ALL_TIME });
  };

  const [openId, setOpenId] = React.useState<string | null>(null);
  const [shown, setShown] = React.useState(HISTORY_PAGE);
  const historyRef = React.useRef<HTMLDivElement>(null);
  const [subTab, setSubTab] = React.useState<HistoryTab>("citas");
  const scoped = React.useMemo(() => scopeVisits(detail.visits, filters), [detail.visits, filters]);
  const allEntries = React.useMemo(() => historyOf(detail.visits, events), [detail.visits, events]);
  const entries = React.useMemo(() => {
    const ids = new Set(scoped.map((visit) => visit.id));
    return allEntries.filter((entry) => ids.has(entry.visit.id));
  }, [allEntries, scoped]);
  const barberStats = React.useMemo(() => barberStatsOf(scoped), [scoped]);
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

  const scopedGaps = React.useMemo(() => {
    const starts = new Set(visits.map((visit) => visit.start));
    return gaps.filter((gap) => starts.has(gap.at));
  }, [gaps, visits]);

  const scrollTo = (element: () => HTMLElement | null) => window.setTimeout(() => element()?.scrollIntoView({ behavior: "smooth", block: "start" }), SCROLL_DELAY_MS);
  const filterByBarber = (barberId: string | null) => {
    update({ barberId });
    setOpenId(null);
    setSubTab("citas");
    scrollTo(() => historyRef.current);
  };
  // Una barra de «Cada cuánto vuelve» despliega su visita en el historial (y la trae a la vista).
  const openGap = (at: string) => {
    const index = entries.findIndex((entry) => entry.visit.start === at);
    if (index < 0) return;
    if (index >= shown) setShown(index + 1);
    setSubTab("citas");
    setOpenId(entries[index].visit.id);
  };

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
            {/* El periodo es un rango libre: sin final, llega hasta hoy (y se lee así); sin fechas, toda su historia. */}
            <DateRangePicker
              className="w-full sm:w-72"
              placeholder={t("book.v2.visits.range.all")}
              value={shownRange}
              onChange={pickRange}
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

      {/* Dos columnas que se apilan cada una a su ritmo: a la izquierda su historial (citas, barberos, servicios y
          productos en sub-pestañas); a la derecha el ritmo, cuándo viene y cómo reserva y paga (un solo panel). */}
      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          {/* Su historial en una sola tarjeta con sub-pestañas: las citas una a una, con quién se corta, lo que pide y los
              productos que se lleva. Todo con los filtros de arriba. */}
          <div ref={historyRef} className="min-w-0 scroll-mt-24" data-testid="visit-history">
            <InfoCard title={t("book.v2.explorer.historyTitle")}>
              {/* En pantallas angostas la tira se desliza de lado en vez de cortarse. */}
              <div className="-mx-1 mb-5 overflow-x-auto px-1 pb-1">
              <ThemaTabs
                className="mb-0 w-max min-w-full"
                fitContent
                tabs={[
                  { id: "citas", label: t("book.v2.history.tabVisits"), badge: entries.length },
                  { id: "barberos", label: t("book.v2.history.tabBarbers"), badge: barberStats.length },
                  { id: "servicios", label: t("book.v2.history.tabServices"), badge: services.length },
                  { id: "productos", label: t("book.v2.history.tabProducts"), badge: customer?.products.length ?? 0 },
                ]}
                activeTabId={subTab}
                onTabChange={(next) => setSubTab(next as HistoryTab)}
              />
              </div>
              {subTab === "citas" && <JourneyHistory bare entries={entries} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} openId={openId} onOpenChange={setOpenId} shown={shown} onShownChange={setShown} onBarber={filterByBarber} />}
              {subTab === "barberos" && <JourneyBarbers bare stats={barberStats} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} activeId={filters.barberId} onFilter={filterByBarber} />}
              {subTab === "servicios" && <VisitServices bare services={services} nameOf={nameOf} barbers={detail.barbers} showMoney={showMoney} formatMoney={formatMoney} onOnly={(service) => (update({ services: [service] }), setSubTab("citas"))} />}
              {subTab === "productos" && <VisitProducts bare products={customer?.products ?? []} visits={detail.visits} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />}
            </InfoCard>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-stack">
          <GapChart gaps={scopedGaps} rhythm={detail.item.state.rhythmDays} onSelect={openGap} />
          <HeatmapChart
            title={t("book.v2.visits.when")}
            description={favorite ? t("book.v2.visits.whenHint", { day: weekday(favorite.weekday), slot: slotLabels[DAY_SLOTS.indexOf(favorite.slot)].toLocaleLowerCase() }) : t("book.v2.visits.none")}
            xLabels={weekdays}
            yLabels={[...slotLabels].reverse()}
            data={grid}
            min={0}
            seriesName={t("book.v2.visits.visitsSeries")}
            height={200}
            empty={empty}
          />
          <InfoCard title={t("book.v2.visits.how")}>
            <div className="flex flex-col gap-5 divide-y divide-border/60 [&>*+*]:pt-5">
            <CompositionDonut
              title={t("book.v2.visits.sourceLabel")}
              slices={SOURCES.map((source) => ({ id: source, label: t(SOURCE_KEYS[source]), value: sources.find((row) => row.id === source)?.count ?? 0 })).filter((slice) => slice.value > 0)}
              center={{ value: formatNumber(totals.visits), label: t("book.v2.visits.unit") }}
              showShare
              size={112}
              variant="inset"
              emptyLabel={t("book.v2.visits.none")}
            />
            <CompositionDonut
              title={t("book.v2.visits.methodLabel")}
              slices={methods.map((row) => ({ id: row.id, label: t(METHOD_KEYS[row.id as keyof typeof METHOD_KEYS]), value: row.count }))}
              center={{ value: formatNumber(methods.reduce((sum, row) => sum + row.count, 0)), label: t("book.v2.visits.unit") }}
              showShare
              size={112}
              variant="inset"
              emptyLabel={t("book.v2.visits.none")}
            />
            </div>
          </InfoCard>
        </div>
      </div>

    </div>
  );
}
