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

/** La sección de «Uso» que compara las dos: se titula «con» la otra. */
export function diffSectionFor(view: PlatformView): { id: string; title: string; lead: string } {
  return view === "movil"
    ? { id: "diferencias", title: "Diferencias con la web", lead: "Toca las dos y compara." }
    : { id: "diferencias", title: "Diferencias con la app", lead: "Toca las dos y compara." };
}
