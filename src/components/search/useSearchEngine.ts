import * as React from "react";
import type { SearchEngine, SearchOutcome } from "./searchEngine";

const NOTHING: SearchOutcome = { groups: [] };

/**
 * Corre el motor propio de una búsqueda: prepara el índice la primera vez que se abre y busca con lo
 * escrito sin frenar el tecleo (`useDeferredValue`).
 */
export function useSearchEngine(engine: SearchEngine | undefined, active: boolean, query: string): { outcome: SearchOutcome; isReady: boolean } {
  const [loaded, setLoaded] = React.useState<SearchEngine | undefined>(undefined);
  const isReady = Boolean(engine) && (!engine?.load || loaded === engine);
  React.useEffect(() => {
    if (!engine?.load || !active || loaded === engine) return;
    let isCurrent = true;
    engine.load().then(
      () => {
        if (isCurrent) setLoaded(engine);
      },
      // Si no llegó (sin conexión, versión nueva), se vuelve a pedir al abrir otra vez.
      () => undefined
    );
    return () => {
      isCurrent = false;
    };
  }, [engine, active, loaded]);
  const deferred = React.useDeferredValue(query);
  const outcome = React.useMemo(() => (engine && isReady && active && deferred ? engine.search(deferred) : NOTHING), [engine, isReady, active, deferred]);
  // Con la primera letra el valor diferido aún está vacío: sigue preparando, no es «nada».
  return { outcome, isReady: isReady && !(query && !deferred) };
}
