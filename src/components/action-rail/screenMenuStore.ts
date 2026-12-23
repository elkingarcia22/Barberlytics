import * as React from "react";
import { useInSearchActionsScope } from "@/components/search";
import type { RailActionSpec } from "./railActions";

/**
 * Lo que la pantalla abierta deja en el «⋯» de la cabecera en pantalla chica.
 *
 * La barra vive con la pantalla y la cabecera con el marco: la barra publica aquí sus acciones y la cabecera las
 * lee. Solo publica la barra que está en el ancla del marco; un ejemplo suelto en la documentación no llega.
 */
const NONE: readonly RailActionSpec[] = [];
const published = new Map<symbol, readonly RailActionSpec[]>();
const listeners = new Set<() => void>();
let current: readonly RailActionSpec[] = NONE;

function emit(): void {
  current = published.size === 0 ? NONE : [...published.values()].flat();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Deja las acciones de la pantalla en el «⋯» mientras `enabled`. `force` es para quien no cuelga del ancla del marco. */
export function usePublishScreenMenu(actions: readonly RailActionSpec[], enabled: boolean, force = false): void {
  const inScope = useInSearchActionsScope();
  const active = enabled && (inScope || force);
  const [owner] = React.useState(() => Symbol("screen-menu"));

  // En cada pintado: las acciones cierran sobre el estado de la pantalla y una copia vieja haría lo de antes.
  React.useEffect(() => {
    if (!active) return;
    published.set(owner, actions);
    emit();
  });

  React.useEffect(() => {
    if (!active) return;
    return () => {
      published.delete(owner);
      emit();
    };
  }, [active, owner]);
}

/** Las acciones que la pantalla abierta deja en el «⋯». */
export function useScreenMenu(): readonly RailActionSpec[] {
  return React.useSyncExternalStore(subscribe, () => current, () => NONE);
}
