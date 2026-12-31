import { SECTION_JUMP_EVENT } from "./v2/profileActionsModel";
import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import type { NoteKind } from "@/features/calendar/types";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { Ban } from "@/icons/glyphs/Ban";
import { HeartPulse } from "@/icons/glyphs/HeartPulse";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot } from "@/components/app-shell";
import { EmptyState, LoadingRegion, SkeletonDetail } from "@/components/feedback";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/utility";
import { FollowUpRulesHost } from "./FollowUpRules";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useCustomerQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { BookProfileActions } from "./BookProfileActions";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery } from "./queries";
import { ConductReportDrawer } from "./v2/ConductReportDrawer";
import { ProfileV2Content } from "./v2/ProfileV2";
import { ProfileActionsProvider } from "./v2/profileActions";
import { PROFILE_SECTIONS, type ProfileActions, type ProfileSection, type VisitsIntent } from "./v2/profileActionsModel";
import { FORMER_TABS, PROFILE_TABS, PROFILE_TAB_KEYS, type ProfileTab } from "./v2/profileTabs";
import type { BookDetail } from "./types";

const TAB_PARAM = "pestana";

/**
 * La ficha del cliente (docs/CLIENTES_REDISENO.md §4.5.1): por pestañas —resumen (lo que pide actuar ya), métricas (con todas las cifras), perfil,
 * visitas (con el recorrido), fórmulas, fidelidad y contacto—, sin pestañas dentro de pestañas. Desde 2026-11-25 es la única (la «ficha actual»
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
        <Breadcrumbs items={[{ label: t("book.title"), onClick: () => navigate("/clientes/lista") }, query.data?.item.name ?? "…"]} />
      </ShellHeaderSlot>
      <QueryBoundary
        query={query}
        loading={
          <LoadingRegion data-testid="book-profile-loading">
            <SkeletonDetail />
          </LoadingRegion>
        }
        error={(error, retry) => (
          <EmptyState
            title={t("book.profile.notFound")}
            description={`${t("book.profile.notFoundHint")} ${describeError(error).description}`}
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate("/clientes/lista")}>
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
  const navigate = useNavigate();
  const t = useAppT();
  const { formatDate } = useLocale();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const nameOf = useBarberNames(detail.barbers);
  const { item } = detail;
  const blocked = item.restrictions.includes("blocked");
  const customer = useCustomerQuery(item.id);
  const [noting, setNoting] = React.useState(false);
  /* Editar sus datos se abre desde la barra o desde «Datos y contacto» del Perfil: es el mismo panel. */
  const [editing, setEditing] = React.useState(false);
  const [noteKind, setNoteKind] = React.useState<NoteKind>("note");
  const [reporting, setReporting] = React.useState(false);
  const [writing, setWriting] = React.useState(false);
  /* Anotar una fórmula desde otra pestaña: cada pedido vuelve a montar Fórmulas con su panel abierto. */
  const [formulaRequest, setFormulaRequest] = React.useState(0);
  /* Abrir Visitas en una vista concreta: cada pedido la vuelve a montar con ella. */
  const [visits, setVisits] = React.useState<{ request: number; intent: VisitsIntent | null }>({ request: 0, intent: null });
  /* La sección a la que bajar después de cambiar de pestaña («Ver historial» de la actitud). */
  const [section, setSection] = React.useState<ProfileSection | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  // Abre siempre en el Resumen: lo que pide actuar ya es lo primero que se busca.
  const defaultTab: ProfileTab = "resumen";
  const tabParam = searchParams.get(TAB_PARAM);
  const tab: ProfileTab = PROFILE_TABS.find((id) => id === tabParam) ?? (tabParam ? FORMER_TABS[tabParam] : undefined) ?? defaultTab;
  const setTab = (next: ProfileTab) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === defaultTab) params.delete(TAB_PARAM);
        else params.set(TAB_PARAM, next);
        return params;
      },
      { replace: true }
    );
  const tabs = PROFILE_TABS.map((id) => ({ id, label: t(PROFILE_TAB_KEYS[id]) }));
  // Los enlaces del Resumen («Ver en Perfil») viven abajo: al cambiar de pestaña desde ahí, se sube hasta la tira.
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const jumpToTab = (next: ProfileTab, to?: ProfileSection) => {
    setTab(next);
    if (to) setSection(to);
    else tabsRef.current?.scrollIntoView({ block: "start" });
  };
  /* La sección puede tardar en aparecer (sus datos cargan aparte): se busca unos cuadros seguidos y se suelta. */
  React.useEffect(() => {
    if (!section) return;
    let frames = 0;
    let handle = 0;
    const find = () => {
      const target = document.getElementById(section);
      if (target) {
        target.dispatchEvent(new CustomEvent(SECTION_JUMP_EVENT, { bubbles: true, detail: section }));
        target.scrollIntoView({ block: "start", behavior: "smooth" });
        setSection(null);
        return;
      }
      if ((frames += 1) < 60) handle = requestAnimationFrame(find);
      else setSection(null);
    };
    handle = requestAnimationFrame(find);
    return () => cancelAnimationFrame(handle);
  }, [section, tab]);
  const canTouch = perms.canEdit || perms.scope === "own";
  const actions: ProfileActions = {
    openTab: jumpToTab,
    openVisits: (intent) => {
      setVisits((current) => ({ request: current.request + 1, intent }));
      jumpToTab("visitas", PROFILE_SECTIONS.history);
    },
    addNote: (kind = "note") => {
      setNoteKind(kind);
      setNoting(true);
    },
    reportConduct: canTouch ? () => setReporting(true) : undefined,
    edit: perms.canEdit ? () => setEditing(true) : undefined,
    addFormula: () => {
      setTab("cortes");
      setFormulaRequest((count) => count + 1);
      tabsRef.current?.scrollIntoView({ block: "start" });
    },
    book: blocked ? undefined : () => navigate(`/calendario?cliente=${item.id}`),
    write: perms.showContact && item.phone ? () => setWriting(true) : undefined,
  };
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
      <FollowUpRulesHost />

      {blocked && (
        <Alert variant="destructive">
          <Ban />
          <AlertTitle>{t("customers.profile.blockedTitle")}</AlertTitle>
          <AlertDescription>
            {customer.data?.blockReason && (
              <span className="block break-words" data-testid="customer-block-reason-shown">
                {t("customers.profile.blockedReason", { ...customer.data.blockReason, at: formatDate(new Date(customer.data.blockReason.at), { day: "numeric", month: "short", year: "numeric" }) })}
              </span>
            )}
            {t("customers.profile.blockedHint")}
          </AlertDescription>
        </Alert>
      )}
      {perms.showContact && perms.canSeeNotes && item.medicalNotes > 0 && (
        <Alert variant="warning">
          <HeartPulse />
          <AlertDescription>{t("book.peek.health")}</AlertDescription>
        </Alert>
      )}

      {/* En pantallas angostas la tira se desliza de lado por dentro. */}
      <div ref={tabsRef} className="-mx-1 min-w-0 scroll-mt-24 px-1 pb-1">
        <ThemaTabs className="mb-0" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(next) => setTab(next as ProfileTab)} />
      </div>

      <ProfileActionsProvider value={actions}>
        <ProfileV2Content tab={tab} {...tabProps} canTag={perms.canEdit && perms.scope === "all"} onAddNote={() => actions.addNote()} onEdit={actions.edit} onTabChange={jumpToTab} formulaRequest={formulaRequest} visitsRequest={visits.request} visitsIntent={visits.intent} />
      </ProfileActionsProvider>

      {/* Las acciones (agendar, escribirle, anotar, editar, bloquear, borrar), en la barra o en la cabecera según la preferencia. */}
      {customer.data && (
        <BookProfileActions
          customer={customer.data}
          noting={noting}
          onNotingChange={(open) => {
            setNoting(open);
            if (!open) setNoteKind("note");
          }}
          noteKind={noteKind}
          editing={editing}
          onEditingChange={setEditing}
          writing={writing}
          onWritingChange={setWriting}
          blocked={reporting}
        />
      )}
      <ConductReportDrawer open={reporting} onOpenChange={setReporting} clientId={item.id} firstName={item.name.split(" ")[0] ?? item.name} />
    </>
  );
}
