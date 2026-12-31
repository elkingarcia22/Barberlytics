import { useSearchParams } from "react-router";
import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { FilterField, FilterSheetRow } from "./FilterSheetRow";
import { FilterPanelSelect } from "@/components/filters";
import { QueryBoundary } from "@/lib/query";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Button } from "@/components/ui/button";
import { BarListSkeleton } from "@/components/charts";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { useBranchId } from "@/features/team/teamUtils";
import { REASON_KEYS } from "./bookModel";
import { RECOVERY_REASONS } from "@/features/customers/engine";
import { useBarberNames } from "./bookStyle";
import { FollowUpMetrics, MetricsKpis } from "./FollowUpMetrics";
import { RETURN_CHARTS_GRID } from "./FollowUpReturnCharts";
import { QueueDateFilter } from "./FollowUpQueueFilters";
import { DESK } from "./followUpQueueModel";
import { RESULTS_PARAM, RESULT_CHANNELS, hasResultsFilters, matchesResultExceptStatus, parseResultsFilters, resultAssigneeOf, type ResultChannel, type ResultsFilters } from "./followUpResultsModel";

const CHANNEL_KEYS = { message: "book.fu.channel.message", call: "book.fu.channel.call" } as const satisfies Readonly<Record<ResultChannel, string>>;
import type { FollowUpResults } from "./followUpTypes";
import { MetricsFilterCard, MetricsFilterCardLoading } from "./retention/MetricsFilterCard";
import { useFollowUpResultsQuery, useFollowUpsQuery } from "./queries";

/** El valor de «todos» en los selects: sin filtro. */
const ALL = "all";

/**
 * La vista «Seguimiento» de Métricas: si el seguimiento trae de vuelta a los clientes, con qué y con quién. Lee los
 * mismos casos que la pestaña Seguimiento con los mismos filtros en la URL (fecha del contacto, motivo, responsable y canal),
 * así que un filtro puesto en Resultados se ve aquí y al revés. Quien la monta ya comprobó el permiso.
 */
export function FollowUpMetricsBoard({ menu }: { /** El selector de la vista: primero en la tarjeta de filtros o, en pantalla chica, en la fila de «Filtros». */ menu?: React.ReactNode }) {
  const results = useFollowUpResultsQuery(true);
  // Los nombres de los barberos salen de la cola, que ya los trae por sede.
  const queue = useFollowUpsQuery(useBranchId());
  const nameOf = useBarberNames(queue.data?.barbers ?? []);
  return (
    <QueryBoundary
      query={results}
      loading={<MetricsLoading menu={menu} />}
    >
      {(data) => <MetricsHome data={data} nameOf={nameOf} menu={menu} />}
    </QueryBoundary>
  );
}

/** Métricas del seguimiento mientras llegan los casos: filtros, las cuatro cifras con su título, «Qué funciona» y las dos listas. */
function MetricsLoading({ menu }: { menu?: React.ReactNode }) {
  const t = useAppT();
  const compact = useCompactViewport();
  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="follow-up-metrics-loading">
      {compact ? menu : <MetricsFilterCardLoading menu={menu} />}
      <MetricsKpis metrics={null} />
      <LoadingRegion>
        <SkeletonTable rows={4} columns={5} avatar={false} toolbar={false} />
      </LoadingRegion>
      <div className={RETURN_CHARTS_GRID}>
        <BarListSkeleton title={t("book.fu.metrics.byChannel")} description={t("book.fu.metrics.byChannelHint")} rows={2} />
        <BarListSkeleton title={t("book.fu.metrics.byOwner")} description={t("book.fu.metrics.byOwnerHint")} />
      </div>
    </div>
  );
}

function MetricsHome({ data, nameOf, menu }: { data: FollowUpResults; nameOf: (id: string | null) => string | null; menu?: React.ReactNode }) {
  const t = useAppT();
  const compact = useCompactViewport();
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
  const ownerOptions = owners.map((id) => ({ value: id, label: ownerLabel(id) })).sort((a, b) => a.label.localeCompare(b.label));
  const clear = () => setFilters({ reason: null, assignee: null, response: null, channel: null, from: null, to: null });
  const count = [filters.from ?? filters.to, filters.reason, filters.assignee, filters.channel].filter((value) => value !== null).length;

  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="follow-up-metrics-page">
      {/* Los filtros arriba, en una línea, con el mismo molde de las otras vistas: valen para todo lo de abajo. */}
      {compact ? (
        <FilterSheetRow leading={menu} count={count} onClear={clear} ariaLabel={t("book.met.filters.label")} testId="follow-up-metrics-filters">
          <FilterField label={t("book.res.filter.date")}>
            <QueueDateFilter from={filters.from} to={filters.to} placeholder={t("book.fu.filter.anyDate")} label={t("book.res.column.contact")} testId="follow-up-metrics-date" onChange={(from, to) => setFilters({ from, to })} />
          </FilterField>
          <FilterPanelSelect id="follow-up-metrics-reason" label={t("book.fu.metrics.filter.reason")} value={filters.reason} anyLabel={t("book.fu.metrics.filter.allReasons")} options={RECOVERY_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) }))} onChange={(value) => setFilters({ reason: value as ResultsFilters["reason"] })} />
          <FilterPanelSelect id="follow-up-metrics-owner" label={t("book.fu.metrics.filter.owner")} value={filters.assignee} anyLabel={t("book.fu.metrics.filter.allOwners")} options={ownerOptions} onChange={(value) => setFilters({ assignee: value })} />
          <FilterPanelSelect id="follow-up-metrics-channel" label={t("book.fu.metrics.filter.channel")} value={filters.channel} anyLabel={t("book.fu.metrics.filter.allChannels")} options={RESULT_CHANNELS.map((channel) => ({ value: channel, label: t(CHANNEL_KEYS[channel]) }))} onChange={(value) => setFilters({ channel: value as ResultChannel | null })} />
        </FilterSheetRow>
      ) : (
        <MetricsFilterCard
          menu={menu}
          testId="follow-up-metrics-filters"
          actions={
            hasResultsFilters(shown) && (
              <Button variant="ghost" size="sm" onClick={clear} data-testid="follow-up-metrics-clear">
                {t("calendar.filters.clear")}
              </Button>
            )
          }
        >
          <QueueDateFilter size="default" from={filters.from} to={filters.to} placeholder={t("book.res.filter.date")} label={t("book.res.column.contact")} testId="follow-up-metrics-date" onChange={(from, to) => setFilters({ from, to })} />
          <SingleSelect
            className="w-full min-w-0 shrink px-3 sm:w-52"
            aria-label={t("book.fu.metrics.filter.reason")}
            value={filters.reason ?? ALL}
            onValueChange={(value) => setFilters({ reason: value === ALL ? null : (value as ResultsFilters["reason"]) })}
            options={[{ value: ALL, label: t("book.fu.metrics.filter.allReasons") }, ...RECOVERY_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) }))]}
            data-testid="follow-up-metrics-reason"
          />
          <SingleSelect
            className="w-full min-w-0 shrink px-3 sm:w-52"
            aria-label={t("book.fu.metrics.filter.owner")}
            value={filters.assignee ?? ALL}
            onValueChange={(value) => setFilters({ assignee: value === ALL ? null : value })}
            options={[{ value: ALL, label: t("book.fu.metrics.filter.allOwners") }, ...ownerOptions]}
            data-testid="follow-up-metrics-owner"
          />
          <SingleSelect
            className="w-full min-w-0 shrink px-3 sm:w-44"
            aria-label={t("book.fu.metrics.filter.channel")}
            value={filters.channel ?? ALL}
            onValueChange={(value) => setFilters({ channel: value === ALL ? null : (value as ResultChannel) })}
            options={[{ value: ALL, label: t("book.fu.metrics.filter.allChannels") }, ...RESULT_CHANNELS.map((channel) => ({ value: channel, label: t(CHANNEL_KEYS[channel]) }))]}
            data-testid="follow-up-metrics-channel"
          />
        </MetricsFilterCard>
      )}
      <FollowUpMetrics cases={cases} nameOf={nameOf} />
    </div>
  );
}
