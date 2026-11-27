import * as React from "react";
import { Search } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLocale } from "@/i18n";
import { CompositionDonut, HeatmapChart } from "@/components/charts";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { DateRangePicker } from "@/components/date";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { ThemaTabs } from "@/components/navigation";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { EMPTY_HISTORY_FILTERS, HISTORY_PAGE, barberStatsOf, historyOf, type HistoryFilters } from "../historyModel";
import type { JourneyEvent, VisitGap } from "../journey";
import type { BookDetail } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { ALL_TIME, DAY_SLOTS, countBy, defaultVisitFilters, favoriteSlotOf, filterVisits, monthlyOf, scopeVisits, serviceStatsOf, totalsOf, weekGridOf, type VisitFilters } from "../visitStats";
import { JourneyBarbers } from "./JourneyBarbers";
import { GapChart } from "./JourneyGapChart";
import { JourneyHistory } from "./JourneyHistory";
import { useHistoryChips } from "./historyChips";
import { VisitProducts } from "./VisitProducts";
import { VisitKpis } from "./VisitKpis";
import { VisitFiltersPopover } from "./VisitFiltersPopover";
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
/** Qué dice el buscador de «Su historial» según la sub-pestaña abierta. */
const SEARCH_KEYS = { citas: "book.v2.explorer.searchShort", barberos: "book.v2.explorer.searchBarber", servicios: "book.v2.visits.searchService", productos: "book.v2.products.search" } as const;
const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "short" };
/** Un lunes cualquiera: de él salen los nombres cortos de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
const SOURCES = ["online", "internal", "walkin"] as const;

export function ProfileVisits({ detail, customer, nameOf, showMoney, formatMoney, now, events, gaps, withMetrics = true }: { /** Sin él, solo el historial con sus filtros: las cifras y gráficas viven en «Resumen 2». */ withMetrics?: boolean; detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; now: Date; events: readonly JourneyEvent[]; gaps: readonly VisitGap[] }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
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
  // Buscar, estado y «solo con hitos» del historial de citas: viven aquí para poder juntarlos con los de arriba.
  const [historyFilters, setHistoryFilters] = React.useState<HistoryFilters>(EMPTY_HISTORY_FILTERS);
  // Lo que se busca en las otras sub-pestañas (barberos, servicios, productos), cada una con lo suyo.
  const [subQueries, setSubQueries] = React.useState<Readonly<Record<Exclude<HistoryTab, "citas">, string>>>({ barberos: "", servicios: "", productos: "" });
  const updateHistory = (patch: Partial<HistoryFilters>) => {
    setHistoryFilters((current) => ({ ...current, ...patch }));
    setShown(HISTORY_PAGE);
  };
  const historyChips = useHistoryChips(historyFilters, updateHistory);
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

  // Periodo, barbero y servicios: mandan sobre todo el historial (y, con cifras, sobre ellas también).
  // El periodo es un rango libre: sin final, llega hasta hoy (y se lee así); sin fechas, toda su historia.
  const periodRange = (
    <DateRangePicker
      className="w-full sm:w-60"
      placeholder={t("book.v2.visits.range.all")}
      value={shownRange}
      onChange={pickRange}
    />
  );
  const periodFilters = (
    <>
      {periodRange}
      <SingleSelect
        className="w-full sm:w-52"
        options={[{ value: ALL, label: t("book.v2.explorer.allBarbers") }, ...barberIds.map((id) => ({ value: id, label: nameOf(id) ?? id }))]}
        value={filters.barberId ?? ALL}
        onValueChange={(value) => update({ barberId: value === ALL ? null : value })}
        searchPlaceholder={t("book.v2.explorer.searchBarber")}
      />
      <MultiSelect
        className="w-full py-1.5 sm:w-44"
        ariaLabel={t("book.v2.visits.services")}
        placeholder={t("book.v2.visits.allServices")}
        options={serviceNames.map((name) => ({ value: name, label: name }))}
        value={[...filters.services]}
        onValueChange={(next) => update({ services: next })}
        data-testid="visits-filter-services"
      />
    </>
  );
  const clearPeriodFilters = () => update({ barberId: null, services: [] });
  const isCitas = subTab === "citas";
  const mergedChips = [...activeFilters, ...(isCitas ? historyChips : [])];

  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-visits">
      {withMetrics && <FilterBar filters={periodFilters} activeFilters={activeFilters} onClearFilters={clearPeriodFilters} />}

      {/* Cuatro cifras del periodo, cada una con su gráfica: no repiten las de toda la vida del Resumen. */}
      {withMetrics && <VisitKpis visits={visits} months={months} showMoney={showMoney} formatMoney={formatMoney} />}

      {/* Dos columnas que se apilan cada una a su ritmo: a la izquierda su historial (citas, barberos, servicios y
          productos en sub-pestañas); a la derecha el ritmo, cuándo viene y cómo reserva y paga (un solo panel). */}
      <div className={cn("grid items-start gap-stack", withMetrics && "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]")}>
        <div className="flex min-w-0 flex-col gap-stack">
          {/* Su historial en una sola tarjeta con sub-pestañas: las citas una a una, con quién se corta, lo que pide y los
              productos que se lleva. Todo con los filtros de arriba. */}
          <div ref={historyRef} className="min-w-0 scroll-mt-24" data-testid="visit-history">
            <InfoCard title={t("book.v2.explorer.historyTitle")}>
              {/* Sin cifras en la pestaña, una sola barra de filtros dentro del historial: periodo, barbero y servicios
                  junto a los de las citas (buscar, estado, hitos), que solo salen en la sub-pestaña de citas. */}
              {!withMetrics && (
                <div className="mb-5 border-b border-border/60 pb-5" data-testid="visits-merged-filters">
                  <FilterBar
                    variant="inset"
                    filters={
                      <>
                        {/* La búsqueda va dentro de la fila para que todo se acomode en una línea y pase a otra si no cabe. */}
                        {/* Una sola búsqueda para todas las sub-pestañas: en cada una busca lo suyo. */}
                        <div className="relative min-w-48 flex-1">
                          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="h-10 pl-9"
                            placeholder={t(SEARCH_KEYS[subTab])}
                            aria-label={t(SEARCH_KEYS[subTab])}
                            value={subTab === "citas" ? historyFilters.query : subQueries[subTab]}
                            onChange={(event) => (subTab === "citas" ? updateHistory({ query: event.target.value }) : setSubQueries((current) => ({ ...current, [subTab]: event.target.value })))}
                            data-testid="visits-search"
                          />
                        </div>
                        {periodRange}
                        {/* Barbero, servicios, estado e hitos en un solo botón, como en la agenda. */}
                        <VisitFiltersPopover
                          barbers={barberIds.map((id) => ({ value: id, label: nameOf(id) ?? id }))}
                          barberId={filters.barberId}
                          onBarberChange={(barberId) => update({ barberId })}
                          services={serviceNames}
                          selectedServices={filters.services}
                          onServicesChange={(next) => update({ services: next })}
                          history={isCitas ? { filters: historyFilters, onChange: updateHistory } : undefined}
                          onClear={() => {
                            clearPeriodFilters();
                            updateHistory(EMPTY_HISTORY_FILTERS);
                          }}
                        />
                      </>
                    }
                    activeFilters={mergedChips}
                    onClearFilters={() => {
                      clearPeriodFilters();
                      updateHistory(EMPTY_HISTORY_FILTERS);
                    }}
                  />
                </div>
              )}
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
              {subTab === "citas" && <JourneyHistory bare entries={entries} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} openId={openId} onOpenChange={setOpenId} shown={shown} onShownChange={setShown} onBarber={filterByBarber} filters={historyFilters} onFiltersChange={setHistoryFilters} hideFilterBar={!withMetrics} />}
              {subTab === "barberos" && <JourneyBarbers bare query={withMetrics ? undefined : subQueries.barberos} stats={barberStats} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} activeId={filters.barberId} onFilter={filterByBarber} />}
              {subTab === "servicios" && <VisitServices bare query={withMetrics ? undefined : subQueries.servicios} services={services} nameOf={nameOf} barbers={detail.barbers} showMoney={showMoney} formatMoney={formatMoney} onOnly={(service) => (update({ services: [service] }), setSubTab("citas"))} />}
              {subTab === "productos" && <VisitProducts bare query={withMetrics ? undefined : subQueries.productos} products={customer?.products ?? []} visits={detail.visits} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />}
            </InfoCard>
          </div>
        </div>
        {withMetrics && (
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
        )}
      </div>

    </div>
  );
}
