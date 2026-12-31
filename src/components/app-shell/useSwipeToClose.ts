import * as React from "react";

/** Cuánto hay que correr el menú hacia la izquierda para que se cierre al soltar. */
const DISMISS_DISTANCE_PX = 72;
/** O lo rápido: un tirón corto también cierra (px por ms)… */
const DISMISS_VELOCITY = 0.5;
/** …si corre al menos esto. */
const MIN_FLICK_DISTANCE_PX = 28;
/** Hasta aquí no se sabe si el dedo va de lado o está bajando por la lista. */
const DIRECTION_SLOP_PX = 8;

interface Swipe {
  startX: number;
  startY: number;
  startTime: number;
  offset: number;
  /** `null` mientras no se sabe hacia dónde va el dedo. */
  horizontal: boolean | null;
}

/**
 * El menú del teléfono se cierra empujándolo hacia la izquierda, por donde entró. Bajar por la lista sigue
 * siendo bajar: el gesto solo empieza si el dedo va más de lado que de arriba abajo. Quien no puede
 * deslizar tiene la pantalla oscurecida, que al tocarla también cierra.
 */
export function useSwipeToClose(ref: React.RefObject<HTMLElement | null>, enabled: boolean, onClose?: () => void): void {
  const close = React.useRef(onClose);
  React.useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    const panel = ref.current;
    if (!panel || !enabled) return;
    let swipe: Swipe | null = null;

    const reset = () => {
      swipe = null;
      // Sin estilos propios vuelve a mandar la clase: abierto en su sitio o cerrado fuera, con su transición.
      panel.style.transition = "";
      panel.style.transform = "";
    };
    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return reset();
      const touch = event.touches[0];
      swipe = { startX: touch.clientX, startY: touch.clientY, startTime: event.timeStamp, offset: 0, horizontal: null };
    };
    const onMove = (event: TouchEvent) => {
      if (!swipe) return;
      const deltaX = event.touches[0].clientX - swipe.startX;
      const deltaY = event.touches[0].clientY - swipe.startY;
      if (swipe.horizontal === null) {
        if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < DIRECTION_SLOP_PX) return;
        const horizontal = deltaX < 0 && Math.abs(deltaX) > Math.abs(deltaY);
        if (!horizontal) {
          swipe = null;
          return;
        }
        swipe = { ...swipe, horizontal };
        panel.style.transition = "none";
      }
      if (event.cancelable) event.preventDefault();
      const offset = Math.min(0, deltaX);
      swipe = { ...swipe, offset };
      panel.style.transform = `translateX(${offset}px)`;
    };
    const onEnd = (event: TouchEvent) => {
      if (!swipe) return;
      const distance = swipe.horizontal ? -swipe.offset : 0;
      const elapsed = Math.max(1, event.timeStamp - swipe.startTime);
      reset();
      const flick = distance >= MIN_FLICK_DISTANCE_PX && distance / elapsed > DISMISS_VELOCITY;
      if (distance > DISMISS_DISTANCE_PX || flick) close.current?.();
    };

    panel.addEventListener("touchstart", onStart, { passive: true });
    // Sin `passive: false` no se podría frenar el desplazamiento de la lista mientras el menú se corre.
    panel.addEventListener("touchmove", onMove, { passive: false });
    panel.addEventListener("touchend", onEnd);
    panel.addEventListener("touchcancel", reset);
    return () => {
      reset();
      panel.removeEventListener("touchstart", onStart);
      panel.removeEventListener("touchmove", onMove);
      panel.removeEventListener("touchend", onEnd);
      panel.removeEventListener("touchcancel", reset);
    };
  }, [ref, enabled]);
}
