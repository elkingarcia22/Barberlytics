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
