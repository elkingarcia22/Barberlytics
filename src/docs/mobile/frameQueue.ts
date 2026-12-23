import * as React from "react";

/** Cuántos marcos arrancan a la vez. Comparten el hilo con la doc: con más, todos tardan y la página se traba. */
const AT_ONCE = 2;
/** Se empieza a cargar un poco antes de que la pieza asome. */
const NEAR = "500px 0px";
/** Un marco que no contesta no puede dejar a los demás esperando. */
const GIVE_UP_MS = 6000;

interface Turn {
  node: HTMLElement;
  start: () => void;
}

const waiting = new Set<Turn>();
const running = new Set<Turn>();

const distanceToCenter = ({ node }: Turn) => {
  const box = node.getBoundingClientRect();
  return Math.abs(box.top + box.height / 2 - window.innerHeight / 2);
};

/** Deja pasar a los que caben, primero lo que está más a la vista. */
function advance() {
  while (running.size < AT_ONCE && waiting.size > 0) {
    const next = [...waiting].reduce((best, turn) => (distanceToCenter(turn) < distanceToCenter(best) ? turn : best));
    waiting.delete(next);
    running.add(next);
    next.start();
  }
}

function leave(turn: Turn) {
  waiting.delete(turn);
  if (running.delete(turn)) advance();
}

/** Cierto cuando le toca cargar a este marco. `done` dice que ya se pintó y deja pasar al siguiente. */
export function useFrameTurn(holder: React.RefObject<HTMLElement | null>, done: boolean): boolean {
  const [isMine, setIsMine] = React.useState(() => typeof IntersectionObserver === "undefined");
  const turnRef = React.useRef<Turn | null>(null);

  React.useEffect(() => {
    const node = holder.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    let timer = 0;
    const turn: Turn = {
      node,
      start: () => {
        setIsMine(true);
        timer = window.setTimeout(() => leave(turn), GIVE_UP_MS);
      },
    };
    turnRef.current = turn;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (running.has(turn)) return;
        if (entry.isIntersecting) waiting.add(turn);
        else waiting.delete(turn);
        // En el siguiente turno: así se comparan todas las que asoman a la vez.
        window.setTimeout(advance, 0);
      },
      { rootMargin: NEAR }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      leave(turn);
    };
  }, [holder]);

  React.useEffect(() => {
    if (done && turnRef.current) leave(turnRef.current);
  }, [done]);

  return isMine;
}
