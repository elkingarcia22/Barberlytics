import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/charts";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { BarListSkeleton, FilterRowSkeleton } from "./loadingSilhouettes";
import { useBranchId } from "@/features/team/teamUtils";
import { REASON_KEYS } from "./bookModel";
import { RECOVERY_REASONS } from "@/features/customers/engine";
import { useBarberNames } from "./bookStyle";
import { FollowUpMetrics } from "./FollowUpMetrics";
import { QueueDateFilter } from "./FollowUpQueueFilters";
import { DESK } from "./followUpQueueModel";
import { RESULTS_PARAM, RESULT_CHANNELS, hasResultsFilters, matchesResultExceptStatus, parseResultsFilters, resultAssigneeOf, type ResultChannel, type ResultsFilters } from "./followUpResultsModel";

const CHANNEL_KEYS = { message: "book.fu.channel.message", call: "book.fu.channel.call" } as const satisfies Readonly<Record<ResultChannel, string>>;
import type { FollowUpResults } from "./followUpTypes";
import { useFollowUpResultsQuery, useFollowUpsQuery } from "./queries";

/** El valor de «todos» en los selects: sin filtro. */
const ALL = "all";

/**
 * La vista «Seguimiento» de Métricas: si el seguimiento trae de vuelta a los clientes, con qué y con quién. Lee los
 * mismos casos que la pestaña Seguimiento con los mismos filtros en la URL (fecha del contacto, motivo, responsable y canal),
 * así que un filtro puesto en Resultados se ve aquí y al revés. Quien la monta ya comprobó el permiso.
 */
export function FollowUpMetricsBoard() {
  const results = useFollowUpResultsQuery(true);
  // Los nombres de los barberos salen de la cola, que ya los trae por sede.
  const queue = useFollowUpsQuery(useBranchId());
  const nameOf = useBarberNames(queue.data?.barbers ?? []);
  return (
    <QueryBoundary
      query={results}
      loading={<MetricsLoading />}
    >
      {(data) => <MetricsHome data={data} nameOf={nameOf} />}
    </QueryBoundary>
  );
}

/** Métricas del seguimiento mientras llegan los casos: filtros, las cuatro cifras con su título, «Qué funciona» y las dos listas. */
function MetricsLoading() {
  const t = useAppT();
  const { showMoney } = useCustomerPermissions();
  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="follow-up-metrics-loading">
      <LoadingRegion>
        <FilterRowSkeleton />
      </LoadingRegion>
      <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard loading label={t("book.fu.metrics.contacted")} value="" icon="send" />
        <MetricCard loading label={t("book.fu.metrics.returned")} value="" icon="refresh" />
        <MetricCard loading label={t("book.fu.metrics.lift")} value="" icon="analytics" />
        {showMoney && <MetricCard loading label={t("book.fu.metrics.money")} value="" icon="award" />}
      </div>
      <LoadingRegion>
        <SkeletonTable rows={4} columns={5} avatar={false} toolbar={false} />
      </LoadingRegion>
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-2">
        <BarListSkeleton title={t("book.fu.metrics.byChannel")} description={t("book.fu.metrics.byChannelHint")} rows={2} />
        <BarListSkeleton title={t("book.fu.metrics.byOwner")} description={t("book.fu.metrics.byOwnerHint")} />
      </div>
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
          options={[{ value: ALL, label: t("book.fu.metrics.filter.allReasons") }, ...RECOVERY_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) }))]}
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
        <SingleSelect
          className="w-full sm:w-44"
          aria-label={t("book.fu.metrics.filter.channel")}
          value={filters.channel ?? ALL}
          onValueChange={(value) => setFilters({ channel: value === ALL ? null : (value as ResultChannel) })}
          options={[{ value: ALL, label: t("book.fu.metrics.filter.allChannels") }, ...RESULT_CHANNELS.map((channel) => ({ value: channel, label: t(CHANNEL_KEYS[channel]) }))]}
          data-testid="follow-up-metrics-channel"
        />
        {hasResultsFilters(shown) && (
          <Button variant="ghost" size="sm" onClick={() => setFilters({ reason: null, assignee: null, response: null, channel: null, from: null, to: null })} data-testid="follow-up-metrics-clear">
            {t("book.clearFilters")}
          </Button>
        )}
      </div>
      <FollowUpMetrics cases={cases} nameOf={nameOf} />
    </div>
  );
}
