import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { ShellHeaderSlot } from "@/components/app-shell";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { PageHeader } from "@/components/utility";
import { useAccess } from "@/features/access";
import { FollowUpRulesActions, FollowUpRulesHost } from "./FollowUpRules";

export type Customers2Tab = "list" | "followUps" | "retention";

const TAB_PATH: Readonly<Record<Customers2Tab, string>> = {
  list: "/clientes",
  followUps: "/clientes/seguimiento",
  retention: "/clientes/retencion",
};

/**
 * La cabecera común de Clientes 2: migas, título y la tira de pestañas de página —Lista, Seguimiento y Retención—.
 * Son tres pantallas del mismo módulo, no tres entradas del menú; cada pestaña conserva su URL para poder enlazarla.
 * Retención solo la ve quien gestiona y ve las cifras (dueño y administrador), igual que antes en el menú.
 * `ownsRulesAction`: la pantalla ya lleva «Reglas del seguimiento» entre sus acciones (Lista, Seguimiento); si no, la
 * cabecera la pone sola, en la barra o arriba según la preferencia.
 */
export function Customers2Header({ tab, description, ownsRulesAction = false }: { tab: Customers2Tab; description: string; ownsRulesAction?: boolean }) {
  const t = useAppT();
  const navigate = useNavigate();
  const access = useAccess();
  const managers = access.can("kpis", "active") && !access.isBarber;
  const tabs = [
    { id: "list", label: t("nav.clients2.list") },
    { id: "followUps", label: t("nav.clients2.followUps") },
    ...(managers ? [{ id: "retention", label: t("nav.clients2.retention") }] : []),
  ];
  const current = tabs.find((item) => item.id === tab)?.label ?? t("nav.clients2.list");
  return (
    <>
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, { label: t("book.title"), onClick: () => navigate(TAB_PATH.list) }, current]} />
      </ShellHeaderSlot>
      <PageHeader title={t("book.title")} description={description} actions={ownsRulesAction ? undefined : <FollowUpRulesActions />} />
      <FollowUpRulesHost />
      <ThemaTabs className="mb-section" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(id) => navigate(TAB_PATH[id as Customers2Tab])} />
    </>
  );
}
