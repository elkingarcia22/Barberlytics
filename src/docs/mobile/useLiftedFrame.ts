import * as React from "react";

import { SCREEN_HEIGHT } from "./nativePreview";
import type { NativeFrameSize } from "./useNativeFrame";

/** El ancho de un teléfono. */
export const PHONE_WIDTH = 390;
/** Lo que se deja libre hasta el borde de la ventana. */
const GAP = 8;

interface LiftedFrameOptions {
  frame: React.RefObject<HTMLIFrameElement | null>;
  /** El hueco que deja en la página: de ahí sale dónde ponerlo. */
  holder: React.RefObject<HTMLDivElement | null>;
  size: NativeFrameSize;
  send: (message: unknown) => void;
}

/** Lo menos que mide de ancho un globo abierto: el calendario de la app con su margen. */
const FLOAT_WIDTH = 322;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

const BASE: React.CSSProperties = { position: "fixed", right: "auto", bottom: "auto", margin: 0, padding: 0, overflow: "hidden" };

/** Una hoja: como un teléfono centrado en la pieza y entero en la ventana. */
function placeScreen(holder: HTMLElement): React.CSSProperties {
  const box = holder.getBoundingClientRect();
  const width = Math.min(PHONE_WIDTH, window.innerWidth - GAP * 2);
  const height = Math.min(SCREEN_HEIGHT, window.innerHeight - GAP * 2);
  // En línea y no con `bg-background`: sobre el fondo de la doc, esa clase es vidrio y se vería la ficha detrás.
  return { ...BASE, backgroundColor: "hsl(var(--background))", width, height, left: clamp(box.left + (box.width - width) / 2, GAP, window.innerWidth - width - GAP), top: clamp(box.top, GAP, window.innerHeight - height - GAP) };
}

/**
 * Un globo: la pieza no se mueve y el marco, transparente, le da sitio por debajo y por encima. `rise` es cuánto
 * sube el marco sobre la pieza; dentro, la app baja lo mismo; `slide`, lo que se
 * abre hacia la izquierda si la pieza es más angosta que el globo. Se calcula al abrir y ya no cambia: al desplazar, van juntos.
 */
function floatRoom(holder: HTMLElement): { width: number; height: number; rise: number; slide: number; scale: number } {
  const box = holder.getBoundingClientRect();
  // La ficha encoge la pieza si no cabe (`FitToBox`), y en la capa superior esa escala no llega sola.
  const scale = holder.offsetWidth ? box.width / holder.offsetWidth : 1;
  const height = Math.min(SCREEN_HEIGHT, (window.innerHeight - GAP * 2) / scale);
  const width = Math.max(holder.offsetWidth, FLOAT_WIDTH);
  return { width, slide: width - holder.offsetWidth, height, rise: Math.max(0, (box.top - (window.innerHeight - GAP - height * scale)) / scale), scale };
}

function placeFloat(holder: HTMLElement, { width, height, rise, slide, scale }: ReturnType<typeof floatRoom>): React.CSSProperties {
  const box = holder.getBoundingClientRect();
  return { ...BASE, width, height, left: box.left - slide * scale, top: box.top - rise * scale, transform: scale === 1 ? undefined : `scale(${scale})`, transformOrigin: "0 0" };
}

/** Baja la app dentro del marco. Lo que abre (un Modal) cuelga del `body`, así que no se mueve con ella. */
function lowerApp(frame: HTMLIFrameElement, room?: ReturnType<typeof floatRoom>) {
  const root = frame.contentDocument?.getElementById("root");
  if (root) root.style.cssText = room ? `position:relative;top:${room.rise}px;left:${room.slide}px;width:${room.width - room.slide}px` : "";
}

/**
 * Saca el marco a la capa superior del navegador (Popover API) mientras hay algo abierto dentro: ahí no lo recorta
 * ninguna tarjeta y el iframe no se mueve del árbol, así que no se vuelve a cargar. Devuelve sus estilos.
 */
export function useLiftedFrame({ frame, holder, size: { lifted, floating }, send }: LiftedFrameOptions): React.CSSProperties | undefined {
  const [style, setStyle] = React.useState<React.CSSProperties>();

  React.useLayoutEffect(() => {
    const node = frame.current;
    if (!lifted || !node || !holder.current) return;
    const room = floating ? floatRoom(holder.current) : undefined;
    const place = () => holder.current && setStyle(room ? placeFloat(holder.current, room) : placeScreen(holder.current));
    const closeOutside = (event: Event) => {
      if (event.target !== node) send({ type: "vaho:cerrar" });
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") send({ type: "vaho:cerrar" });
    };
    place();
    if (room) lowerApp(node, room);
    node.setAttribute("popover", "manual");
    node.showPopover?.();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      lowerApp(node);
      node.hidePopover?.();
      node.removeAttribute("popover");
      setStyle(undefined);
    };
  }, [frame, holder, lifted, floating, send]);

  return lifted ? style : undefined;
}
