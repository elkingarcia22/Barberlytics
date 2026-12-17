import { Settings2 } from "@/icons/glyphs/Settings2";
import { useAppT } from "@/app/i18n";
import type { RailActionSpec } from "@/components/action-rail";
import { useAccess } from "@/features/access";
import { useSettingsParam, type SettingsTab } from "./loyaltyRoutes";

/**
 * «Configurar» como una acción más de la pantalla (barra flotante o cabecera, según la preferencia), como «Reglas del
 * seguimiento» en Clientes. Abre el cajón en la pestaña de lo que se está viendo. Solo dueño y administrador.
 */
export function useLoyaltySettingsAction(tab: SettingsTab): RailActionSpec | null {
  const t = useAppT();
  const { role } = useAccess();
  const [, setOpen] = useSettingsParam();
  if (role !== "owner" && role !== "admin") return null;
  return { id: "loyalty-settings", label: t("loyalty.settings.action"), icon: <Settings2 className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setOpen(tab) };
}

/** Quien gestiona y ve las cifras: dueño y administrador. El resto no entra al módulo. */
export function useLoyaltyAccess(): boolean {
  const access = useAccess();
  return access.can("kpis", "active") && !access.isBarber;
}
