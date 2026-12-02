import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { ShellHeaderSlot } from "@/components/app-shell";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { PageHeader } from "@/components/utility";
import { useAccess } from "@/features/access";
import { FollowUpRulesButton } from "./FollowUpRulesButton";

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
 */
export function Customers2Header({ tab, description }: { tab: Customers2Tab; description: string }) {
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
      <PageHeader title={t("book.title")} description={description} actions={<FollowUpRulesButton />} />
      <ThemaTabs className="mb-section" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(id) => navigate(TAB_PATH[id as Customers2Tab])} />
    </>
  );
}
