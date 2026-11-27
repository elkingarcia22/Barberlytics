import * as React from "react";

/**
 * El ancho de un elemento, medido en vivo (el gemelo de `useElementHeight`).
 *
 * Sirve cuando lo que decide es el sitio que de verdad tiene una pieza y no el de la ventana: con el menú lateral
 * abierto o cerrado, la misma pantalla deja anchos muy distintos a su contenido.
 */
export function useElementWidth(ref: React.RefObject<HTMLElement | null>): number {
  const [width, setWidth] = React.useState(0);

  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    const measure = () => setWidth(node.getBoundingClientRect().width);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}
