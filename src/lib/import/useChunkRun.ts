import * as React from "react";
import { describeError } from "@/lib/api";

/** Lo que hace falta saber de una importación para cargarla por tandas. */
export interface ChunkedImport {
  id: string;
  status: string;
  processed: number;
}

export interface ChunkRunSteps<T extends ChunkedImport> {
  start: (id: string) => Promise<T>;
  /** Guarda la tanda que sigue a `offset` y devuelve por dónde va. */
  chunk: (id: string, offset: number) => Promise<T>;
  /** Al terminar, cancelar o cortarse: refresca lo que cambió. */
  onSettled: () => void;
}

export interface ChunkRun<T extends ChunkedImport> {
  /** Por dónde va, con las cifras de toda la importación. */
  item: T;
  running: boolean;
  /** Se cortó: lo guardado se queda y se puede seguir. */
  error: string | null;
  run: () => void;
  cancel: () => void;
}

/**
 * Carga una importación por tandas. La cuenta la lleva el servidor (`processed`), así que cancelar, cerrar o perder la
 * conexión no pierde ni repite nada. Solo hay una carga a la vez, aunque se toque dos veces.
 */
export function useChunkRun<T extends ChunkedImport>(initial: T, steps: ChunkRunSteps<T>): ChunkRun<T> {
  const [item, setItem] = React.useState(initial);
  const [running, setRunning] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const active = React.useRef<symbol | null>(null);
  const stepsRef = React.useRef(steps);
  React.useEffect(() => {
    stepsRef.current = steps;
  });

  const run = async (): Promise<void> => {
    if (active.current) return;
    const turn = Symbol("import");
    active.current = turn;
    setRunning(true);
    setError(null);
    try {
      let current = item.status === "running" ? item : await stepsRef.current.start(item.id);
      while (active.current === turn && current.status === "running") {
        current = await stepsRef.current.chunk(current.id, current.processed);
        setItem(current);
      }
    } catch (failure: unknown) {
      if (active.current === turn) setError(describeError(failure).description);
    } finally {
      if (active.current === turn) active.current = null;
      setRunning(false);
      stepsRef.current.onSettled();
    }
  };
  const cancel = (): void => {
    active.current = null;
  };

  // Al cerrar el cajón se deja de pedir tandas.
  React.useEffect(
    () => () => {
      active.current = null;
    },
    []
  );
  // Nada sigue cargando sin esta pantalla: el navegador pregunta antes de cerrarla.
  React.useEffect(() => {
    if (!running) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  return { item, running, error, run: () => void run(), cancel };
}
