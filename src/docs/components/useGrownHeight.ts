import * as React from "react";
import { usePlatformView } from "../mobile/platformViewState";

/** Cuánto puede crecer el marco: más allá, lo que asoma es un recorte a propósito. */
const MAX_GROWTH = 1.5;
const MIN_ROOM = 80;

/**
 * El alto de un marco de muestra. Las piezas crecen con las medidas de la app, así que con «Móvil» el marco
 * crece con ellas en vez de cortarlas por abajo; en la web conserva el alto que pidió la ficha.
 */
export function useGrownHeight<T extends HTMLElement>(height: number): readonly [React.RefObject<T | null>, number] {
  const ref = React.useRef<T>(null);
  const { view } = usePlatformView();
  const [content, setContent] = React.useState(0);
  React.useLayoutEffect(() => {
    const frame = ref.current;
    if (view !== "movil" || !frame) return;
    const measure = () => setContent(frame.scrollHeight);
    measure();
    const observer = new ResizeObserver(measure);
    for (const child of Array.from(frame.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [view]);
  const limit = Math.max(height * MAX_GROWTH, height + MIN_ROOM);
  return [ref, view === "movil" ? Math.min(Math.max(height, content), limit) : height];
}
