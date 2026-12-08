import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useBranchId } from "@/features/team/teamUtils";
import { QUEUE_REASONS, REASON_KEYS } from "./bookModel";
import { useBarberNames } from "./bookStyle";
import { Customers2Header } from "./Customers2Header";
import { FollowUpMetrics } from "./FollowUpMetrics";
import { QueueDateFilter } from "./FollowUpQueueFilters";
import { DESK } from "./followUpQueueModel";
import { RESULTS_PARAM, hasResultsFilters, matchesResultExceptStatus, parseResultsFilters, resultAssigneeOf, type ResultsFilters } from "./followUpResultsModel";
import type { FollowUpResults } from "./followUpTypes";
import { useFollowUpResultsQuery, useFollowUpsQuery } from "./queries";

/** El valor de «todos» en los selects: sin filtro. */
const ALL = "all";

/**
 * «Métricas» de Clientes: si el seguimiento trae de vuelta a los clientes, con qué y con quién. Es su propia pestaña,
 * junto a Seguimiento, y lee los mismos casos con los mismos filtros en la URL (fecha del contacto, motivo y
 * responsable), así que un filtro puesto en Resultados se ve aquí y al revés. Solo para quien gestiona.
 */
export function FollowUpMetricsPage() {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const allowed = perms.scope === "all";
  const results = useFollowUpResultsQuery(allowed);
  // Los nombres de los barberos salen de la cola, que ya los trae por sede.
  const queue = useFollowUpsQuery(useBranchId());
  const nameOf = useBarberNames(queue.data?.barbers ?? []);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Customers2Header tab="metrics" description={t("book.fu.metrics.description")} />
      {!allowed ? (
        <EmptyState icon="lock" title={t("book.fu.metrics.forbidden")} />
      ) : (
        <QueryBoundary
          query={results}
          loading={
            <div className="flex flex-col gap-section" data-testid="follow-up-metrics-loading">
              <Skeleton className="h-10 w-96 rounded-xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-72 w-full rounded-2xl" />
            </div>
          }
        >
          {(data) => <MetricsHome data={data} nameOf={nameOf} />}
        </QueryBoundary>
      )}
    </div>
  );
}

function MetricsHome({ data, nameOf }: { data: FollowUpResults; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const [params, setParams] = useSearchParams();
  const filters = parseResultsFilters(params);
  const setFilters = (patch: Partial<ResultsFilters>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch) as [keyof ResultsFilters, string | null][]) {
          if (value === null) next.delete(RESULTS_PARAM[key]);
          else next.set(RESULTS_PARAM[key], value);
        }
        return next;
      },
      { replace: true },
    );
  // El estado no filtra aquí: las métricas son justamente cuántos volvieron y cuántos no.
  const cases = data.cases.filter((item) => matchesResultExceptStatus(item, filters));
  const owners = [...new Set(data.cases.map(resultAssigneeOf))];
  const ownerLabel = (id: string) => (id === DESK ? t("book.fu.assignee.desk") : (nameOf(id) ?? id));
  const shown = { ...filters, status: null };

  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="follow-up-metrics-page">
      {/* Los filtros arriba, en una línea, como el alcance de Retención: valen para todo lo de abajo. */}
      <div className="flex flex-wrap items-center gap-2" data-testid="follow-up-metrics-filters">
        <QueueDateFilter from={filters.from} to={filters.to} placeholder={t("book.res.filter.date")} label={t("book.res.column.contact")} testId="follow-up-metrics-date" onChange={(from, to) => setFilters({ from, to })} />
        <SingleSelect
          className="w-full sm:w-52"
          aria-label={t("book.fu.metrics.filter.reason")}
          value={filters.reason ?? ALL}
          onValueChange={(value) => setFilters({ reason: value === ALL ? null : (value as ResultsFilters["reason"]) })}
          options={[{ value: ALL, label: t("book.fu.metrics.filter.allReasons") }, ...QUEUE_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) }))]}
          data-testid="follow-up-metrics-reason"
        />
        <SingleSelect
          className="w-full sm:w-52"
          aria-label={t("book.fu.metrics.filter.owner")}
          value={filters.assignee ?? ALL}
          onValueChange={(value) => setFilters({ assignee: value === ALL ? null : value })}
          options={[{ value: ALL, label: t("book.fu.metrics.filter.allOwners") }, ...owners.map((id) => ({ value: id, label: ownerLabel(id) })).sort((a, b) => a.label.localeCompare(b.label))]}
          data-testid="follow-up-metrics-owner"
        />
        {hasResultsFilters(shown) && (
          <Button variant="ghost" size="sm" onClick={() => setFilters({ reason: null, assignee: null, response: null, from: null, to: null })} data-testid="follow-up-metrics-clear">
            {t("book.clearFilters")}
          </Button>
        )}
      </div>
      <FollowUpMetrics cases={cases} nameOf={nameOf} />
    </div>
  );
}
