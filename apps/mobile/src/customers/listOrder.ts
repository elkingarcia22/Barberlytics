import * as React from "react";

/** El orden de la lista con sus filtros, para que las flechas de la ficha recorran lo mismo que se estaba viendo. */
let ids: readonly string[] = [];
const listeners = new Set<() => void>();

export function setListOrder(next: readonly string[]): void {
  ids = next;
  listeners.forEach((listener) => listener());
}

export function useListOrder(): readonly string[] {
  return React.useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => ids,
    () => ids,
  );
}
