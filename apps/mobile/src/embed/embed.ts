import type { ThemeSettings } from "~/vaho/theme/VahoThemeProvider";

/**
 * La app dentro de la ficha de la doc (pestaña «Móvil»). La doc abre `/vaho-app/index.html?pieza=<id>` en un
 * marco y se hablan con `postMessage`, siempre del mismo origen:
 * - la app dice `vaho:lista` al montarse, `vaho:alto` cuando cambia su contenido y `vaho:abierto` cuando
 *   abre una hoja, una alerta o un globo, para que la doc saque el marco por encima sin mover la página;
 * - la doc manda `vaho:tema` con el tema que se está viendo y `vaho:escena` para pasar a otra muestra,
 *   y `vaho:cerrar` cuando se toca fuera del marco.
 * `public/vaho-app/embed.js` marca la ventana antes de que arranque la app. En el teléfono no hay ventana.
 */
declare global {
  interface Window {
    __VAHO_EMBED__?: boolean;
  }
}

export const isEmbedded = typeof window !== "undefined" && window.__VAHO_EMBED__ === true;

type Outgoing = { type: "vaho:lista" } | { type: "vaho:alto"; height: number; width?: number; fullScreen: boolean } | { type: "vaho:abierto"; open: boolean; floating: boolean };

/** Lo que marca un globo suelto (el calendario): alrededor no va fondo de pantalla. */
export const FLOATING_ID = "vaho-flotante";
/** El fondo que se toca para cerrar lo que está abierto. */
export const BACKDROP_ID = "vaho-cerrar";

export function tellDocs(message: Outgoing): void {
  if (isEmbedded) window.parent.postMessage(message, window.location.origin);
}

interface DocsHandlers {
  onTheme: (theme: Partial<ThemeSettings>) => void;
  onScene: (scene: string) => void;
  onClose: () => void;
}

/** Escucha a la doc. Devuelve cómo dejar de escuchar. */
export function listenToDocs({ onTheme, onScene, onClose }: DocsHandlers): () => void {
  if (!isEmbedded) return () => undefined;
  const listen = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    const data = event.data as { type?: string; theme?: Partial<ThemeSettings>; scene?: unknown } | null;
    if (data?.type === "vaho:tema" && data.theme) onTheme(data.theme);
    if (data?.type === "vaho:escena" && typeof data.scene === "string") onScene(data.scene);
    if (data?.type === "vaho:cerrar") onClose();
  };
  window.addEventListener("message", listen);
  return () => window.removeEventListener("message", listen);
}
