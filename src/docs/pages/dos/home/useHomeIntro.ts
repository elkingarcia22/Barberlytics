import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Los tres tiempos de la entrada:
 * `smoke` el humo se vuelve la V, en el centro · `name` la V hace sitio y sale el nombre ·
 * `done` llegan el humo de fondo y los elementos.
 */
export type HomeIntroPhase = "smoke" | "name" | "done";

/** Lo que tarda en salir el nombre antes de que entre lo demás. */
const NAME_MS = 750;
/** Pase lo que pase (pestaña en segundo plano, WebGL colgado), la portada no se queda sin buscador. */
const SAFETY_MS = 6000;
/** Quien ya va a lo suyo no espera a la animación. */
const SKIP_EVENTS = ["pointerdown", "keydown", "wheel", "touchmove"] as const;

/** Se ve una vez por carga: al volver a la portada desde otra página ya está puesta. */
let hasPlayed = false;

export interface HomeIntro {
  phase: HomeIntroPhase;
  /** Cambia en cada repetición: sirve de `key` para empezar el humo de cero. */
  take: number;
  onFormed: () => void;
  replay: () => void;
}

export interface HomeIntroOptions {
  /** Una vez por carga (la portada). Sin ello, cada montaje la reproduce. */
  once?: boolean;
  /** Cualquier gesto la termina. En un escenario dentro de una página no: el scroll la mataría. */
  skippable?: boolean;
}

export function useHomeIntro({ once = true, skippable = true }: HomeIntroOptions = {}): HomeIntro {
  const reduced = useReducedMotion();
  const [state, setState] = React.useState<{ phase: HomeIntroPhase; take: number }>(() => ({ phase: once && hasPlayed ? "done" : "smoke", take: 0 }));
  const phase: HomeIntroPhase = reduced ? "done" : state.phase;

  const finish = React.useCallback(() => setState((current) => ({ ...current, phase: "done" })), []);
  const onFormed = React.useCallback(() => setState((current) => (current.phase === "smoke" ? { ...current, phase: "name" } : current)), []);
  const replay = React.useCallback(() => setState((current) => ({ phase: "smoke", take: current.take + 1 })), []);

  React.useEffect(() => {
    if (phase === "done") {
      if (once) hasPlayed = true;
      return;
    }
    const timer = window.setTimeout(finish, phase === "name" ? NAME_MS : SAFETY_MS);
    if (skippable) for (const name of SKIP_EVENTS) window.addEventListener(name, finish, { passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const name of SKIP_EVENTS) window.removeEventListener(name, finish);
    };
  }, [phase, finish, once, skippable]);

  return { phase, take: state.take, onFormed, replay };
}
