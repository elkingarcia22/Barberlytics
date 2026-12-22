import * as React from "react";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";

/**
 * Web y móvil en la misma ficha (lo que no es componente; los componentes están en `PlatformView.tsx`).
 */
export type PlatformView = "web" | "movil";

interface PlatformViewContextValue {
  view: PlatformView;
  setView: (view: PlatformView) => void;
  /** Cierto cuando la plataforma de la doc ya decide la vista: el selector de la ficha sobra. */
  fixed: boolean;
}

export const PlatformViewContext = React.createContext<PlatformViewContextValue>({ view: "web", setView: () => undefined, fixed: false });

export function usePlatformView(): PlatformViewContextValue {
  return React.useContext(PlatformViewContext);
}

/**
 * La app de piezas compilada para web vive en `/movil/` (`npm run movil:demos`). Con
 * `VITE_NATIVE_DEMO_URL` se usa la de un servidor de Expo en vivo, para trabajar en la app.
 */
export const LIVE_DEMO_URL = (import.meta.env.VITE_NATIVE_DEMO_URL as string | undefined)?.replace(/\/$/, "");
export const BUILT_DEMO_PATH = "/movil/index.html";
export const BUILT_DEMO_MARKER = "/movil/metadata.json";

export function nativeDemoSrc(id: string, section: string | undefined, mode: "light" | "dark", preset: string): string {
  const params = new URLSearchParams({ pieza: id, modo: mode, tema: preset });
  if (section) params.set("seccion", section);
  return `${LIVE_DEMO_URL ? `${LIVE_DEMO_URL}/` : BUILT_DEMO_PATH}?${params.toString()}`;
}

export function hasNativeDemo(id: string): boolean {
  return Boolean(NATIVE_IMPLEMENTATIONS[id]?.demo);
}

