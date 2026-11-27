import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft, Ban, HeartPulse } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot } from "@/components/app-shell";
import { EmptyState } from "@/components/feedback";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { SegmentedControl } from "@/components/selection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useCustomerQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { BookProfileActions } from "./BookProfileActions";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery } from "./queries";
import { ProfileV2Content } from "./v2/ProfileV2";
import { FORMER_TABS, PROFILE_VERSIONS, tabsOf, type ProfileTab, type ProfileVersion } from "./v2/profileTabs";
import type { BookDetail } from "./types";

const TAB_PARAM = "pestana";
const VERSION_PARAM = "ficha";
const VERSION_KEYS: Readonly<Record<ProfileVersion, AppMessageKey>> = { juntas: "book.v2.version.together", repartidas: "book.v2.version.spread" };
const TAB_KEYS: Readonly<Record<ProfileTab, AppMessageKey>> = { "resumen-2": "book.tab.summary2", resumen: "book.tab.summary", visitas: "book.tab.visits", cortes: "book.tab.cuts", relacion: "book.v2.tab.relationship" };

/**
 * La ficha del cliente (docs/CLIENTES_REDISENO.md §4.5.1): por pestañas —resumen, visitas (con el recorrido), cortes,
 * fidelidad y contacto—, sin pestañas dentro de pestañas. Desde 2026-11-25 es la única (la «ficha actual»
 * que convivió con ella se retiró).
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
        {(data) => <BookProfile detail={data} />}
      </QueryBoundary>
    </div>
  );
}

/** La ficha con su cabecera, sus pestañas y la barra flotante de acciones. */
function BookProfile({ detail }: { detail: BookDetail }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const nameOf = useBarberNames(detail.barbers);
  const { item } = detail;
  const blocked = item.restrictions.includes("blocked");
  const customer = useCustomerQuery(item.id);
  const [noting, setNoting] = React.useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const version: ProfileVersion = PROFILE_VERSIONS.find((id) => id === searchParams.get(VERSION_PARAM)) ?? "juntas";
  const visibleTabs = tabsOf(version);
  // Abre siempre en el Resumen, en las dos versiones: su momento y lo que toca es lo primero que se busca.
  const defaultTab: ProfileTab = "resumen";
  const tabParam = searchParams.get(TAB_PARAM);
  const tab: ProfileTab = visibleTabs.find((id) => id === tabParam) ?? (tabParam ? FORMER_TABS[tabParam] : undefined) ?? defaultTab;
  const patchParams = (patch: (params: URLSearchParams) => void) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        patch(params);
        return params;
      },
      { replace: true }
    );
  const setTab = (next: ProfileTab) => patchParams((params) => (next === defaultTab ? params.delete(TAB_PARAM) : params.set(TAB_PARAM, next)));
  // Al cambiar de versión se vuelve a su primera pestaña: la que estaba abierta puede no existir en la otra.
  const setVersion = (next: ProfileVersion) =>
    patchParams((params) => {
      params.delete(TAB_PARAM);
      if (next === "juntas") params.delete(VERSION_PARAM);
      else params.set(VERSION_PARAM, next);
    });
  const tabs = visibleTabs.map((id) => ({ id, label: t(TAB_KEYS[id]) }));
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
      />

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

      {/* Las pestañas y, a su derecha, la versión de la ficha: las cifras juntas en «Resumen 2» o repartidas por pestaña. */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-1 min-w-0 overflow-x-auto px-1 pb-1 md:flex-1">
          <ThemaTabs className="mb-0 w-max" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(next) => setTab(next as ProfileTab)} />
        </div>
        <SegmentedControl
          size="sm"
          className="w-auto shrink-0 self-start md:self-auto"
          ariaLabel={t("book.v2.version.label")}
          value={version}
          onChange={(next) => setVersion(next as ProfileVersion)}
          options={PROFILE_VERSIONS.map((id) => ({ value: id, label: t(VERSION_KEYS[id]) }))}
        />
      </div>

      <ProfileV2Content tab={tab} metricsInTabs={version === "repartidas"} {...tabProps} canTag={perms.canEdit && perms.scope === "all"} onAddNote={() => setNoting(true)} />

      {/* Las acciones (agendar, escribirle, anotar, editar, bloquear, borrar) van en la barra flotante, como en Clientes. */}
      {customer.data && <BookProfileActions customer={customer.data} noting={noting} onNotingChange={setNoting} />}
    </>
  );
}
