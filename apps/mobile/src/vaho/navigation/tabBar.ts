import * as React from "react";

/**
 * Esconder la barra de pestañas mientras otra ocupa su sitio (la de selección). Se cuenta quién la
 * pide: si dos pantallas la esconden, no vuelve hasta que la sueltan las dos.
 */
let holders = 0;
const listeners = new Set<() => void>();

function change(by: 1 | -1) {
  holders += by;
  listeners.forEach((notify) => notify());
}

export function useHideTabBar(hidden: boolean): void {
  React.useEffect(() => {
    if (!hidden) return;
    change(1);
    return () => change(-1);
  }, [hidden]);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const isHidden = () => holders > 0;

export function useTabBarHidden(): boolean {
  return React.useSyncExternalStore(subscribe, isHidden, isHidden);
}
