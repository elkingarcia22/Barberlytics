import * as React from "react";
import { Customers2Shell } from "./Customers2Shell";
import { useSearchParams } from "react-router";
import { Info } from "@/icons/glyphs/Info";
import { Zap } from "@/icons/glyphs/Zap";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { SegmentedControl } from "@/components/selection";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingRegion, SkeletonAttentionCenter, SkeletonTable } from "@/components/feedback";
import { useBranchId } from "@/features/team/teamUtils";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useBarberNames } from "./bookStyle";
import { FollowUpCaseDrawer } from "./FollowUpCaseDrawer";
import { FollowUpNumbers, FollowUpOverview } from "./FollowUpOverview";
import { FollowUpQueue, PAUSED_PARAM } from "./FollowUpQueue";
import { QUEUE_PARAM } from "./followUpQueueModel";
import { FollowUpResults } from "./FollowUpResults";
import { FollowUpReviewDrawer } from "./FollowUpReviewDrawer";
import type { FollowUpViewProps } from "./followUpShared";
import type { FollowUpResults as Results, FollowUpsResponse, QueueItem } from "./followUpTypes";
import type { FollowUpScope } from "@/features/customers/engine";
import { useFollowUpResultsQuery, useFollowUpsQuery } from "./queries";
import { useUrlState } from "@/lib/useUrlState";

const VIEW_PARAM = "vista";
/**
 * `?vista=por-hacer` o `?vista=resultados`. Sin él, el dueño y el administrador abren en Resultados, que es lo primero
 * que miran (reunión del 2026-12-01); recepción y el barbero, en «Por hacer», que es su trabajo del día.
 */
const QUEUE_VIEW = "por-hacer";
const RESULTS_VIEW = "resultados";
/** Un enlace que ya filtra la cola (`?motivo=late`, `?responsable=…`, `?pausados=1`) abre la cola aunque no diga la vista. */
const QUEUE_ONLY_PARAMS: readonly string[] = [...Object.values(QUEUE_PARAM), PAUSED_PARAM];
/** `?caso=<id>`: el panel del cliente abierto, para compartirlo o volver a él. */
const CASE_PARAM = "caso";
const EMPTY_RESULTS: Results = { windowDays: 14, cases: [] };

/**
 * Seguimiento de «Clientes 2» (docs/SEGUIMIENTO_REDISENO.md): un caso por cliente y dos vistas. «Resultados» es
 * lo que pasó con cada uno después del contacto; «Por hacer», lo que pide a una persona (aprobar mensajes, llamar,
 * volver a llamar, agendar). Cada cliente abre su panel con el siguiente paso, lo que se habló y las acciones de su punto.
 * Escribir es del dueño o el administrador; recepción y el barbero llaman, agendan, pausan y anotan respuestas;
 * el barbero ve solo lo suyo y nunca dinero.
 */
export function FollowUpsPage() {
  const t = useAppT();
  const branchId = useBranchId();
  const query = useFollowUpsQuery(branchId);
  const perms = useCustomerPermissions();
  return (
    <Customers2Shell tab="followUps" description={perms.scope === "own" ? t("book.fu.descriptionBarber") : t("book.fu.description")} ownsRulesAction>
      <QueryBoundary
        query={query}
        loading={<FollowUpWorkspaceSkeleton testId="follow-ups-loading" />}
      >
        {(data) => <FollowUpWorkspace data={data} />}
      </QueryBoundary>
    </Customers2Shell>
  );
}

/** Las filas de skeleton de la tabla de casos: lo que cabe a la vista, no la página entera. */
const TABLE_SKELETON_ROWS = 8;

/**
 * Seguimiento (y Momentos) mientras llegan los casos: las cifras para quien ve todo, «Por atender» cerrado y la tabla.
 * Cada bloque con su propia silueta, en el orden de la pantalla.
 */
export function FollowUpWorkspaceSkeleton({ testId }: { testId?: string }) {
  const perms = useCustomerPermissions();
  return (
    <div className="flex min-w-0 flex-col" data-testid={testId}>
      {perms.scope === "all" && <FollowUpNumbers results={null} />}
      <SkeletonAttentionCenter className="mb-section" />
      <LoadingRegion>
        <SkeletonTable rows={TABLE_SKELETON_ROWS} columns={5} />
      </LoadingRegion>
    </div>
  );
}

interface FollowUpWorkspaceProps {
  data: FollowUpsResponse;
  /** Qué casos: los de recuperar (Seguimiento, por defecto) o los de los momentos (Fidelización › Momentos). */
  scope?: Exclude<FollowUpScope, "all">;
  /** El título de la tabla; sin él, «Clientes en seguimiento». */
  tableTitle?: string;
  /** La acción de la pantalla en la barra; sin ella, «Reglas del seguimiento». */
  screenAction?: FollowUpViewProps["screenAction"];
  /** El nombre de «Por atender»; sin él, el del seguimiento. */
  attentionLabel?: string;
}

/**
 * Las dos vistas de los casos —Resultados y Por hacer— con el panel de cada cliente y la revisión antes de escribir.
 * Seguimiento y Fidelización › Momentos tienen la misma pantalla: tres cifras arriba, «Por atender» y la tabla; cada uno con
 * sus casos, sus cifras y su acción en la barra.
 */
export function FollowUpWorkspace({ data, scope = "recovery", tableTitle, screenAction, attentionLabel }: FollowUpWorkspaceProps) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const nameOf = useBarberNames(data.barbers);
  const results = useFollowUpResultsQuery(true, scope);
  const recovery = scope === "recovery";
  const { formatNumber } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  const [reviewing, setReviewing] = React.useState<readonly QueueItem[] | null>(null);
  const resultData = results.data ?? EMPTY_RESULTS;

  const { set: setParam } = useUrlState();
  const asked = searchParams.get(VIEW_PARAM);
  const defaultView = data.canApprove ? "resultados" : "hoy";
  const view = asked === QUEUE_VIEW || QUEUE_ONLY_PARAMS.some((key) => searchParams.has(key)) ? "hoy" : asked === RESULTS_VIEW ? "resultados" : defaultView;
  const openId = searchParams.get(CASE_PARAM);
  /* Volver a llamar o agendar es un seguimiento en curso: su panel se abre en el punto del caso, no como cola. */
  const queued = openId ? (data.items.find((item) => item.clientId === openId) ?? null) : null;
  const openItem = queued && (queued.task === "write" || queued.task === "call") ? queued : null;
  const openLatest = openId ? (resultData.cases.find((item) => item.clientId === openId) ?? null) : null;
  const known = openId !== null && (queued !== null || openLatest !== null || results.isPending);
  const blocked = reviewing !== null || known;
  /* Lo que pide a quien mira: los mensajes por aprobar solo cuentan para quien escribe. */
  const todo = data.items.filter((item) => item.pausedUntil === null && (data.canApprove || item.task !== "write")).length;
  const waiting = resultData.cases.filter((item) => item.status === "waiting" && !item.heldOut).length;

  const compact = useCompactViewport();
  const views = [
    { id: "resultados", label: t("book.fu.tab.results"), count: results.isPending ? undefined : waiting },
    { id: "hoy", label: t("book.fu.tab.today"), count: todo },
  ];
  const onViewChange = (next: string) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "hoy") params.set(VIEW_PARAM, QUEUE_VIEW);
        else {
          params.set(VIEW_PARAM, RESULTS_VIEW);
          for (const key of QUEUE_ONLY_PARAMS) params.delete(key);
        }
        return params;
      },
      { replace: true },
    );
  /* Las vistas van en la cabecera de la tabla de cada una, entre el buscador y los filtros; en pantalla chica, a la vista sobre la lista. */
  const viewProps: FollowUpViewProps = {
    views: compact ? [] : views,
    view,
    onViewChange,
    viewsLabel: tableTitle ?? t("book.fu.title"),
    tableTitle,
    screenAction,
  };

  return (
    <div className="flex min-w-0 flex-col">

      {recovery && data.autoToday > 0 && (
        <p className="mb-3 flex items-center gap-2 text-sm text-text-secondary" data-testid="follow-up-auto-today">
          <Zap className="size-4 text-primary" aria-hidden /> {t("book.fu.autoToday", { count: data.autoToday })}
        </p>
      )}
      {!data.canApprove && (
        <Alert variant="info" className="mb-section max-lg:order-last">
          <Info />
          <AlertDescription>{t("book.fu.readonly")}</AlertDescription>
        </Alert>
      )}

      <FollowUpOverview
        data={data}
        results={resultData}
        attentionLabel={attentionLabel}
        showNumbers={perms.scope === "all" && results.data !== undefined}
        numbersPending={perms.scope === "all" && results.isPending}
        onOpen={(id) => setParam(CASE_PARAM, id)}
        onWrite={setReviewing}
        onTask={(task) => setSearchParams(
          (current) => {
            const params = new URLSearchParams(current);
            params.set(VIEW_PARAM, QUEUE_VIEW);
            params.set(QUEUE_PARAM.task, task);
            return params;
          },
          { replace: true },
        )}
      />

      {compact && (
        <SegmentedControl
          fullWidth
          className="mb-stack max-lg:mb-section"
          ariaLabel={viewProps.viewsLabel}
          value={view}
          onChange={onViewChange}
          options={views.map((item) => ({ value: item.id, label: item.count === undefined ? item.label : `${item.label} · ${formatNumber(item.count)}` }))}
        />
      )}

      {view === "resultados" ? (
        <QueryBoundary
          query={results}
          loading={
            <LoadingRegion>
              <SkeletonTable rows={TABLE_SKELETON_ROWS} columns={5} />
            </LoadingRegion>
          }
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
        scope={recovery ? "recovery" : "moments"}
      />
      <FollowUpReviewDrawer items={reviewing} data={data} nameOf={nameOf} onClose={() => setReviewing(null)} onApproved={() => setReviewing(null)} />
    </div>
  );
}
