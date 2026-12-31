import * as React from "react";
import { useMatches } from "react-router";
import { slideInnerPage } from "@/components/overlays/innerPageMotion";
import { isCompactViewport } from "@/lib/viewport";
import { routeDirection, type RouteSpot } from "./routeDirection";

/** En pantalla chica, abrir una ficha entra de lado como cualquier página de dentro. Las hojas siguen subiendo desde abajo. */
export function RouteMotion() {
  const match = useMatches().at(-1);
  const pathname = match?.pathname ?? "";
  const depth = Object.keys(match?.params ?? {}).filter((name) => name !== "*").length;
  const anchor = React.useRef<HTMLSpanElement>(null);
  const last = React.useRef<RouteSpot | null>(null);

  React.useLayoutEffect(() => {
    const from = last.current;
    last.current = { pathname, depth };
    const direction = from && isCompactViewport() ? routeDirection(from, last.current) : null;
    if (direction) slideInnerPage(anchor.current?.closest<HTMLElement>("[data-shell-scroll]") ?? null, direction);
  }, [pathname, depth]);

  return <span ref={anchor} hidden />;
}
