import * as React from "react";

/** Lo que ocupan los hijos en una sola línea, con sus separaciones, quepan o no. */
function contentWidth(row: HTMLElement): number {
  const children = [...row.children].filter((child): child is HTMLElement => child instanceof HTMLElement && child.offsetWidth > 0);
  const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
  return children.reduce((sum, child) => sum + child.offsetWidth, 0) + gap * Math.max(0, children.length - 1);
}

/**
 * Cuántos pasos hay que plegar una fila para que quepa en una línea: 0 es entera y `steps`, plegada del todo. Se mide lo que
 * hay dentro y no el ancho de la pantalla, así que sirve igual si lo que quita sitio es un panel lateral, un texto más largo o
 * la letra agrandada. Al volver el sitio se despliega solo. Los hijos de la fila no pueden encogerse (`shrink-0`).
 */
export function useFoldToFit(steps: number): { ref: React.RefObject<HTMLDivElement | null>; folded: number } {
  const ref = React.useRef<HTMLDivElement>(null);
  const [folded, setFolded] = React.useState(0);
  /** Lo que ahorró cada paso: dice cuánto sitio hace falta para deshacerlo. */
  const saved = React.useRef<number[]>([]);
  const last = React.useRef({ folded: 0, width: 0 });

  const measure = React.useCallback(() => {
    const row = ref.current;
    // Sin medidas (pruebas, pestaña oculta) se queda como está.
    if (!row || row.clientWidth === 0) return;
    const width = contentWidth(row);
    if (last.current.folded === folded - 1) saved.current[folded] = Math.max(0, last.current.width - width);
    last.current = { folded, width };
    if (width > row.clientWidth && folded < steps) setFolded(folded + 1);
    else if (folded > 0 && width + (saved.current[folded] ?? Infinity) <= row.clientWidth) setFolded(folded - 1);
  }, [folded, steps]);

  // Antes de pintar: no se ve la fila partida y luego arreglada.
  React.useLayoutEffect(() => {
    measure();
    const row = ref.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    for (const child of row.children) observer.observe(child);
    return () => observer.disconnect();
  });

  return { ref, folded };
}
