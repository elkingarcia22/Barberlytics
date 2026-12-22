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
    ? { id: "diferencias", title: "Diferencias con la web", lead: "La misma pieza en la app y en la web, una al lado de la otra. Elige qué comparar y arrastra la línea para darle más sitio a un lado." }
    : { id: "diferencias", title: "Diferencias con la app", lead: "La misma pieza en la web y en la app de iOS y Android, una al lado de la otra. Elige qué comparar y arrastra la línea para darle más sitio a un lado." };
}
