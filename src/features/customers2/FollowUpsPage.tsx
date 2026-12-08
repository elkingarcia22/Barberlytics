import * as React from "react";
import { Customers2Header } from "./Customers2Header";
import { useSearchParams } from "react-router";
import { Info, Zap } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { DataListViews } from "@/components/blocks";
import { useBranchId } from "@/features/team/teamUtils";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useBarberNames } from "./bookStyle";
import { FollowUpCaseDrawer } from "./FollowUpCaseDrawer";
import { FollowUpQueue, PAUSED_PARAM } from "./FollowUpQueue";
import { QUEUE_PARAM } from "./followUpQueueModel";
import { FollowUpMetrics } from "./FollowUpMetrics";
import { FollowUpResults } from "./FollowUpResults";
import { FollowUpReviewDrawer } from "./FollowUpReviewDrawer";
import type { FollowUpViewProps } from "./followUpShared";
import type { FollowUpResults as Results, FollowUpsResponse, QueueItem } from "./followUpTypes";
import { useFollowUpResultsQuery, useFollowUpsQuery } from "./queries";

const VIEW_PARAM = "vista";
/** `?vista=por-hacer`: la cola. Sin él se abre en Resultados, que es lo primero que mira el dueño (reunión del 2026-12-01). */
const QUEUE_VIEW = "por-hacer";
/** Un enlace que ya filtra la cola (`?motivo=late`, `?responsable=…`, `?pausados=1`) abre la cola aunque no diga la vista. */
const QUEUE_ONLY_PARAMS: readonly string[] = [...Object.values(QUEUE_PARAM), PAUSED_PARAM];
/** `?caso=<id>`: el panel del cliente abierto, para compartirlo o volver a él. */
const CASE_PARAM = "caso";
/** `?vista=metricas`: las cifras del seguimiento, la tercera vista de la tabla (como la pestaña de la ficha del cliente). */
const METRICS_VIEW = "metricas";
const EMPTY_RESULTS: Results = { windowDays: 14, cases: [] };

/**
 * Seguimiento de «Clientes 2» (docs/SEGUIMIENTO_REDISENO.md): un caso por cliente y dos vistas de las mismas
 * personas. «Resultados» va primero (lo que pasó con cada uno después del contacto); «Por hacer» es quien pasó su
 * ventana sin cita. Cada cliente abre su panel con el siguiente paso, lo que se habló y las acciones de su punto.
 * Escribir es del dueño o el administrador; recepción y el barbero llaman, agendan, pausan y anotan respuestas;
 * el barbero ve solo lo suyo y nunca dinero.
 */
export function FollowUpsPage() {
  const t = useAppT();
  const branchId = useBranchId();
  const query = useFollowUpsQuery(branchId);
  const perms = useCustomerPermissions();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Customers2Header tab="followUps" description={perms.scope === "own" ? t("book.fu.descriptionBarber") : t("book.fu.description")} ownsRulesAction />
      <QueryBoundary
        query={query}
        loading={
          <div className="space-y-section" data-testid="follow-ups-loading">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        }
      >
        {(data) => <FollowUpsHome data={data} />}
      </QueryBoundary>
    </div>
  );
}

function FollowUpsHome({ data }: { data: FollowUpsResponse }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const nameOf = useBarberNames(data.barbers);
  const results = useFollowUpResultsQuery();
  const [searchParams, setSearchParams] = useSearchParams();
  const [reviewing, setReviewing] = React.useState<readonly QueueItem[] | null>(null);
  const resultData = results.data ?? EMPTY_RESULTS;
  // Las cifras son de quien gestiona: el barbero ve sus casos, sin la vista de métricas.
  const canSeeMetrics = perms.scope === "all";

  const setParam = (key: string, value: string | null) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (value === null) params.delete(key);
        else params.set(key, value);
        return params;
      },
      { replace: true },
    );
  const view = canSeeMetrics && searchParams.get(VIEW_PARAM) === METRICS_VIEW ? "metricas" : searchParams.get(VIEW_PARAM) === QUEUE_VIEW || QUEUE_ONLY_PARAMS.some((key) => searchParams.has(key)) ? "hoy" : "resultados";
  const openId = searchParams.get(CASE_PARAM);
  const openItem = openId ? (data.items.find((item) => item.clientId === openId) ?? null) : null;
  const openLatest = openId ? (resultData.cases.find((item) => item.clientId === openId) ?? null) : null;
  const known = openId !== null && (openItem !== null || openLatest !== null || results.isPending);
  const blocked = reviewing !== null || known;
  const todo = data.items.filter((item) => item.pausedUntil === null).length;
  const waiting = resultData.cases.filter((item) => item.status === "waiting" && !item.heldOut).length;

  /* Las vistas van en la cabecera de la tabla de cada una, entre el buscador y los filtros. */
  const viewProps: FollowUpViewProps = {
    views: [
      { id: "resultados", label: t("book.fu.tab.results"), count: waiting },
      { id: "hoy", label: t("book.fu.tab.today"), count: todo },
      ...(canSeeMetrics ? [{ id: "metricas", label: t("book.fu.panel.metrics") }] : []),
    ],
    view,
    onViewChange: (next) => setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "hoy") params.set(VIEW_PARAM, QUEUE_VIEW);
        else if (next === "metricas") {
          params.set(VIEW_PARAM, METRICS_VIEW);
          for (const key of QUEUE_ONLY_PARAMS) params.delete(key);
        } else {
          params.delete(VIEW_PARAM);
          for (const key of QUEUE_ONLY_PARAMS) params.delete(key);
        }
        return params;
      },
      { replace: true },
    ),
    viewsLabel: t("book.fu.title"),
  };

  return (
    <div className="flex min-w-0 flex-col">

      {data.autoToday > 0 && (
        <p className="mb-3 flex items-center gap-2 text-sm text-text-secondary" data-testid="follow-up-auto-today">
          <Zap className="size-4 text-primary" aria-hidden /> {t("book.fu.autoToday", { count: data.autoToday })}
        </p>
      )}
      {!data.canApprove && (
        <Alert variant="info" className="mb-section">
          <Info />
          <AlertDescription>{t("book.fu.readonly")}</AlertDescription>
        </Alert>
      )}

      {view === "metricas" ? (
        <section aria-label={t("book.fu.panel.metrics")} className="flex flex-col gap-stack">
          {/* La misma cabecera que la tabla: el título y las vistas, con «Métricas» marcada. */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-text-primary">{t("book.fu.tableTitle")}</h2>
            <DataListViews views={viewProps.views} value={viewProps.view} onChange={viewProps.onViewChange} label={viewProps.viewsLabel} />
          </div>
          <QueryBoundary query={results} loading={<Skeleton className="h-72 w-full rounded-2xl" />}>
            {(found) => <FollowUpMetrics cases={found.cases} nameOf={nameOf} />}
          </QueryBoundary>
        </section>
      ) : view === "resultados" ? (
        <QueryBoundary
          query={results}
          loading={<Skeleton className="h-72 w-full rounded-2xl" />}
        >
          {(found) => <FollowUpResults data={found} showSummary={perms.scope === "all"} onOpen={(id) => setParam(CASE_PARAM, id)} blocked={blocked} viewProps={viewProps} />}
        </QueryBoundary>
      ) : (
        <FollowUpQueue data={data} nameOf={nameOf} onOpen={(id) => setParam(CASE_PARAM, id)} onWrite={setReviewing} blocked={blocked} viewProps={viewProps} />
      )}

      <FollowUpCaseDrawer
        clientId={known ? openId : null}
        item={openItem}
        latest={openLatest}
        canWrite={data.canApprove}
        nameOf={nameOf}
        onWrite={(item) => setReviewing([item])}
        onClose={() => setParam(CASE_PARAM, null)}
      />
      <FollowUpReviewDrawer items={reviewing} data={data} nameOf={nameOf} onClose={() => setReviewing(null)} onApproved={() => setReviewing(null)} />
    </div>
  );
}
