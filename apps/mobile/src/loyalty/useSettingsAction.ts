import { t } from "~/i18n";
import type { RailAction } from "~/vaho/actions";

import { openLoyaltySettings } from "./loyaltyRoutes";
import { useLoyaltyAccess } from "./useLoyaltyAccess";

/** «Configurar», en las tres vistas de Fidelización: solo para quien puede cambiar las reglas. */
export function useSettingsAction(): readonly RailAction[] {
  const { cannotConfigure } = useLoyaltyAccess();
  return cannotConfigure ? [] : [{ id: "settings", label: t("loyalty.settings.action"), icon: "settings", scope: ["screen"], onSelect: openLoyaltySettings }];
}
