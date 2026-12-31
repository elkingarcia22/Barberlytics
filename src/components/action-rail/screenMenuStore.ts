import * as React from "react";
import { useInSearchActionsScope } from "@/components/search";
import type { RailActionSpec } from "./railActions";

/**
 * Las acciones de la pantalla abierta, en pantalla chica.
 *
 * La barra vive con la pantalla y la fila que las pinta, con la lista o con el marco: la barra publica aquí y la fila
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

/** Deja las acciones de la pantalla en su fila mientras `enabled`. `force` es para quien no cuelga del ancla del marco. */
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

/** Las acciones que la pantalla abierta deja en su fila, la principal incluida. */
export function useScreenMenu(): readonly RailActionSpec[] {
  return React.useSyncExternalStore(subscribe, () => current, () => NONE);
}

/**
 * Quién pinta la fila, de quien más cerca está de lo que se hace a quien siempre está: la lista principal, el marco
 * del módulo, la cabecera de la página y, si no hay nada de eso, el marco de la app.
 */
const PLACES = { shell: 0, header: 1, module: 2, list: 3 } as const;
export type ScreenActionsPlace = keyof typeof PLACES;

const places = new Map<symbol, ScreenActionsPlace>();
const placeListeners = new Set<() => void>();
let winner: symbol | null = null;

function electPlace(): void {
  // Entre dos del mismo sitio gana la primera que llegó.
  winner = [...places].reduce<readonly [symbol, ScreenActionsPlace] | null>((best, entry) => (best === null || PLACES[entry[1]] > PLACES[best[1]] ? entry : best), null)?.[0] ?? null;
  placeListeners.forEach((listener) => listener());
}

function subscribePlace(listener: () => void): () => void {
  placeListeners.add(listener);
  return () => {
    placeListeners.delete(listener);
  };
}

/** Pide pintar la fila de acciones desde este sitio. Dice si le toca: solo la pinta uno a la vez. */
export function useScreenActionsPlace(place: ScreenActionsPlace, enabled: boolean): boolean {
  const [owner] = React.useState(() => Symbol(place));
  React.useLayoutEffect(() => {
    if (!enabled) return;
    places.set(owner, place);
    electPlace();
    return () => {
      places.delete(owner);
      electPlace();
    };
  }, [enabled, owner, place]);
  return React.useSyncExternalStore(subscribePlace, () => winner === owner, () => false) && enabled;
}
