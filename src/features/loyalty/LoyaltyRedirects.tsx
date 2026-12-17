import { Navigate, useLocation } from "react-router";
import { legacyLoyaltyPath, loyaltyRootPath } from "./loyaltyRoutes";

/**
 * Las redirecciones de Fidelización, aparte de sus páginas: el router las importa directo y, si vivieran
 * en `LoyaltyPages`, arrastraban el tablero entero al paquete principal (la carga diferida no servía).
 */

/** `/fidelizacion` (el menú) → la primera pestaña. */
export function LoyaltyRootRedirect() {
  const location = useLocation();
  return <Navigate to={loyaltyRootPath(location.search)} replace />;
}

/** Los enlaces de cuando Fidelización y Satisfacción eran pestañas de Clientes. */
export function LegacyLoyaltyRedirect() {
  const location = useLocation();
  return <Navigate to={legacyLoyaltyPath(location.pathname, location.search)} replace />;
}
