import * as React from "react";
import type { ScrollView, View } from "react-native";

/** A esta distancia del borde la agenda empieza a correr sola, y como mucho a este paso por cuadro. */
const EDGE = 64;
const MAX_STEP = 9;
const FRAME_MS = 16;

/** Cuánto correr con el dedo en `at`, entre `from` y `to`: más cuanto más cerca del borde. */
export function edgeStep(at: number, from: number, to: number): number {
  const before = from + EDGE - at;
  const after = at - (to - EDGE);
  const depth = Math.max(before, after);
  if (depth <= 0 || to - from < EDGE * 2) return 0;
  return Math.sign(after - before) * Math.ceil(Math.min(1, depth / EDGE) * MAX_STEP);
}

export interface DragScroller {
  /** Empieza un arrastre: `onScroll` recibe cuánto ha corrido la agenda desde entonces. */
  begin: (onScroll: (x: number, y: number) => void) => void;
  /** Dónde está el dedo en la pantalla. */
  track: (x: number, y: number) => void;
  end: () => void;
}

interface Axis {
  scroll: React.RefObject<React.ComponentRef<typeof ScrollView> | null>;
  /** Dónde va y hasta dónde puede llegar. */
  position: React.RefObject<{ offset: number; max: number }>;
}

/** Mientras se arrastra una tarjeta, la agenda no se mueve con el dedo: corre sola al llegar a un borde. */
export function useDragScroll(frame: React.RefObject<React.ComponentRef<typeof View> | null>, vertical: Axis, horizontal: Axis): DragScroller {
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const finger = React.useRef<{ x: number; y: number } | null>(null);
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    finger.current = null;
  };
  React.useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const push = ({ scroll, position }: Axis, step: number, axis: "x" | "y"): number => {
    const { offset, max } = position.current;
    const next = Math.max(0, Math.min(max, offset + step));
    if (next === offset) return 0;
    position.current = { offset: next, max };
    scroll.current?.scrollTo({ [axis]: next, animated: false });
    return next - offset;
  };

  return {
    begin: (onScroll) => {
      stop();
      const moved = { x: 0, y: 0 };
      frame.current?.measureInWindow((left, top, width, height) => {
        if (timer.current) clearInterval(timer.current);
        timer.current = setInterval(() => {
          if (!finger.current) return;
          const x = push(horizontal, edgeStep(finger.current.x, left, left + width), "x");
          const y = push(vertical, edgeStep(finger.current.y, top, top + height), "y");
          if (!x && !y) return;
          moved.x += x;
          moved.y += y;
          onScroll(moved.x, moved.y);
        }, FRAME_MS);
      });
    },
    track: (x, y) => {
      finger.current = { x, y };
    },
    end: stop,
  };
}
