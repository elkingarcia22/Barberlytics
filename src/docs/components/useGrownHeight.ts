import * as React from "react";
import { usePlatformView } from "../mobile/platformViewState";

/** Cuánto puede crecer el marco: más allá, lo que asoma es un recorte a propósito. */
const MAX_GROWTH = 1.5;
const MIN_ROOM = 80;

/**
 * El alto de un marco de muestra: el que pidió la ficha y, si la pieza no cabe por poco, el de la pieza, para no
 * cortarle el borde de abajo. En la web, lo que ni creciendo cabe es un recorte a propósito y se queda en su
 * alto; con «Móvil» las piezas crecen con las medidas de la app y el marco las sigue hasta el tope.
 */
export function useGrownHeight<T extends HTMLElement>(height: number): readonly [React.RefObject<T | null>, number] {
  const ref = React.useRef<T>(null);
  const { view } = usePlatformView();
  const [content, setContent] = React.useState(0);
  React.useLayoutEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const measure = () => setContent(frame.scrollHeight);
    measure();
    const observer = new ResizeObserver(measure);
    for (const child of Array.from(frame.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [view]);
  const limit = Math.max(height * MAX_GROWTH, height + MIN_ROOM);
  if (view !== "movil" && content > limit) return [ref, height];
  return [ref, Math.min(Math.max(height, content), limit)];
}
