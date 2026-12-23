import * as React from "react";

/**
 * Web y móvil en la misma ficha (lo que no es componente; los componentes están en `PlatformView.tsx`).
 */
export type PlatformView = "web" | "movil";

interface PlatformViewContextValue {
  view: PlatformView;
  setView: (view: PlatformView) => void;
}

export const PlatformViewContext = React.createContext<PlatformViewContextValue>({ view: "web", setView: () => undefined });

export function usePlatformView(): PlatformViewContextValue {
  return React.useContext(PlatformViewContext);
}

/** La clase que lleva cada pieza de la web a las medidas de la app (`dos.css`, `.vaho-movil`). */
export const MOBILE_LOOK_CLASS = "vaho-movil";

/** La sección de «Uso» que compara las dos: se titula «con» la otra. La que no está en la app compara la web consigo misma. */
export function diffSectionFor(view: PlatformView, browserOnly = false): { id: string; title: string; lead: string } {
  const other = view === "movil" ? "la web" : browserOnly ? "la versión responsive" : "la app";
  return { id: "diferencias", title: `Diferencias con ${other}`, lead: "Toca las dos y compara." };
}
