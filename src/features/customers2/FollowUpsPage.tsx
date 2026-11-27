import * as React from "react";
import { Customers2Header } from "./Customers2Header";
import { useSearchParams } from "react-router";
import { Info } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { ThemaTabs } from "@/components/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useBranchId } from "@/features/team/teamUtils";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useBarberNames } from "./bookStyle";
import { FollowUpCaseDrawer } from "./FollowUpCaseDrawer";
import { FollowUpQueue } from "./FollowUpQueue";
import { FollowUpResults } from "./FollowUpResults";
import { FollowUpReviewDrawer } from "./FollowUpReviewDrawer";
import { FollowUpRulesDrawer } from "./FollowUpRulesDrawer";
import type { FollowUpResults as Results, FollowUpsResponse, QueueItem } from "./followUpTypes";
import { useFollowUpResultsQuery, useFollowUpsQuery } from "./queries";

const VIEW_PARAM = "vista";
/** `?caso=<id>`: el panel del cliente abierto, para compartirlo o volver a él. */
const CASE_PARAM = "caso";
const EMPTY_RESULTS: Results = { windowDays: 14, cases: [] };

/**
 * Seguimiento de «Clientes 2» (docs/SEGUIMIENTO_REDISENO.md): un caso por cliente y dos vistas de las mismas
 * personas. «Por hacer» es quien pasó su ventana sin cita; «Resultados», lo que pasó con cada uno después del
 * contacto. Cada cliente abre su panel con el siguiente paso, lo que se habló y las acciones de su punto.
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
      <Customers2Header tab="followUps" description={perms.scope === "own" ? t("book.fu.descriptionBarber") : t("book.fu.description")} />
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
  const [rulesOpen, setRulesOpen] = React.useState(false);
  const resultData = results.data ?? EMPTY_RESULTS;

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
  const view = searchParams.get(VIEW_PARAM) === "resultados" ? "resultados" : "hoy";
  const openId = searchParams.get(CASE_PARAM);
  const openItem = openId ? (data.items.find((item) => item.clientId === openId) ?? null) : null;
  const openLatest = openId ? (resultData.cases.find((item) => item.clientId === openId) ?? null) : null;
  const known = openId !== null && (openItem !== null || openLatest !== null || results.isPending);
  const blocked = reviewing !== null || rulesOpen || known;
  const todo = data.items.filter((item) => item.pausedUntil === null).length;
  const waiting = resultData.cases.filter((item) => item.status === "waiting" && !item.heldOut).length;

  /* Las pestañas van en la cabecera de la tabla de cada vista: así no se mueven al cambiar de una a otra. */
  const viewTabs = (
    <ThemaTabs
      className="mb-0 w-auto shrink-0"
      variant="view"
      fitContent
      tabs={[
        { id: "hoy", label: t("book.fu.tab.today"), badge: todo },
        { id: "resultados", label: t("book.fu.tab.results"), badge: waiting },
      ]}
      activeTabId={view}
      onTabChange={(next) => setParam(VIEW_PARAM, next === "resultados" ? next : null)}
    />
  );

  return (
    <div className="flex min-w-0 flex-col">

      {!data.canApprove && (
        <Alert variant="info" className="mb-section">
          <Info />
          <AlertDescription>{t("book.fu.readonly")}</AlertDescription>
        </Alert>
      )}

      {view === "resultados" ? (
        <QueryBoundary
          query={results}
          loading={
            <div className="flex flex-col gap-stack">
              {viewTabs}
              <Skeleton className="h-72 w-full rounded-2xl" />
            </div>
          }
        >
          {(found) => <FollowUpResults data={found} showSummary={perms.scope === "all"} onOpen={(id) => setParam(CASE_PARAM, id)} blocked={blocked} viewTabs={viewTabs} />}
        </QueryBoundary>
      ) : (
        <FollowUpQueue data={data} nameOf={nameOf} onOpen={(id) => setParam(CASE_PARAM, id)} onWrite={setReviewing} onRules={() => setRulesOpen(true)} blocked={blocked} viewTabs={viewTabs} />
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
      {rulesOpen && <FollowUpRulesDrawer open onOpenChange={setRulesOpen} rules={data.rules} />}
    </div>
  );
}
