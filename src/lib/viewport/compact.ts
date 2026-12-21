import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * El corte de la pantalla chica: por debajo de 1024 px la web usa las mismas soluciones que la app de
 * iOS y Android (la hoja que sube en vez del modal, la lista en vez de la tabla, el cajón en vez de la
 * barra lateral). Es el mismo corte que `lg` de Tailwind y el del marco. Se decide aquí y solo aquí:
 * las piezas lo leen por dentro y la pantalla nunca pregunta `if (isMobile)`.
 *
 * No es un token CSS porque una media query no admite variables; en clases es `lg:` (y `max-lg:`).
 */
export const COMPACT_MAX_WIDTH = 1023;
export const COMPACT_QUERY = `(max-width: ${COMPACT_MAX_WIDTH}px)`;
/** Lo contrario: caben la página y un panel uno junto al otro. */
export const WIDE_QUERY = `(min-width: ${COMPACT_MAX_WIDTH + 1}px)`;

/** Cierto mientras la ventana sea estrecha (tableta o teléfono). Reacciona al girar el teléfono. */
export function useCompactViewport(): boolean {
  return useMediaQuery(COMPACT_QUERY);
}

/** La misma pregunta, fuera de React (en un manejador de clic, por ejemplo). */
export function isCompactViewport(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(COMPACT_QUERY).matches;
}
