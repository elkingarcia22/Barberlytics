import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Cuánto tarda cada letra en escribirse. */
export const TYPE_MS = 26;

/**
 * Escribe `text` letra por letra a partir de `delay`. Devuelve lo escrito hasta ahora y si ya
 * terminó. Con «reducir movimiento», el texto sale entero de una vez.
 */
export function useTypewriter(text: string, delay = 0): { shown: string; done: boolean } {
  const reduced = useReducedMotion();
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    setCount(0);
    if (reduced) return;
    let timer = window.setTimeout(function tick() {
      setCount((current) => {
        if (current >= text.length) return current;
        timer = window.setTimeout(tick, TYPE_MS);
        return current + 1;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [text, delay, reduced]);

  const length = reduced ? text.length : count;
  return { shown: text.slice(0, length), done: length >= text.length };
}
