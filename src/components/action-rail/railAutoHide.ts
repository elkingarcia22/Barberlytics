import * as React from "react";

/**
 * Whether the floating rail tucks itself away when the pointer leaves.
 *
 * Kept outside React on purpose: each screen mounts its own rail, so a
 * preference living in one of them would reset the moment the reader switched
 * tabs — the bar would forget it had been told to hide. This is one bar as far
 * as the reader is concerned, so it gets one piece of state, persisted so it
 * also survives a reload.
 */

const STORAGE_KEY = "thema.actionRail.autoHide.v1";

function read(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

let autoHide = read();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function setRailAutoHide(value: boolean): void {
  if (value === autoHide) return;
  autoHide = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Storage blocked — the session still works, just without persistence.
  }
  listeners.forEach((listener) => listener());
}

/** The shared preference, and the setter every rail's toggle calls. */
export function useRailAutoHide(): readonly [boolean, (value: boolean) => void] {
  const value = React.useSyncExternalStore(subscribe, () => autoHide, () => autoHide);
  return [value, setRailAutoHide];
}
