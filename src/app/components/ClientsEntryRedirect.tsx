import { Navigate, useLocation } from "react-router";

/** Dónde vive cada pestaña de Clientes que abre la entrada del menú. */
export const CLIENTS_FOLLOW_UPS_PATH = "/clientes/seguimiento";
export const CLIENTS_LIST_PATH = "/clientes/lista";

/**
 * `/clientes`, la entrada del menú: desde el 2026-12-17 abre Seguimiento, la primera pestaña. La Lista vive en
 * `/clientes/lista`; un enlace viejo a `/clientes` con filtros o con un cliente abierto (`?condicion=lost`,
 * `?ver=cli_029`) iba a la Lista y sigue llegando a ella, con todo lo que traía.
 */
export function ClientsEntryRedirect() {
  const { search, hash } = useLocation();
  if (!search && !hash) return <Navigate to={CLIENTS_FOLLOW_UPS_PATH} replace />;
  return <Navigate to={`${CLIENTS_LIST_PATH}${search}${hash}`} replace />;
}
