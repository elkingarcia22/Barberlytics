import * as React from "react";
import { useClientTouchesQuery } from "../queries";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { DateRangePicker } from "@/components/date";
import { ThemaTabs } from "@/components/navigation";
import type { CustomerDetail } from "@/features/customers/types";
import { useShopEscalation } from "../queries";
import { EMPTY_HISTORY_FILTERS, HISTORY_PAGE, barberStatsOf, historyOf, type HistoryFilters } from "../historyModel";
import type { JourneyEvent } from "../journey";
import type { BookDetail } from "../types";
import { ALL_TIME, defaultVisitFilters, filterVisits, scopeVisits, serviceStatsOf, type VisitFilters } from "../visitStats";
import { JourneyBarbers } from "./JourneyBarbers";
import { JourneyHistory } from "./JourneyHistory";
import { useHistoryChips } from "./historyChips";
import { VisitProducts } from "./VisitProducts";
import { VisitPayments } from "./VisitPayments";
import { useVisitPayments } from "./useVisitPayments";
import { QueryBoundary } from "@/lib/query";
import { VisitFiltersPopover } from "./VisitFiltersPopover";
import { useVisitBranches } from "./metricsScope";
import { VisitServices } from "./VisitServices";
import type { VisitsIntent } from "./profileActionsModel";
import { InfoCard } from "@/components/layout";
import { SearchField } from "@/components/search";

/**
 * «Visitas»: su historial en una tarjeta con sub-pestañas —las citas, con quién se corta, lo que pide, los productos y los pagos—
 * y una sola barra de filtros dentro: buscar (cada sub-pestaña busca lo suyo), el periodo como rango de fechas y
 * «Filtros» (barbero, servicios y, en citas, estado e hitos; en pagos, la forma de pago). Las cifras y gráficas viven en el Resumen.
 */

/** Esperar a que la fila se pinte (y se despliegue) antes de llevarla a la vista. */
/** Las sub-pestañas de «Su historial». */
type HistoryTab = "citas" | "barberos" | "servicios" | "productos" | "pagos";

const SCROLL_DELAY_MS = 150;
/** Qué dice el buscador de «Su historial» según la sub-pestaña abierta. */
const SEARCH_KEYS = { citas: "book.v2.explorer.searchShort", barberos: "book.v2.explorer.searchBarber", servicios: "book.v2.visits.searchService", productos: "book.v2.products.search", pagos: "book.v2.payments.search" } as const;

export function ProfileVisits({ detail, customer, nameOf, showMoney, formatMoney, now, events, intent }: { detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; now: Date; events: readonly JourneyEvent[]; intent?: VisitsIntent }) {
  const t = useAppT();
  // Con un pedido de otra pestaña («Ver sus visitas», la última visita) se abre en todo su tiempo: lo pedido siempre está.
  const [filters, setFilters] = React.useState<VisitFilters>(() => (intent ? { ...defaultVisitFilters(now), range: ALL_TIME } : defaultVisitFilters(now)));
  const update = (patch: Partial<VisitFilters>) => setFilters((current) => ({ ...current, ...patch }));
  // El rango a medio elegir (solo el inicio) vive aparte: las cifras cambian cuando el rango está completo.
  const [draftRange, setDraftRange] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const shownRange = draftRange ?? { from: filters.range.from ?? undefined, to: filters.range.to ?? (filters.range.from ? now : undefined) };
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraftRange(range);
    setDraftRange(null);
    update({ range: range?.from ? { from: range.from, to: range.to ?? null } : ALL_TIME });
  };

  const [openId, setOpenId] = React.useState<string | null>(intent?.openId ?? null);
  const [shown, setShown] = React.useState(HISTORY_PAGE);
  const historyRef = React.useRef<HTMLDivElement>(null);
  const [subTab, setSubTab] = React.useState<HistoryTab>(intent?.subTab ?? "citas");
  // Buscar, estado y «solo con hitos» del historial de citas: viven aquí para poder juntarlos con los de arriba.
  const [historyFilters, setHistoryFilters] = React.useState<HistoryFilters>(() => (intent?.statuses ? { ...EMPTY_HISTORY_FILTERS, statuses: intent.statuses } : EMPTY_HISTORY_FILTERS));
  // Lo que se busca en las otras sub-pestañas (barberos, servicios, productos), cada una con lo suyo.
  const [subQueries, setSubQueries] = React.useState<Readonly<Record<Exclude<HistoryTab, "citas">, string>>>({ barberos: "", servicios: "", productos: "", pagos: "" });
  const updateHistory = (patch: Partial<HistoryFilters>) => {
    setHistoryFilters((current) => ({ ...current, ...patch }));
    setShown(HISTORY_PAGE);
  };
  const payments = useVisitPayments(detail.item.id, filters, subQueries.pagos);
  const historyChips = useHistoryChips(historyFilters, updateHistory);
  const scoped = React.useMemo(() => scopeVisits(detail.visits, filters), [detail.visits, filters]);
  const escalation = useShopEscalation();
  // Lo que se le hizo (seguimientos, momentos, campañas): cada visita dice qué la trajo.
  const touches = useClientTouchesQuery(detail.item.id).data?.touches;
  const allEntries = React.useMemo(() => historyOf(detail.visits, events, escalation, touches ?? []), [detail.visits, events, escalation, touches]);
  const entries = React.useMemo(() => {
    const ids = new Set(scoped.map((visit) => visit.id));
    return allEntries.filter((entry) => ids.has(entry.visit.id));
  }, [allEntries, scoped]);
  const barberStats = React.useMemo(() => barberStatsOf(scoped), [scoped]);
  const allCompleted = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed"), [detail.visits]);
  const visits = React.useMemo(() => filterVisits(detail.visits, filters, now), [detail.visits, filters, now]);
  const services = React.useMemo(() => serviceStatsOf(visits), [visits]);

  const barberIds = [...new Set(allCompleted.map((visit) => visit.barberId).filter((id): id is string => Boolean(id)))];
  const branchOptions = useVisitBranches(detail.visits);
  const serviceNames = [...new Set(allCompleted.map((visit) => visit.service))].sort();
  const activeFilters: ActiveFilter[] = [
    ...(filters.barberId ? [{ id: "barber", label: t("book.v2.explorer.barber"), value: nameOf(filters.barberId) ?? "—", onRemove: () => update({ barberId: null }) }] : []),
    ...(filters.branchId ? [{ id: "branch", label: t("book.v2.explorer.branch"), value: branchOptions.find((item) => item.value === filters.branchId)?.label ?? filters.branchId, onRemove: () => update({ branchId: null }) }] : []),
    ...filters.services.map((service) => ({ id: `service-${service}`, label: t("book.v2.visits.service"), value: service, onRemove: () => update({ services: filters.services.filter((item) => item !== service) }) })),
  ];

  const scrollTo = (element: () => HTMLElement | null) => window.setTimeout(() => element()?.scrollIntoView({ behavior: "smooth", block: "start" }), SCROLL_DELAY_MS);
  const filterByBarber = (barberId: string | null) => {
    update({ barberId });
    setOpenId(null);
    setSubTab("citas");
    scrollTo(() => historyRef.current);
  };
  // Periodo, barbero y servicios mandan sobre todo el historial.
  // El periodo es un rango libre: sin final, llega hasta hoy (y se lee así); sin fechas, toda su historia.
  const compact = useCompactViewport();
  const periodRange = (
    <DateRangePicker
      className="w-full lg:w-60"
      placeholder={t("book.v2.visits.range.all")}
      value={shownRange}
      onChange={pickRange}
    />
  );
  const clearPeriodFilters = () => update({ barberId: null, branchId: null, services: [] });
  const isCitas = subTab === "citas";
  const isPagos = subTab === "pagos";
  const mergedChips = [...activeFilters, ...(isCitas ? historyChips : []), ...(isPagos ? payments.chips : [])];

  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-visits">
      <div className="grid items-start gap-stack">
        <div className="flex min-w-0 flex-col gap-stack">
          {/* Su historial en una sola tarjeta con sub-pestañas: las citas una a una, con quién se corta, lo que pide y los
              productos que se lleva. Todo con los filtros de arriba. */}
          <div ref={historyRef} id="ficha-historial" className="min-w-0 scroll-mt-24" data-testid="visit-history">
            <InfoCard title={t("book.v2.explorer.historyTitle")}>
              {/* Una sola barra de filtros dentro del historial: buscar, el periodo y «Filtros» (barbero, servicios y, en
                  citas, estado e hitos). */}
              {(
                <div className="mb-5 border-b border-border/60 pb-5" data-testid="visits-merged-filters">
                  <FilterBar
                    variant="inset"
                    filters={
                      <div className={compact ? "flex w-full min-w-0 items-center gap-2" : "contents"}>
                        {/* La búsqueda va dentro de la fila para que todo se acomode en una línea y pase a otra si no cabe. */}
                        {/* Una sola búsqueda para todas las sub-pestañas: en cada una busca lo suyo. */}
                        <SearchField
                          className="w-auto min-w-48 flex-1 max-lg:min-w-0"
                          placeholder={t(SEARCH_KEYS[subTab])}
                          value={isCitas ? historyFilters.query : subQueries[subTab]}
                          onChange={(query) => (isCitas ? updateHistory({ query }) : setSubQueries((current) => ({ ...current, [subTab]: query })))}
                          data-testid="visits-search"
                        />
                        {!compact && periodRange}
                        {/* Barbero, servicios, estado e hitos en un solo botón, como en la agenda. */}
                        <VisitFiltersPopover
                          barbers={barberIds.map((id) => ({ value: id, label: nameOf(id) ?? id }))}
                          barberId={filters.barberId}
                          onBarberChange={(barberId) => update({ barberId })}
                          branches={branchOptions}
                          branchId={filters.branchId}
                          onBranchChange={(branchId) => update({ branchId })}
                          services={serviceNames}
                          selectedServices={filters.services}
                          onServicesChange={(next) => update({ services: next })}
                          history={isCitas ? { filters: historyFilters, onChange: updateHistory } : undefined}
                          methods={isPagos ? payments.methods : undefined}
                          period={compact ? { field: periodRange, active: Boolean(filters.range.from) } : undefined}
                          onClear={() => {
                            if (compact) pickRange(undefined);
                            clearPeriodFilters();
                            updateHistory(EMPTY_HISTORY_FILTERS);
                            payments.clear();
                          }}
                        />
                      </div>
                    }
                    activeFilters={mergedChips}
                    onClearFilters={() => {
                      clearPeriodFilters();
                      updateHistory(EMPTY_HISTORY_FILTERS);
                      payments.clear();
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
                  ...(payments.canSee ? [{ id: "pagos", label: t("book.v2.history.tabPayments"), badge: payments.scoped.length }] : []),
                ]}
                activeTabId={subTab}
                onTabChange={(next) => setSubTab(next as HistoryTab)}
              />
              </div>
              {subTab === "citas" && <JourneyHistory bare entries={entries} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} openId={openId} onOpenChange={setOpenId} shown={shown} onShownChange={setShown} onBarber={filterByBarber} filters={historyFilters} onFiltersChange={setHistoryFilters} hideFilterBar />}
              {subTab === "barberos" && <JourneyBarbers bare query={subQueries.barberos} stats={barberStats} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} activeId={filters.barberId} onFilter={filterByBarber} />}
              {subTab === "servicios" && <VisitServices bare query={subQueries.servicios} services={services} nameOf={nameOf} barbers={detail.barbers} showMoney={showMoney} formatMoney={formatMoney} onOnly={(service) => (update({ services: [service] }), setSubTab("citas"))} />}
              {subTab === "productos" && <VisitProducts bare query={subQueries.productos} products={customer?.products ?? []} visits={detail.visits} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />}
              {isPagos && payments.canSee && (
                <QueryBoundary query={payments.query} skeleton="list">
                  {() => <VisitPayments movements={payments.visible} hasAny={payments.hasAny} showTotals={showMoney} canRefund={payments.canRefund} formatMoney={formatMoney} />}
                </QueryBoundary>
              )}
            </InfoCard>
          </div>
        </div>
      </div>

    </div>
  );
}
