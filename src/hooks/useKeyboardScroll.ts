import * as React from "react";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

function update(element: HTMLElement) {
  const overflows = element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1;
  // Lo que está dentro de `inert` no recibe foco: no sirve de parada.
  const hasStop = Array.from(element.querySelectorAll(FOCUSABLE)).some((stop) => !stop.closest("[inert]"));
  if (overflows && !hasStop) element.tabIndex = 0;
  else element.removeAttribute("tabindex");
}

/**
 * Deja recorrer con el teclado una zona con desplazamiento que no tiene nada enfocable dentro (un texto
 * largo, una tabla de solo lectura): entra en el orden de Tab solo mientras se desborda. Si ya hay un botón
 * o un enlace dentro, el foco llega por ahí y no suma una parada de más.
 *
 *   <div ref={useKeyboardScroll()} className="overflow-y-auto">
 */
export function useKeyboardScroll(): React.RefCallback<HTMLElement> {
  return React.useCallback((element: HTMLElement | null) => {
    if (!element) return;
    update(element);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => update(element));
    observer.observe(element);
    // Lo que se desborda es el contenido: al crecer (llegan filas) la zona no cambia de tamaño, él sí.
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);
}
