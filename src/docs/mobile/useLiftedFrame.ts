import * as React from "react";

import { comeBack, enter, leave, type LiftKind } from "./liftMotion";
import { screenHeight, SCREEN_HEIGHT } from "./nativePreview";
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

/** Una hoja o una pantalla: un teléfono centrado en la pieza, tan alto como su contenido si cabe en la ventana. */
function placeScreen(holder: HTMLElement, content: number): React.CSSProperties {
  const box = holder.getBoundingClientRect();
  const width = Math.min(PHONE_WIDTH, window.innerWidth - GAP * 2);
  const height = Math.min(screenHeight(content), window.innerHeight - GAP * 2);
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

const kindOf = ({ floating, screen }: NativeFrameSize): LiftKind => (floating ? "float" : screen ? "screen" : "layer");

/** Tocar fuera solo cierra: el clic no llega a lo que haya debajo. */
function swallowClick() {
  const stop = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  document.addEventListener("click", stop, { capture: true, once: true });
  // Si se arrastró y no hubo clic, el siguiente es de verdad.
  document.addEventListener("pointerup", () => window.setTimeout(() => document.removeEventListener("click", stop, { capture: true }), 0), { once: true });
}

/** Se pone ya, sin esperar a React: la entrada se calcula desde donde quedó el marco. */
function applyNow(node: HTMLElement, style: React.CSSProperties) {
  for (const [key, value] of Object.entries(style)) node.style.setProperty(key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`), typeof value === "number" ? `${value}px` : (value ?? null));
}

/** Lo que tarda la app en acomodarse al tamaño nuevo antes de enseñarse. */
const SETTLE_MS = 32;

/**
 * Saca el marco a la capa superior del navegador (Popover API) mientras hay algo abierto dentro: ahí no lo recorta
 * ninguna tarjeta y el iframe no se mueve del árbol, así que no se vuelve a cargar. Devuelve qué hay abierto y sus
 * estilos; sigue arriba hasta que termina la salida.
 */
export function useLiftedFrame({ frame, holder, size, send }: LiftedFrameOptions): { kind: LiftKind | null; style?: React.CSSProperties } {
  const [style, setStyle] = React.useState<React.CSSProperties>();
  const [kind, setKind] = React.useState<LiftKind | null>(null);
  const placeRef = React.useRef<() => void>(undefined);
  const contentRef = React.useRef(size.content);
  const { lifted, leaving, content } = size;
  const wanted = lifted ? kindOf(size) : null;
  if (wanted && wanted !== kind) setKind(wanted);

  React.useLayoutEffect(() => {
    contentRef.current = content;
    placeRef.current?.();
  }, [content]);

  // Arriba, con su entrada; al bajar, la pieza vuelve a verse en su sitio.
  React.useLayoutEffect(() => {
    const node = frame.current;
    const spot = holder.current;
    if (!kind || !node || !spot) return;
    const room = kind === "float" ? floatRoom(spot) : undefined;
    const place = () => {
      const next = room ? placeFloat(spot, room) : placeScreen(spot, contentRef.current);
      applyNow(node, next);
      setStyle(next);
    };
    const closeOutside = (event: Event) => {
      if (event.target === node) return;
      swallowClick();
      send({ type: "vaho:cerrar" });
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") send({ type: "vaho:cerrar" });
    };
    placeRef.current = place;
    place();
    if (room) lowerApp(node, room);
    node.setAttribute("popover", "manual");
    node.showPopover?.();
    const entrance = enter(node, spot, kind);
    const settled = window.setTimeout(() => send({ type: "vaho:puesto" }), SETTLE_MS);
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      placeRef.current = undefined;
      window.clearTimeout(settled);
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      entrance?.cancel();
      lowerApp(node);
      node.hidePopover?.();
      node.removeAttribute("popover");
      setStyle(undefined);
      if (kind === "screen") {
        comeBack(node);
        send({ type: "vaho:puesto" });
      }
    };
  }, [frame, holder, kind, send]);

  // La salida: la pantalla avisa antes de irse; la hoja, cuando ya bajó dentro del marco.
  const isGoing = kind !== null && (leaving || !lifted);
  React.useLayoutEffect(() => {
    const node = frame.current;
    const spot = holder.current;
    if (!isGoing || !kind || !node || !spot) return;
    node.toggleAttribute("data-leaving", true);
    const exit = kind === "screen" && !leaving ? undefined : leave(node, spot, kind);
    const finish = () => setKind(null);
    if (!lifted) {
      if (exit) exit.onfinish = finish;
      else finish();
    }
    return () => {
      node.toggleAttribute("data-leaving", false);
      exit?.cancel();
    };
  }, [frame, holder, kind, isGoing, leaving, lifted]);

  return { kind, style: kind ? style : undefined };
}
