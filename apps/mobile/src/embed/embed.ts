import type { ThemeSettings } from "~/vaho/theme/VahoThemeProvider";

/**
 * La app dentro de la ficha de la doc (pestaña «Móvil»). La doc abre `/vaho-app/index.html?pieza=<id>` en un
 * marco y se hablan con `postMessage`, siempre del mismo origen:
 * - la app dice `vaho:lista` al montarse, `vaho:pintada` cuando ya lleva el tema de la doc, `vaho:alto` cuando
 *   cambia su contenido y `vaho:abierto` cuando abre una hoja, una alerta o un globo, para que la doc saque el
 *   marco por encima sin mover la página. `vaho:contenido` dice cuánto pide lo que se desplaza por dentro, para
 *   verlo entero, y `vaho:sale` avisa de que una pantalla se va, para que la doc la despida;
 * - la doc manda `vaho:tema` con el tema que se está viendo, `vaho:pieza` y `vaho:escena` para pasar a otra
 *   muestra sin recargar, `vaho:cerrar` cuando se toca fuera del marco y `vaho:puesto` cuando ya lo colocó.
 * `public/vaho-app/embed.js` marca la ventana antes de que arranque la app. En el teléfono no hay ventana.
 */
declare global {
  interface Window {
    __VAHO_EMBED__?: boolean;
  }
}

export const isEmbedded = typeof window !== "undefined" && window.__VAHO_EMBED__ === true;

type Outgoing =
  | { type: "vaho:lista" }
  | { type: "vaho:pintada" }
  | { type: "vaho:alto"; piece?: string; /** «pieza/escena», si es una muestra. */ sample?: string; height: number; width?: number; fullScreen: boolean }
  | { type: "vaho:contenido"; height: number }
  | { type: "vaho:abierto"; open: boolean; floating: boolean; screen: boolean }
  | { type: "vaho:sale" };

/** Lo que tarda en irse lo que se abrió. La doc usa el mismo tiempo (`src/docs/mobile/nativePreview.ts`). */
export const EXIT_MS = 200;

/** Lo que marca un globo suelto (el calendario): alrededor no va fondo de pantalla. */
export const FLOATING_ID = "vaho-flotante";
/** El fondo que se toca para cerrar lo que está abierto. */
export const BACKDROP_ID = "vaho-cerrar";

/** La pieza, sin lo que abre encima: la doc la centra en el teléfono cuando sube una hoja (`useLiftedFrame.ts`). */
export const SAMPLE_ID = "vaho-muestra";

export function tellDocs(message: Outgoing): void {
  if (isEmbedded) window.parent.postMessage(message, window.location.origin);
}

const PIECE_ID = /^[a-z0-9-]+$/;

interface DocsHandlers {
  onTheme: (theme: Partial<ThemeSettings>) => void;
  onScene: (scene: string) => void;
  onPiece: (piece: string, scene?: string) => void;
  onPlaced: () => void;
  onClose: () => void;
}

/** Escucha a la doc. Devuelve cómo dejar de escuchar. */
export function listenToDocs({ onTheme, onScene, onPiece, onPlaced, onClose }: DocsHandlers): () => void {
  if (!isEmbedded) return () => undefined;
  const listen = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    const data = event.data as { type?: string; theme?: Partial<ThemeSettings>; scene?: unknown; piece?: unknown } | null;
    if (data?.type === "vaho:tema" && data.theme) onTheme(data.theme);
    if (data?.type === "vaho:escena" && typeof data.scene === "string") onScene(data.scene);
    if (data?.type === "vaho:pieza" && typeof data.piece === "string" && PIECE_ID.test(data.piece)) onPiece(data.piece, typeof data.scene === "string" ? data.scene : undefined);
    if (data?.type === "vaho:puesto") onPlaced();
    if (data?.type === "vaho:cerrar") onClose();
  };
  window.addEventListener("message", listen);
  return () => window.removeEventListener("message", listen);
}
