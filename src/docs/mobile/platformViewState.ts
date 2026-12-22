import * as React from "react";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";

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


/* ── El canal con el teléfono ──────────────────────────────────────────────────────────── */

const demoOrigin = (): string => (LIVE_DEMO_URL ? new URL(LIVE_DEMO_URL).origin : window.location.origin);

export interface PhoneChannel {
  frameRef: React.RefObject<HTMLIFrameElement | null>;
  /** Le dice a la demo qué mostrar (`key`: variant, size, state, play). Se recuerda para cuando carga. */
  send: (key: string, value: string) => void;
  /** Lo vuelve a mandar todo: la demo acaba de cargar. */
  resend: () => void;
}

/**
 * La sección de la ficha y el teléfono se mueven juntos: la sección manda con `send` y la demo
 * cuenta lo que pasa (`vaho:demo-event`), que llega a `onEvent`. Solo se escucha a este teléfono.
 */
export function usePhoneChannel(onEvent?: (name: string, value: string | undefined) => void): PhoneChannel {
  const frameRef = React.useRef<HTMLIFrameElement | null>(null);
  const last = React.useRef(new Map<string, string>());
  const handler = React.useRef(onEvent);
  React.useEffect(() => {
    handler.current = onEvent;
  });

  const post = React.useCallback((key: string, value: string) => {
    frameRef.current?.contentWindow?.postMessage({ type: "vaho:demo", key, value }, demoOrigin());
  }, []);
  const send = React.useCallback(
    (key: string, value: string) => {
      last.current.set(key, value);
      post(key, value);
    },
    [post],
  );
  const resend = React.useCallback(() => {
    last.current.forEach((value, key) => post(key, value));
  }, [post]);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow || event.origin !== demoOrigin()) return;
      const data = event.data as { type?: unknown; name?: unknown; value?: unknown } | null;
      if (data?.type !== "vaho:demo-event" || typeof data.name !== "string") return;
      if (data.name === "ready") {
        last.current.forEach((value, key) => post(key, value));
        return;
      }
      handler.current?.(data.name, typeof data.value === "string" ? data.value : undefined);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [post]);

  return React.useMemo(() => ({ frameRef, send, resend }), [send, resend]);
}
