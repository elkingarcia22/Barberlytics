import * as React from "react";
import { Platform } from "react-native";

/**
 * La app dentro de la doc (solo en la web): la ficha la abre en un teléfono con
 * `/movil/index.html?pieza=button&seccion=estados&modo=dark&tema=barberia` y la avisa por
 * `postMessage` cuando cambia el modo o el tema, así el teléfono sigue a la página.
 */
export interface EmbedParams {
  pieza?: string;
  seccion?: string;
  modo?: "light" | "dark";
  tema?: string;
}

function readParams(): EmbedParams {
  if (Platform.OS !== "web" || typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const modo = params.get("modo");
  return {
    pieza: params.get("pieza") ?? undefined,
    seccion: params.get("seccion") ?? undefined,
    modo: modo === "light" || modo === "dark" ? modo : undefined,
    tema: params.get("tema") ?? undefined,
  };
}

/** Se lee una vez al arrancar: después la URL la cambia el router. */
export const EMBED: EmbedParams = readParams();

export const isEmbedded = (): boolean => Boolean(EMBED.pieza);

/** El mensaje que manda la doc. */
export interface EmbedThemeMessage {
  type: "vaho:theme";
  modo?: "light" | "dark";
  tema?: string;
}

export function isEmbedThemeMessage(data: unknown): data is EmbedThemeMessage {
  return typeof data === "object" && data !== null && (data as { type?: unknown }).type === "vaho:theme";
}

/* ── El canal con la ficha ─────────────────────────────────────────────────────────────── */

/**
 * La ficha mueve la demo (`vaho:demo` con `key` y `value`: qué tipo, qué tamaño, qué estado) y la demo
 * le cuenta lo que pasa (`vaho:demo-event`: tocó, vibró, terminó). Así la sección de la doc y el
 * teléfono se recorren juntos. Fuera de la doc no hace nada.
 */
export interface EmbedDemoMessage {
  type: "vaho:demo";
  key: string;
  value: string;
}

function isEmbedDemoMessage(data: unknown): data is EmbedDemoMessage {
  if (typeof data !== "object" || data === null) return false;
  const message = data as Partial<EmbedDemoMessage>;
  return message.type === "vaho:demo" && typeof message.key === "string" && typeof message.value === "string";
}

const sameOrigin = (event: MessageEvent) => typeof window !== "undefined" && event.origin === window.location.origin;

/** El valor que la ficha le pone a `key`; empieza en `initial` y cambia cuando la ficha lo dice. */
export function useEmbedValue<T extends string>(key: string, initial: T, allowed?: readonly T[]): [T, (value: T) => void] {
  const [value, setValue] = React.useState<T>(initial);
  React.useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const onMessage = (event: MessageEvent) => {
      if (!sameOrigin(event) || !isEmbedDemoMessage(event.data) || event.data.key !== key) return;
      const next = event.data.value as T;
      if (!allowed || allowed.includes(next)) setValue(next);
    };
    window.addEventListener("message", onMessage);
    // Ya escucha: la ficha vuelve a mandar lo que eligió mientras la app cargaba.
    sendToDoc("ready", key);
    return () => window.removeEventListener("message", onMessage);
  }, [key, allowed]);
  return [value, setValue];
}

/** Le cuenta a la ficha lo que pasó en la demo (`name`: «press», «haptic», «done»…). */
export function sendToDoc(name: string, value?: string): void {
  if (Platform.OS !== "web" || typeof window === "undefined" || window.parent === window) return;
  window.parent.postMessage({ type: "vaho:demo-event", name, value }, window.location.origin);
}
