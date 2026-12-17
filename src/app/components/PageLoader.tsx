import { useLocation } from "react-router";
import { AppShellSkeleton } from "./AppShellSkeleton";
import { RouteSkeleton } from "./RouteSkeleton";

/**
 * La espera de página completa (rutas perezosas, resolución de sesión): la silueta de la pantalla
 * que se está abriendo —su cabecera, pestañas y bloques, elegidos por la ruta— en vez de un
 * spinner o un skeleton genérico, para que al llegar el contenido ocupe el mismo sitio.
 * `framed` pinta además el marco de la app (menú y cabecera), para cuando todavía no existe.
 */
export function PageLoader({ label, framed = false }: { label?: string; framed?: boolean }) {
  const { pathname } = useLocation();
  return framed ? <AppShellSkeleton pathname={pathname} label={label} /> : <RouteSkeleton pathname={pathname} label={label} />;
}
