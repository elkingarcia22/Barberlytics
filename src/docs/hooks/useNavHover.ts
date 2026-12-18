import * as React from "react";

/** Cuánto hay que quedarse en un ítem: al recorrer la lista de largo no se monta nada. */
const OPEN_MS = 260;
/** Con la tarjeta ya abierta, pasar de un ítem a otro es casi inmediato. */
const SWITCH_MS = 90;
const CLOSE_MS = 120;

export interface NavHover {
  id: string;
  rect: DOMRect;
}

/**
 * Sobre qué ítem del menú está el ratón o el foco del teclado. Escucha una sola vez en el documento
 * (las filas del shell llevan `data-nav-id`), así sirve igual para el panel abierto, un nivel
 * interior o el desplegable del rail. El dedo no cuenta: tocar ya navega.
 */
export function useNavHover(accepts: (id: string) => boolean): { hover: NavHover | null; close: () => void } {
  const [hover, setHover] = React.useState<NavHover | null>(null);
  const timer = React.useRef(0);
  const row = React.useRef<Element | null>(null);
  const isOpen = React.useRef(false);

  const close = React.useCallback(() => {
    window.clearTimeout(timer.current);
    row.current = null;
    isOpen.current = false;
    setHover(null);
  }, []);

  React.useEffect(() => {
    const aim = (target: EventTarget | null) => {
      const found = target instanceof Element ? target.closest("[data-nav-id]") : null;
      const id = found?.getAttribute("data-nav-id") ?? "";
      const next = found && accepts(id) ? found : null;
      if (next === row.current) return;
      row.current = next;
      window.clearTimeout(timer.current);
      if (!next) {
        if (isOpen.current) timer.current = window.setTimeout(close, CLOSE_MS);
        return;
      }
      timer.current = window.setTimeout(
        () => {
          if (!next.isConnected) return close();
          isOpen.current = true;
          setHover({ id, rect: next.getBoundingClientRect() });
        },
        isOpen.current ? SWITCH_MS : OPEN_MS
      );
    };
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "touch") aim(event.target);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches(":focus-visible")) aim(event.target);
    };
    // Solo el scroll del propio menú: una pieza de la vista previa también puede desplazarse sola.
    const onScroll = (event: Event) => {
      if (row.current && event.target instanceof Node && event.target.contains(row.current)) close();
    };
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", close, true);
    document.addEventListener("scroll", onScroll, true);
    document.documentElement.addEventListener("pointerleave", close);
    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", close, true);
      document.removeEventListener("scroll", onScroll, true);
      document.documentElement.removeEventListener("pointerleave", close);
    };
  }, [accepts, close]);

  return { hover, close };
}
