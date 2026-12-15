import * as React from "react";
import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccess } from "@/features/access";
import { useBranchId } from "@/features/team/teamUtils";
import { LoyaltyShell } from "@/features/loyalty/LoyaltyHeader";
import { SatisfactionDrawer } from "./SatisfactionDrawer";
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
  const [openId, setOpenId] = React.useState<string | null>(null);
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
  const open = items.find((item) => item.id === openId) ?? null;
  const barbers = [...new Map(items.map((item) => [item.barberId ?? "", item.barberName])).entries()]
    .filter(([id]) => id !== "")
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "es"));
  const services = [...new Set(items.map((item) => item.service))].sort((a, b) => a.localeCompare(b, "es"));

  // El número de respuestas ya va junto al título: aquí, cuántas dejaron además la reseña pública.
  const publicReviews = filtered.filter((item) => item.publicReview).length;
  const listSummary = publicReviews > 0 ? t("book.sat.list.summaryPublic", { count: formatNumber(publicReviews) }) : t("book.sat.list.hint");

  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction" data-sample={data.sample || undefined}>
      <SatisfactionList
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
        onOpen={(item) => setOpenId(item.id)}
        nothing={items.length === 0}
      />
      <SatisfactionDrawer item={open} onClose={() => setOpenId(null)} readOnly={access.isBarber || access.previewing === true} />
    </div>
  );
}
