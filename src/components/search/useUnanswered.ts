import * as React from "react";
import type { SearchEngine, SearchOutcome } from "./searchEngine";

/** Lo que se espera quieto para dar por escrita una búsqueda. */
const SETTLE_MS = 800;

/**
 * Avisa al motor de lo que se buscó y no tuvo respuesta. Una búsqueda a medio escribir no cuenta: se
 * avisa al cerrar o al empezar otra distinta, y no si se siguió escribiendo hasta encontrarlo.
 */
export function useUnanswered(engine: SearchEngine | undefined, open: boolean, query: string, outcome: SearchOutcome, isReady: boolean) {
  const pending = React.useRef<string | undefined>(undefined);

  const flush = React.useCallback(() => {
    const last = pending.current;
    pending.current = undefined;
    if (last) engine?.report?.({ query: last, reason: "unanswered" });
  }, [engine]);

  React.useEffect(() => {
    if (!open) return flush();
    if (!query || !isReady) return;
    const last = pending.current;
    // Otra búsqueda, no la misma con más o menos letras.
    if (last && !query.startsWith(last) && !last.startsWith(query)) flush();
    const timer = setTimeout(() => {
      // Borrando letra a letra se pasa por trozos de lo que ya se buscó: vale lo entero.
      if (pending.current && pending.current !== query && pending.current.startsWith(query)) return;
      pending.current = outcome.unanswered ? query : undefined;
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [open, query, outcome, isReady, flush]);

  /** Se abrió un resultado o ya se avisó a mano: lo pendiente no se cuenta. */
  return React.useCallback(() => {
    pending.current = undefined;
  }, []);
}
