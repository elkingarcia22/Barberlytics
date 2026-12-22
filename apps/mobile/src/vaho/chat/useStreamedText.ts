import * as React from "react";
import { useReducedMotion } from "react-native-reanimated";

import { useScreenReader } from "./useScreenReader";

/** El ritmo de la web: dos palabras (con sus espacios) cada 40 ms. */
const TICK_MS = 40;
const PIECES_PER_TICK = 4;

/**
 * Enseña un texto palabra a palabra. Con lector de pantalla o «Reducir movimiento» sale entero.
 * `onDone` avisa al terminar.
 */
export function useStreamedText(text: string, active: boolean, onDone: () => void): { shown: string; done: boolean } {
  const whole = [useReducedMotion(), useScreenReader()].some(Boolean);
  const [count, setCount] = React.useState(0);
  const pieces = React.useMemo(() => text.split(/(\s+)/), [text]);
  const total = pieces.length;
  const latest = React.useRef(onDone);
  React.useEffect(() => {
    latest.current = onDone;
  });
  const streaming = active && !whole;

  React.useEffect(() => {
    if (active && whole) latest.current();
  }, [active, whole]);

  React.useEffect(() => {
    if (!streaming) return;
    let shown = 0;
    const timer = setInterval(() => {
      shown = Math.min(total, shown + PIECES_PER_TICK);
      setCount(shown);
      if (shown < total) return;
      clearInterval(timer);
      latest.current();
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [streaming, total]);

  const done = !streaming || count >= total;
  return { shown: done ? text : pieces.slice(0, count).join(""), done };
}
