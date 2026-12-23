import * as React from "react";

/** Cuánto hay que deslizar, en cuánto tiempo y cuánto más de lado que de alto para que cuente como pasar de día. */
const MIN_DISTANCE_PX = 60;
const MAX_DURATION_MS = 700;
const HORIZONTAL_RATIO = 1.6;

type TouchHandlers = Pick<React.HTMLAttributes<HTMLElement>, "onTouchStart" | "onTouchEnd">;

/** Lo que ya se desplaza a lo ancho (la semana por horas, una tira de chips) se queda con su gesto. */
function scrollsSideways(target: EventTarget | null, root: HTMLElement): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== root) {
    if (node.scrollWidth > node.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(node).overflowX)) return true;
    node = node.parentElement;
  }
  return false;
}

/** Deslizar de lado para pasar de día, como en la app. Es un atajo: las flechas de la fecha hacen lo mismo. */
export function useDaySwipe(enabled: boolean, onStep: (direction: 1 | -1) => void): TouchHandlers {
  const start = React.useRef<{ x: number; y: number; at: number } | null>(null);
  if (!enabled) return {};
  return {
    onTouchStart: (event) => {
      const [touch] = Array.from(event.touches);
      start.current = event.touches.length === 1 && !scrollsSideways(event.target, event.currentTarget) ? { x: touch.clientX, y: touch.clientY, at: event.timeStamp } : null;
    },
    onTouchEnd: (event) => {
      const from = start.current;
      start.current = null;
      const [touch] = Array.from(event.changedTouches);
      if (!from || !touch || event.timeStamp - from.at > MAX_DURATION_MS) return;
      const dx = touch.clientX - from.x;
      if (Math.abs(dx) < MIN_DISTANCE_PX || Math.abs(dx) < Math.abs(touch.clientY - from.y) * HORIZONTAL_RATIO) return;
      onStep(dx < 0 ? 1 : -1);
    },
  };
}
