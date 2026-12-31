import type { InnerDirection } from "@/components/overlays/innerPageMotion";

export interface RouteSpot {
  pathname: string;
  /** Los datos que lleva la dirección: la lista no tiene ninguno y la ficha, el id. */
  depth: number;
}

const section = (pathname: string) => pathname.split("/")[1] ?? "";

/** De la lista a la ficha se avanza; de la ficha a su módulo se vuelve. Cambiar de módulo o de pestaña no es ninguna de las dos. */
export function routeDirection(from: RouteSpot, to: RouteSpot): InnerDirection | null {
  if (to.depth > from.depth) return "forward";
  if (to.depth < from.depth && section(to.pathname) === section(from.pathname)) return "back";
  return null;
}
