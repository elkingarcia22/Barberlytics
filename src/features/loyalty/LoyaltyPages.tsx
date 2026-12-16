import { Navigate, useLocation } from "react-router";
import { useAppT } from "@/app/i18n";
import { ScreenActions } from "@/components/app-shell";
import { LoyaltyShell } from "./LoyaltyHeader";
import { MomentCases } from "./MomentCases";
import { legacyLoyaltyPath, loyaltyRootPath } from "./loyaltyRoutes";
import { LoyaltySummary } from "./summary/LoyaltySummary";
import { useLoyaltySettingsAction } from "./useLoyaltySettingsAction";

/**
 * Fidelización › Resumen: el tablero del módulo (`summary/LoyaltySummary`), con «Configurar» en la barra de acciones.
 */
export function LoyaltySummaryPage() {
  const t = useAppT();
  const settingsAction = useLoyaltySettingsAction("encuesta");
  return (
    <LoyaltyShell tab="summary" description={t("loyalty.summary.hint")} ownsActions>
      <LoyaltySummary />
      <ScreenActions moreLabel={t("action.more")} actions={settingsAction ? [settingsAction] : []} selectedCount={0} onClearSelection={() => undefined} />
    </LoyaltyShell>
  );
}

/** Fidelización › Momentos: lo que toca por cada momento y qué pasó, con «Configurar» abriendo sus reglas. */
export function LoyaltyMomentsPage() {
  const t = useAppT();
  return (
    <LoyaltyShell tab="moments" description={t("loyalty.moments.hint")} ownsActions>
      <MomentCases />
    </LoyaltyShell>
  );
}

/** Los enlaces de cuando Fidelización y Satisfacción eran pestañas de Clientes. */
/** `/fidelizacion` (el menú) → la primera pestaña. */
export function LoyaltyRootRedirect() {
  const location = useLocation();
  return <Navigate to={loyaltyRootPath(location.search)} replace />;
}

export function LegacyLoyaltyRedirect() {
  const location = useLocation();
  return <Navigate to={legacyLoyaltyPath(location.pathname, location.search)} replace />;
}
