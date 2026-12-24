import type * as React from "react";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail, ScreenHeaderActions, useActionsPlacement } from "@/components/action-rail";
import { ModuleShell } from "@/components/blocks";
import { LoyaltySettingsDrawer } from "./LoyaltySettingsDrawer";
import { LOYALTY_PATH, LOYALTY_ROOT, LOYALTY_TABS, SETTINGS_FOR, type LoyaltyTab } from "./loyaltyRoutes";
import { useLoyaltyAccess, useLoyaltySettingsAction } from "./useLoyaltySettingsAction";

const TAB_KEYS = { summary: "loyalty.tab.summary", satisfaction: "loyalty.tab.satisfaction", moments: "loyalty.tab.moments", campaigns: "loyalty.tab.campaigns" } as const;

interface LoyaltyShellProps {
  tab: LoyaltyTab;
  description: string;
  /** La pantalla ya lleva «Configurar» entre sus acciones (con `useLoyaltySettingsAction`); si no, la pone la cabecera. */
  ownsActions?: boolean;
  children: React.ReactNode;
}

/**
 * El marco de las pantallas de Fidelización: migas, título, la tira de pestañas (Satisfacción, Momentos, Campañas y
 * Métricas, cada una con su URL) y el cajón «Configurar», que se abre con `?configurar=`. Sin permiso, un aviso.
 */
export function LoyaltyShell({ tab, description, ownsActions = false, children }: LoyaltyShellProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const allowed = useLoyaltyAccess();
  const compact = useCompactViewport();
  const tabs = LOYALTY_TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }));
  return (
    <ModuleShell
      breadcrumbs={tab === LOYALTY_TABS[0] ? [t("loyalty.title")] : [{ label: t("loyalty.title"), onClick: () => navigate(LOYALTY_ROOT) }, t(TAB_KEYS[tab])]}
      title={t("loyalty.title")}
      description={compact ? undefined : description}
      actions={ownsActions ? undefined : <SettingsActions tab={tab} />}
      tabs={tabs}
      tab={tab}
      onTabChange={(id) => navigate(LOYALTY_PATH[id as LoyaltyTab])}
      forbidden={allowed ? undefined : t("loyalty.forbidden")}
    >
      {children}
      <LoyaltySettingsDrawer />
    </ModuleShell>
  );
}

/** «Configurar» sola, en la barra o en la cabecera según la preferencia, para las pantallas sin acciones propias. */
function SettingsActions({ tab }: { tab: LoyaltyTab }) {
  const t = useAppT();
  const action = useLoyaltySettingsAction(SETTINGS_FOR[tab]);
  const [placement] = useActionsPlacement();
  if (!action) return null;
  if (placement === "inline") return <ScreenHeaderActions actions={[action]} moreLabel={t("action.more")} />;
  return (
    <ShellRailSlot>
      <DataListActionRail actions={[action]} selectedCount={0} onClearSelection={() => undefined} />
    </ShellRailSlot>
  );
}
