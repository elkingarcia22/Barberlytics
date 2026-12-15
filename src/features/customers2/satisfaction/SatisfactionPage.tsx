import * as React from "react";
import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccess } from "@/features/access";
import { useBranchId } from "@/features/team/teamUtils";
import { LoyaltyShell } from "@/features/loyalty/LoyaltyHeader";
import { MessageSquareText, Users } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { QueueDateFilter } from "../FollowUpQueueFilters";
import { SatisfactionClients } from "./SatisfactionClients";
import { SatisfactionDrawer, type SatisfactionDrawerPage } from "./SatisfactionDrawer";
import { SatisfactionFiltersPanel } from "./SatisfactionFiltersPanel";
import { CLIENT_VIEWS, clientRowsOf, matchesClientView, nextClientSort, parseClientSort, parseClientView, sortClientRows, type ClientSortKey, type ClientView } from "./clientSatisfaction";
import { CLIENT_VIEW_KEYS, MODE_PARAM, parseMode, type SatisfactionMode } from "./clientLabels";
import { SatisfactionList } from "./SatisfactionList";
import { VIEW_KEYS } from "./satisfactionLabels";
import {
  NO_SATISFACTION_FILTERS,
  SATISFACTION_PARAM,
  SATISFACTION_VIEWS,
  matchesFilters,
  matchesView,
  nextSort,
  parseFilters,
  parseSort,
  parseView,
  hasFilters,
  sortResponses,
  writeFilters,
  type SatisfactionFilters,
  type SatisfactionSortKey,
  type SatisfactionView,
} from "./satisfactionModel";
import { useSatisfactionQuery, useSurveySettingsQuery } from "./satisfactionQueries";
import { DEFAULT_SURVEY_SETTINGS } from "./satisfactionTypes";
import type { SatisfactionReport } from "./satisfactionTypes";

/**
 * Fidelización › Satisfacción: cada respuesta de la encuesta en una tabla, con su cajón para atender las malas. Todo
 * se filtra dentro de la tabla: el periodo y el panel «Filtros» en su cabecera, y estrellas, comentario y seguimiento
 * en su columna, que además ordena. Las cifras viven en el Resumen, que trae aquí sus filtros (tema, barbero, grupo del
 * NPS). Vista, filtros y orden viven en la URL, así se puede mandar el enlace a «las malas de Julián».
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
        <div className="flex flex-col gap-section" data-testid="satisfaction-loading">
          <div className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      }
    >
      {(data) => <SatisfactionBoard data={data} />}
    </QueryBoundary>
  );
}

/** Los filtros de columna: se quitan de `base` para que cada encabezado cuente sus opciones. */
const WITHOUT_COLUMNS: Partial<SatisfactionFilters> = { rating: null, comment: null, status: null };

function SatisfactionBoard({ data }: { data: SatisfactionReport }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const access = useAccess();
  const settings = useSurveySettingsQuery();
  const respondHours = (settings.data ?? DEFAULT_SURVEY_SETTINGS).respondHours;
  const [params, setParams] = useSearchParams();
  // Un solo cajón que navega por dentro: respuesta ↔ cliente con «Volver», nunca uno encima de otro.
  const [drawer, setDrawer] = React.useState<SatisfactionDrawerPage[]>([]);
  const now = React.useMemo(() => new Date(), []);
  // Lo de la sede elegida en la cabecera, como el resto de pantallas de la operación.
  const branchId = useBranchId();
  const items = React.useMemo(() => data.items.filter((item) => item.branchId === branchId), [data.items, branchId]);

  const view = parseView(params.get(SATISFACTION_PARAM.view));
  const filters = parseFilters(params);
  const sort = parseSort(params);
  const setFilters = (changes: Partial<SatisfactionFilters>) => setParams((previous) => writeFilters(previous, { ...parseFilters(previous), ...changes }), { replace: true });
  const setView = (next: SatisfactionView) =>
    setParams(
      (previous) => {
        const nextParams = new URLSearchParams(previous);
        if (next === "all") nextParams.delete(SATISFACTION_PARAM.view);
        else nextParams.set(SATISFACTION_PARAM.view, next);
        return nextParams;
      },
      { replace: true },
    );
  const setSort = (key: SatisfactionSortKey) =>
    setParams(
      (previous) => {
        const chosen = nextSort(parseSort(previous), key);
        const nextParams = new URLSearchParams(previous);
        nextParams.set(SATISFACTION_PARAM.sort, chosen.key);
        nextParams.set(SATISFACTION_PARAM.dir, chosen.dir);
        return nextParams;
      },
      { replace: true },
    );
  const clearFilters = () =>
    setParams(
      (previous) => {
        const nextParams = writeFilters(previous, NO_SATISFACTION_FILTERS);
        nextParams.delete(SATISFACTION_PARAM.view);
        return nextParams;
      },
      { replace: true },
    );

  // Las vistas cuentan sobre lo filtrado: cambiar de vista no mueve sus números.
  const filtered = items.filter((item) => matchesFilters(item, filters, respondHours, now));
  const base = items.filter((item) => matchesFilters(item, { ...filters, ...WITHOUT_COLUMNS }, respondHours, now) && matchesView(item, view));
  const rows = sortResponses(
    filtered.filter((item) => matchesView(item, view)),
    sort,
    respondHours,
    now,
  );
  const views = SATISFACTION_VIEWS.map((id) => ({ id, label: t(VIEW_KEYS[id]), count: filtered.filter((item) => matchesView(item, id)).length }));
  const barbers = [...new Map(items.map((item) => [item.barberId ?? "", item.barberName])).entries()]
    .filter(([id]) => id !== "")
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "es"));
  const services = [...new Set(items.map((item) => item.service))].sort((a, b) => a.localeCompare(b, "es"));

  // Por cliente: sus respuestas con el periodo y el panel puestos (los filtros de columna son de cada respuesta).
  const mode = parseMode(params.get(MODE_PARAM));
  const setMode = (next: SatisfactionMode) =>
    setParams(
      (previous) => {
        const nextParams = new URLSearchParams(previous);
        // La vista y el orden de una tabla no sirven en la otra.
        for (const key of [SATISFACTION_PARAM.view, SATISFACTION_PARAM.sort, SATISFACTION_PARAM.dir, SATISFACTION_PARAM.rating, SATISFACTION_PARAM.comment, SATISFACTION_PARAM.status]) nextParams.delete(key);
        if (next === "respuestas") nextParams.delete(MODE_PARAM);
        else nextParams.set(MODE_PARAM, next);
        return nextParams;
      },
      { replace: true },
    );
  const clientRows = clientRowsOf(
    items.filter((item) => matchesFilters(item, { ...filters, ...WITHOUT_COLUMNS }, respondHours, now)),
    now,
  );
  const clientView = parseClientView(params.get(SATISFACTION_PARAM.view));
  const clientSort = parseClientSort(params.get(SATISFACTION_PARAM.sort), params.get(SATISFACTION_PARAM.dir));
  const setClientView = (next: ClientView) =>
    setParams(
      (previous) => {
        const nextParams = new URLSearchParams(previous);
        if (next === "all") nextParams.delete(SATISFACTION_PARAM.view);
        else nextParams.set(SATISFACTION_PARAM.view, next);
        return nextParams;
      },
      { replace: true },
    );
  const setClientSort = (key: ClientSortKey) =>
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
  const clientViews = CLIENT_VIEWS.map((id) => ({ id, label: t(CLIENT_VIEW_KEYS[id]), count: clientRows.filter((row) => matchesClientView(row, id)).length }));
  // En la misma línea que el buscador y los filtros, a 32 px: dos botones con ícono y su nombre al pasar.
  const modeSwitch = <ModeSwitch value={mode} onChange={setMode} />;

  // El número de respuestas ya va junto al título: aquí, cuántas dejaron además la reseña pública.
  const publicReviews = filtered.filter((item) => item.publicReview).length;
  const listSummary = publicReviews > 0 ? t("book.sat.list.summaryPublic", { count: formatNumber(publicReviews) }) : t("book.sat.list.hint");

  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction" data-sample={data.sample || undefined}>
      {mode === "clientes" ? (
        <SatisfactionClients
          rows={sortClientRows(
            clientRows.filter((row) => matchesClientView(row, clientView)),
            clientSort,
          )}
          views={clientViews}
          view={clientView}
          onViewChange={setClientView}
          sort={clientSort}
          onSort={setClientSort}
          onOpen={(row) => setDrawer([{ kind: "client", id: row.clientId }])}
          onClearFilters={clearFilters}
          nothing={items.length === 0}
          filtered={hasFilters(filters) || clientView !== "all"}
          filters={
            <>
              {modeSwitch}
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
      ) : (
      <SatisfactionList
        modeSwitch={modeSwitch}
        respondHours={respondHours}
        rows={rows}
        base={base}
        views={views}
        view={view}
        onViewChange={setView}
        filters={filters}
        onFilters={setFilters}
        onClearFilters={clearFilters}
        sort={sort}
        onSort={setSort}
        barbers={barbers}
        services={services}
        summary={listSummary}
        onOpen={(item) => setDrawer([{ kind: "response", id: item.id }])}
        nothing={items.length === 0}
      />
      )}
      <SatisfactionDrawer stack={drawer} items={items} onNavigate={setDrawer} readOnly={access.isBarber || access.previewing === true} respondHours={respondHours} />
    </div>
  );
}

/** «Por respuesta» o «por cliente», como un par de botones con ícono del alto de los demás controles de la tabla. */
function ModeSwitch({ value, onChange }: { value: SatisfactionMode; onChange: (mode: SatisfactionMode) => void }) {
  const t = useAppT();
  const items: { id: SatisfactionMode; icon: React.ReactNode; label: string }[] = [
    { id: "respuestas", icon: <MessageSquareText />, label: t("book.sat.mode.byResponse") },
    { id: "clientes", icon: <Users />, label: t("book.sat.mode.byClient") },
  ];
  return (
    <ToggleGroup type="single" variant="outline" value={value} onValueChange={(next) => next && onChange(next as SatisfactionMode)} aria-label={t("book.sat.mode.label")} data-testid="satisfaction-mode">
      {items.map((item) => (
        <Tooltip key={item.id}>
          <TooltipTrigger asChild>
            <ToggleGroupItem value={item.id} aria-label={item.label}>
              {item.icon}
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>{item.label}</TooltipContent>
        </Tooltip>
      ))}
    </ToggleGroup>
  );
}
