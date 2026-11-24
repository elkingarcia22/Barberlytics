import { Navigate, useLocation } from "react-router";

/**
 * «Clientes 2» fue la dirección del módulo de clientes mientras convivió con el anterior. Un enlace guardado
 * (`/clientes-2/cli_029?pestana=recorrido`) lleva a lo mismo en `/clientes`, con su ruta, sus filtros y su ficha.
 */
export function FormerClients2Redirect() {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={`${pathname.replace(/^\/clientes-2/, "/clientes")}${search}${hash}`} replace />;
}
