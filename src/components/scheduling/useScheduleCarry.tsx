import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import type { ScheduleEvent } from "./scheduleTypes";
import type { ScheduleDropIn } from "./useScheduleDrag";
import { isTouch, TOUCH_HOLD_MS, TOUCH_SLOP_PX } from "./dragGesture";

/** Lo que se lleva en la mano y dónde va el puntero. */
export interface Carrying {
  event: ScheduleEvent;
  x: number;
  y: number;
}

const DRAG_THRESHOLD_PX = 4;
/** Lo que se toca sin arrastrar: un botón dentro de la fila sigue siendo un botón. */
const CONTROLS = "button, a, input, select, textarea, [role='menuitem']";

/**
 * Llevar algo de fuera hasta un hueco de `ResourceDayGrid` (una persona de la lista de espera). Con el ratón se
 * arrastra; con el dedo, dejando pulsado. Escape lo suelta donde estaba. La rejilla enseña dónde caería y avisa
 * por `onEventDropIn`; `target` es la `ref` que se le pasó en `dropInRef`.
 *
 * Es un atajo: lo mismo tiene que poder hacerse con un botón, para quien usa el teclado.
 */
export function useScheduleCarry(target: React.RefObject<ScheduleDropIn | null>) {
  const [carrying, setCarrying] = React.useState<Carrying | null>(null);
  const stop = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stop.current?.(), []);

  const begin = (event: ScheduleEvent, down: React.PointerEvent<HTMLElement>) => {
    if (down.button !== 0 || (down.target instanceof Element && down.target.closest(CONTROLS))) return;
    stop.current?.();
    const { pointerId, clientX, clientY } = down;
    const touch = isTouch(down.pointerType);
    let active = false;
    let hold = 0;

    const show = (x: number, y: number) => {
      active = true;
      setCarrying({ event, x, y });
      target.current?.over(event, x, y);
    };
    const cleanup = () => {
      window.clearTimeout(hold);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("touchmove", onTouchMove);
      stop.current = null;
      setCarrying(null);
      target.current?.leave();
    };
    const onMove = (move: PointerEvent) => {
      if (move.pointerId !== pointerId) return;
      const travelled = Math.hypot(move.clientX - clientX, move.clientY - clientY);
      if (!active) {
        // Con el dedo, moverse antes de tiempo es desplazar la lista.
        if (touch && travelled > TOUCH_SLOP_PX) cleanup();
        if (touch || travelled < DRAG_THRESHOLD_PX) return;
      }
      move.preventDefault();
      show(move.clientX, move.clientY);
    };
    const onUp = (up: PointerEvent) => {
      if (up.pointerId !== pointerId) return;
      if (active && up.type !== "pointercancel") target.current?.drop(event, up.clientX, up.clientY);
      cleanup();
    };
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !active) return;
      key.stopPropagation();
      cleanup();
    };
    const onTouchMove = (move: TouchEvent) => {
      if (active && move.cancelable) move.preventDefault();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey, true);
    if (touch) {
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      hold = window.setTimeout(() => {
        navigator.vibrate?.(10);
        show(clientX, clientY);
      }, TOUCH_HOLD_MS);
    }
    stop.current = cleanup;
  };

  const bind = (event: ScheduleEvent) => ({ onPointerDown: (down: React.PointerEvent<HTMLElement>) => begin(event, down) });
  return { carrying, bind };
}

/** Lo que se lleva, junto al puntero: el nombre y qué se le hace. */
export function ScheduleCarryGhost({ carrying, className }: { carrying: Carrying | null; className?: string }) {
  if (!carrying) return null;
  return createPortal(
    <div
      aria-hidden="true"
      className={cn("pointer-events-none fixed left-0 top-0 z-toast max-w-56 rounded-lg border border-border bg-popover px-3 py-2 text-popover-foreground shadow-lg", className)}
      style={{ transform: `translate(${carrying.x + 12}px, ${carrying.y + 12}px)` }}
    >
      <p className="truncate text-sm font-medium">{carrying.event.title}</p>
      {carrying.event.subtitle && <p className="truncate text-xs text-text-secondary">{carrying.event.subtitle}</p>}
    </div>,
    document.body
  );
}
