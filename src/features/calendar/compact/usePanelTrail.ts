import * as React from "react";

/**
 * De dónde se vino, para que «Atrás» y «Cancelar» vuelvan un nivel en el teléfono: del cobro a la cita, de la cita
 * a la lista de cobros. En escritorio la agenda sigue a la vista y no hace falta: la pila se queda vacía.
 */
export function usePanelTrail<T>(enabled: boolean) {
  const [steps, setSteps] = React.useState<readonly T[]>([]);
  return React.useMemo(
    () => ({
      push: (step: T | null) => {
        if (enabled && step !== null) setSteps((current) => [...current, step]);
      },
      /** La ventana de antes, que sale de la pila. */
      pop: (): T | null => {
        setSteps((current) => current.slice(0, -1));
        return enabled ? (steps.at(-1) ?? null) : null;
      },
      clear: () => setSteps([]),
    }),
    [enabled, steps]
  );
}
