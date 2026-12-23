import * as React from "react";

const TICK_MS = 500;

/** Una cuenta atrás en segundos. Mira el reloj, no los tics: con la app en el fondo los temporizadores se paran. */
export function useCountdown(): { left: number; start: (seconds: number) => void } {
  const [endsAt, setEndsAt] = React.useState<number | null>(null);
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) setEndsAt(null);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [endsAt]);
  const start = React.useCallback((seconds: number) => {
    setLeft(seconds);
    setEndsAt(Date.now() + seconds * 1000);
  }, []);
  return { left, start };
}
