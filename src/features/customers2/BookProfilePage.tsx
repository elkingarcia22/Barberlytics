import * as React from "react";
import { createPortal } from "react-dom";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft, Ban, HeartPulse } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot } from "@/components/app-shell";
import { EmptyState } from "@/components/feedback";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RecordModal } from "@/components/overlays";
import { useActionsPlacement } from "@/components/action-rail";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerCutsTab } from "@/features/customers/CustomerCutsTab";
import { useCustomerQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { CustomerConductAlert } from "@/features/customers/CustomerOverview";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { BookProfileActions } from "./BookProfileActions";
import { BookLoyaltyTab, BookMessagesTab, BookSummaryTab } from "./BookProfileTabs";
import { BookVisitsTimeline } from "./BookVisitsTimeline";
import { BookProfileFacts } from "./BookProfileFacts";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery } from "./queries";
import { ProfileV2Content } from "./v2/ProfileV2";
import { TABS_BY_VERSION, useProfileVersion, type ProfileTab, type ProfileVersion } from "./v2/profileVersion";
import { SegmentedControl } from "@/components/selection";
import type { BookDetail } from "./types";

const TAB_PARAM = "pestana";
const TAB_KEYS: Readonly<Record<ProfileTab, AppMessageKey>> = { resumen: "book.tab.summary", recorrido: "book.v2.tab.journey", visitas: "book.tab.visits", cortes: "book.tab.cuts", fidelidad: "book.tab.loyalty", mensajes: "book.tab.messages", contacto: "book.v2.tab.contact", notas: "book.v2.tab.notes" };
/** En la ficha nueva, «Visitas» trae también los cortes. */
const V2_TAB_KEYS: Partial<Record<ProfileTab, AppMessageKey>> = { visitas: "book.v2.tab.visits" };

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
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, { label: t("book.title"), onClick: () => navigate("/clientes") }, query.data?.item.name ?? "…"]} />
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
                <Button variant="outline" onClick={() => navigate("/clientes")}>
                  <ArrowLeft /> {t("book.profile.back")}
                </Button>
                <Button onClick={retry}>{t("common.retry")}</Button>
              </div>
            }
          />
        )}
      >
        {(data) => <BookProfile detail={data} variant="page" />}
      </QueryBoundary>
    </div>
  );
}

/** `page`: la ficha con su cabecera y la barra flotante. `modal`: el título lo pone el modal y las acciones van arriba. */
function BookProfile({ detail, variant, actionsSlot = null }: { detail: BookDetail; variant: "page" | "modal"; /** En el modal, el hueco de su cabecera donde van las acciones. */ actionsSlot?: HTMLElement | null }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const nameOf = useBarberNames(detail.barbers);
  const { item } = detail;
  const blocked = item.restrictions.includes("blocked");
  const customer = useCustomerQuery(item.id);
  const [placement] = useActionsPlacement();
  const [noting, setNoting] = React.useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get(TAB_PARAM);
  const [version, setVersion] = useProfileVersion();
  const isV2 = version === "nueva";
  const tabIds: readonly ProfileTab[] = TABS_BY_VERSION[version];
  const tab: ProfileTab = tabIds.find((id) => id === tabParam) ?? "resumen";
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
  const tabs = tabIds.map((id) => ({ id, label: t((isV2 ? V2_TAB_KEYS[id] : undefined) ?? TAB_KEYS[id]) }));
  const tabProps = { detail, customer: customer.data, nameOf, showMoney: perms.showMoney, showContact: perms.showContact, formatMoney };

  return (
    <>
      {variant === "page" && (
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="lg" />
            {item.name}
          </span>
        }
        description={perms.showContact ? `${maskPhone(item.phone)} · ${branchName(item.branchId)}` : branchName(item.branchId)}
      />
      )}

      {/* La ficha nueva cuenta lo mismo en «Su momento», dentro del resumen. */}
      {!isV2 && <BookProfileFacts row={item} nameOf={nameOf} />}
      {/* En el modal, las acciones siguen la preferencia de cada quien: la barra flotante (anclada abajo del modal) o la cabecera. */}
      {variant === "modal" && customer.data && placement === "rail" && <BookProfileActions customer={customer.data} noting={noting} onNotingChange={setNoting} />}
      {variant === "modal" && customer.data && placement === "inline" && actionsSlot && createPortal(<BookProfileActions customer={customer.data} noting={noting} onNotingChange={setNoting} placement="inline" />, actionsSlot)}

      {blocked && (
        <Alert variant="destructive">
          <Ban />
          <AlertTitle>{t("customers.profile.blockedTitle")}</AlertTitle>
          <AlertDescription>{t("customers.profile.blockedHint")}</AlertDescription>
        </Alert>
      )}
      {customer.data && <CustomerConductAlert customer={customer.data} />}
      {perms.showContact && item.medicalNotes > 0 && (
        <Alert variant="warning">
          <HeartPulse />
          <AlertDescription>{t("book.peek.health")}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <ThemaTabs className="mb-0" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(next) => setTab(next as ProfileTab)} />
        <SegmentedControl
          size="sm"
          ariaLabel={t("book.v2.version.label")}
          value={version}
          onChange={(next) => setVersion(next as ProfileVersion)}
          options={[
            { value: "actual", label: t("book.v2.version.current") },
            { value: "nueva", label: t("book.v2.version.new") },
          ]}
        />
      </div>

      {isV2 ? (
        <ProfileV2Content tab={tab} {...tabProps} canTag={perms.canEdit && perms.scope === "all"} onAddNote={() => setNoting(true)} onOpenCuts={() => setTab("visitas")} />
      ) : (
        <>
          {tab === "resumen" && <BookSummaryTab {...tabProps} canTag={perms.canEdit && perms.scope === "all"} onAddNote={() => setNoting(true)} onOpenCuts={() => setTab("cortes")} />}
          {tab === "visitas" && <BookVisitsTimeline visits={detail.visits} products={customer.data?.products ?? []} nameOf={nameOf} showMoney={perms.showMoney} formatMoney={formatMoney} />}
          {tab === "cortes" && <CustomerCutsTab customerId={item.id} />}
          {tab === "fidelidad" && <BookLoyaltyTab {...tabProps} />}
          {tab === "mensajes" && <BookMessagesTab {...tabProps} />}
        </>
      )}

      {/* Las acciones (agendar, escribirle, anotar, editar, bloquear, borrar) van en la barra flotante, como en Clientes. */}
      {variant === "page" && customer.data && <BookProfileActions customer={customer.data} noting={noting} onNotingChange={setNoting} />}
    </>
  );
}

export interface BookProfileModalProps {
  /** Los clientes en el orden de la lista (con sus filtros y su orden): las flechas los recorren. */
  ids: readonly string[];
  /** El cliente abierto, o `null` con el modal cerrado. */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
}

/**
 * La ficha completa de un cliente en un `RecordModal` sobre la lista: las mismas cinco pestañas y acciones que la página
 * `/clientes/:id`; las flechas (o ← →) pasan al cliente anterior o siguiente de la lista tal como se ve.
 */
export function BookProfileModal({ ids, openId, onOpenChange }: BookProfileModalProps) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const query = useBookClientQuery(openId ?? "");
  const item = query.data?.item;
  const [actionsSlot, setActionsSlot] = React.useState<HTMLElement | null>(null);
  return (
    <RecordModal
      ids={ids}
      openId={openId}
      onOpenChange={onOpenChange}
      title={item?.name ?? t("book.profile.loading")}
      titleLeading={item && <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="lg" />}
      description={item ? (perms.showContact ? `${maskPhone(item.phone)} · ${branchName(item.branchId)}` : branchName(item.branchId)) : undefined}
      prevLabel={t("book.profile.prev")}
      nextLabel={t("book.profile.next")}
      actions={<div ref={setActionsSlot} className="flex flex-wrap items-center gap-2 empty:hidden md:justify-end" data-testid="book-profile-actions" />}
    >
      <div className="space-y-4" data-testid="book-profile-modal">
        <QueryBoundary
          query={query}
          loading={
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-72 w-full" />
            </div>
          }
        >
          {(data) => <BookProfile key={data.item.id} detail={data} variant="modal" actionsSlot={actionsSlot} />}
        </QueryBoundary>
      </div>
    </RecordModal>
  );
}
