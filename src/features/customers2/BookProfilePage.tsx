import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft, Ban, CalendarPlus, ExternalLink, HeartPulse } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot } from "@/components/app-shell";
import { EmptyState } from "@/components/feedback";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerCutsTab } from "@/features/customers/CustomerCutsTab";
import { CustomerNoteDrawer } from "@/features/customers/CustomerNoteDrawer";
import { useCustomerQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { BookLoyaltyTab, BookMessagesTab, BookSummaryTab } from "./BookProfileTabs";
import { BookVisitsTimeline } from "./BookVisitsTimeline";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "./bookShared";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery } from "./queries";
import type { BookDetail } from "./types";

/** Las cinco pestañas, en la URL (`?pestana=`), como en Clientes. */
const PROFILE_TABS = ["resumen", "visitas", "cortes", "fidelidad", "mensajes"] as const;
type ProfileTab = (typeof PROFILE_TABS)[number];
const TAB_PARAM = "pestana";
const TAB_KEYS: Readonly<Record<ProfileTab, AppMessageKey>> = { resumen: "book.tab.summary", visitas: "book.tab.visits", cortes: "book.tab.cuts", fidelidad: "book.tab.loyalty", mensajes: "book.tab.messages" };

/**
 * La ficha de «Clientes 2» (docs/CLIENTES_REDISENO.md §4.5, fase 1): la cabecera dice de un vistazo la
 * etapa, de quién es la relación, cómo va contra su ritmo y sus restricciones; debajo, su ritmo, su
 * relación visita a visita y cómo viene. El resto (cortes, pagos, fidelidad, mensajes) sigue en la ficha
 * actual mientras esta se termina.
 */
export function BookProfilePage() {
  const t = useAppT();
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const query = useBookClientQuery(id);
  return (
    <div className="space-y-4">
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, { label: t("book.title"), onClick: () => navigate("/clientes-2") }, query.data?.item.name ?? "…"]} />
      </ShellHeaderSlot>
      <QueryBoundary
        query={query}
        loading={
          <div className="space-y-4" data-testid="book-profile-loading">
            <Skeleton className="h-20 w-2/3" />
            <Skeleton className="h-72 w-full" />
          </div>
        }
        error={(error, retry) => (
          <EmptyState
            title={t("book.profile.notFound")}
            description={`${t("book.profile.notFoundHint")} ${describeError(error).description}`}
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate("/clientes-2")}>
                  <ArrowLeft /> {t("book.profile.back")}
                </Button>
                <Button onClick={retry}>{t("common.retry")}</Button>
              </div>
            }
          />
        )}
      >
        {(data) => <BookProfile detail={data} />}
      </QueryBoundary>
    </div>
  );
}

function BookProfile({ detail }: { detail: BookDetail }) {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const nameOf = useBarberNames(detail.barbers);
  const { item } = detail;
  const { state } = item;
  const blocked = item.restrictions.includes("blocked");
  const customer = useCustomerQuery(item.id);
  const [noting, setNoting] = React.useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get(TAB_PARAM);
  const tab: ProfileTab = PROFILE_TABS.find((id) => id === tabParam) ?? "resumen";
  const setTab = (next: ProfileTab) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "resumen") params.delete(TAB_PARAM);
        else params.set(TAB_PARAM, next);
        return params;
      },
      { replace: true }
    );
  const tabs = PROFILE_TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }));
  const tabProps = { detail, customer: customer.data, nameOf, showMoney: perms.showMoney, showContact: perms.showContact, formatMoney };

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="lg" />
            {item.name}
          </span>
        }
        description={perms.showContact ? `${maskPhone(item.phone)} · ${branchName(item.branchId)}` : branchName(item.branchId)}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/clientes/${item.id}`)}>
              <ExternalLink /> {t("book.action.legacy")}
            </Button>
            <Button size="sm" disabled={blocked} onClick={() => navigate(`/calendario?cliente=${item.id}`)}>
              <CalendarPlus /> {t("book.action.book")}
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-1.5" data-testid="book-profile-chips">
        <StageBadge stage={state.stage} />
        <RelationshipBadge row={item} nameOf={nameOf} />
        {state.condition && <ConditionBadge kind={state.condition.kind} />}
        <StateMarks row={item} nameOf={nameOf} withRestrictions={false} />
        <RestrictionBadges restrictions={item.restrictions} />
      </div>

      {blocked && (
        <Alert variant="destructive">
          <Ban />
          <AlertTitle>{t("customers.profile.blockedTitle")}</AlertTitle>
          <AlertDescription>{t("customers.profile.blockedHint")}</AlertDescription>
        </Alert>
      )}
      {perms.showContact && item.medicalNotes > 0 && (
        <Alert variant="warning">
          <HeartPulse />
          <AlertDescription>{t("book.peek.health")}</AlertDescription>
        </Alert>
      )}

      <ThemaTabs className="mb-0" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(next) => setTab(next as ProfileTab)} />

      {tab === "resumen" && <BookSummaryTab {...tabProps} canTag={perms.canEdit && perms.scope === "all"} onAddNote={() => setNoting(true)} onOpenCuts={() => setTab("cortes")} />}
      {tab === "visitas" && <BookVisitsTimeline visits={detail.visits} products={customer.data?.products ?? []} nameOf={nameOf} showMoney={perms.showMoney} formatMoney={formatMoney} />}
      {tab === "cortes" && <CustomerCutsTab customerId={item.id} />}
      {tab === "fidelidad" && <BookLoyaltyTab {...tabProps} />}
      {tab === "mensajes" && <BookMessagesTab {...tabProps} />}

      <CustomerNoteDrawer open={noting} onOpenChange={setNoting} customerId={item.id} customerName={item.name} />
    </>
  );
}
