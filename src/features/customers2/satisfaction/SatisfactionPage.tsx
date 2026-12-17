import * as React from "react";
import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { useAccess } from "@/features/access";
import { useBranchId } from "@/features/team/teamUtils";
import { LoyaltyShell } from "@/features/loyalty/LoyaltyHeader";
import { QueueDateFilter } from "../FollowUpQueueFilters";
import { SatisfactionClients } from "./SatisfactionClients";
import { SatisfactionDrawer, type SatisfactionDrawerPage } from "./SatisfactionDrawer";
import { SatisfactionFiltersPanel } from "./SatisfactionFiltersPanel";
import { CLIENT_VIEWS, clientRowsOf, matchesClientView, nextClientSort, parseClientSort, parseClientView, sortClientRows, type ClientSortKey, type ClientView } from "./clientSatisfaction";
import { CLIENT_VIEW_KEYS } from "./clientLabels";
import { NO_SATISFACTION_FILTERS, RESPONSE_PARAM, SATISFACTION_PARAM, hasFilters, matchesFilters, parseFilters, writeFilters, type SatisfactionFilters } from "./satisfactionModel";
import { useSatisfactionQuery, useSurveySettingsQuery } from "./satisfactionQueries";
import { DEFAULT_SURVEY_SETTINGS } from "./satisfactionTypes";
import type { SatisfactionReport } from "./satisfactionTypes";

/**
 * Fidelización › Satisfacción: los clientes que calificaron, cada uno con todas sus calificaciones juntas (un cliente
 * califica cada visita, con distintos barberos y servicios): cuántas, su ponderado, hacia dónde va y lo pendiente. Un
 * solo cajón navega del cliente a cada calificación, donde se atienden las malas. Se filtra dentro de la tabla: el
 * periodo y el panel «Filtros» en su cabecera; las cifras viven en el Resumen, que trae aquí sus filtros (tema,
 * barbero, por atender, grupo del NPS). Vista, filtros y orden viven en la URL.
 */
export function SatisfactionPage() {
  const t = useAppT();
  return (
    <LoyaltyShell tab="satisfaction" description={t("book.sat.description")}>
      <SatisfactionContent />
    </LoyaltyShell>
  );
}

function SatisfactionContent() {
  const query = useSatisfactionQuery();
  return (
    <QueryBoundary
      query={query}
      loading={
        /* La pantalla es la tabla de clientes con sus vistas y filtros: carga con su silueta. */
        <LoadingRegion data-testid="satisfaction-loading">
          <SkeletonTable rows={8} columns={6} />
        </LoadingRegion>
      }
    >
      {(data) => <SatisfactionBoard data={data} />}
    </QueryBoundary>
  );
}

/** Los filtros de una respuesta suelta (estrellas, comentario, seguimiento) no aplican al juntar por cliente. */
const WITHOUT_COLUMNS: Partial<SatisfactionFilters> = { rating: null, comment: null, status: null };

function SatisfactionBoard({ data }: { data: SatisfactionReport }) {
  const t = useAppT();
  const access = useAccess();
  const settings = useSurveySettingsQuery();
  const respondHours = (settings.data ?? DEFAULT_SURVEY_SETTINGS).respondHours;
  const [params, setParams] = useSearchParams();
  // Un solo cajón que navega por dentro: cliente → calificación con «Volver», nunca uno encima de otro.
  // `?respuesta=` (desde el panel de un caso con queja) abre esa calificación; al cerrar el cajón se quita.
  const linked = params.get(RESPONSE_PARAM);
  const [drawer, setDrawerState] = React.useState<SatisfactionDrawerPage[]>(() => (linked ? [{ kind: "response", id: linked }] : []));
  const setDrawer = (next: SatisfactionDrawerPage[]) => {
    setDrawerState(next);
    if (next.length === 0 && linked !== null)
      setParams(
        (previous) => {
          const copy = new URLSearchParams(previous);
          copy.delete(RESPONSE_PARAM);
          return copy;
        },
        { replace: true },
      );
  };
  const now = React.useMemo(() => new Date(), []);
  // Lo de la sede elegida en la cabecera, como el resto de pantallas de la operación.
  const branchId = useBranchId();
  const items = React.useMemo(() => data.items.filter((item) => item.branchId === branchId), [data.items, branchId]);

  const filters = parseFilters(params);
  const setFilters = (changes: Partial<SatisfactionFilters>) => setParams((previous) => writeFilters(previous, { ...parseFilters(previous), ...changes }), { replace: true });
  const clearFilters = () =>
    setParams(
      (previous) => {
        const nextParams = writeFilters(previous, NO_SATISFACTION_FILTERS);
        nextParams.delete(SATISFACTION_PARAM.view);
        return nextParams;
      },
      { replace: true },
    );
  const setView = (next: ClientView) =>
    setParams(
      (previous) => {
        const nextParams = new URLSearchParams(previous);
        if (next === "all") nextParams.delete(SATISFACTION_PARAM.view);
        else nextParams.set(SATISFACTION_PARAM.view, next);
        return nextParams;
      },
      { replace: true },
    );
  const setSort = (key: ClientSortKey) =>
    setParams(
      (previous) => {
        const chosen = nextClientSort(parseClientSort(previous.get(SATISFACTION_PARAM.sort), previous.get(SATISFACTION_PARAM.dir)), key);
        const nextParams = new URLSearchParams(previous);
        nextParams.set(SATISFACTION_PARAM.sort, chosen.key);
        nextParams.set(SATISFACTION_PARAM.dir, chosen.dir);
        return nextParams;
      },
      { replace: true },
    );

  // Se junta por cliente lo que deja el periodo y el panel: «cómo califican a Julián» o «los que se quejan de la espera».
  const rows = clientRowsOf(
    items.filter((item) => matchesFilters(item, { ...filters, ...WITHOUT_COLUMNS }, respondHours, now)),
    now,
  );
  const view = parseClientView(params.get(SATISFACTION_PARAM.view));
  const sort = parseClientSort(params.get(SATISFACTION_PARAM.sort), params.get(SATISFACTION_PARAM.dir));
  const views = CLIENT_VIEWS.map((id) => ({ id, label: t(CLIENT_VIEW_KEYS[id]), count: rows.filter((row) => matchesClientView(row, id)).length }));
  const barbers = [...new Map(items.map((item) => [item.barberId ?? "", item.barberName])).entries()]
    .filter(([id]) => id !== "")
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "es"));
  const services = [...new Set(items.map((item) => item.service))].sort((a, b) => a.localeCompare(b, "es"));

  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction" data-sample={data.sample || undefined}>
      <SatisfactionClients
        rows={sortClientRows(
          rows.filter((row) => matchesClientView(row, view)),
          sort,
        )}
        views={views}
        view={view}
        onViewChange={setView}
        sort={sort}
        onSort={setSort}
        onOpen={(row) => setDrawer([{ kind: "client", id: row.clientId }])}
        onClearFilters={clearFilters}
        nothing={items.length === 0}
        filtered={hasFilters(filters) || view !== "all"}
        filters={
          <>
            <QueueDateFilter
              from={filters.from}
              to={filters.to}
              onChange={(from, to) => setFilters({ from, to })}
              placeholder={t("book.sat.filter.anyDate")}
              label={t("book.sat.filter.date")}
              testId="satisfaction-date-filter"
            />
            <SatisfactionFiltersPanel filters={filters} onChange={setFilters} barbers={barbers} services={services} />
          </>
        }
      />
      <SatisfactionDrawer stack={drawer} items={linked !== null ? data.items : items} onNavigate={setDrawer} readOnly={access.isBarber || access.previewing === true} respondHours={respondHours} />
    </div>
  );
}
