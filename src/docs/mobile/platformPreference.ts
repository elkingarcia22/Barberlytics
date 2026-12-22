import * as React from "react";

/**
 * La plataforma que mira quien lee la doc: «web», «móvil» o «todas». Filtra el menú y ordena las
 * fichas (con «móvil», cada sección muestra la pieza en el teléfono). Se recuerda en el navegador.
 */
export type DocsPlatform = "todas" | "web" | "movil";

const KEY = "vaho.docs.platform";
const EVENT = "vaho:docs-platform";
const VALUES: readonly DocsPlatform[] = ["todas", "web", "movil"];

function read(): DocsPlatform {
  try {
    const stored = window.localStorage.getItem(KEY);
    return VALUES.includes(stored as DocsPlatform) ? (stored as DocsPlatform) : "todas";
  } catch {
    return "todas";
  }
}

export function setDocsPlatform(next: DocsPlatform): void {
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* sin almacenamiento (modo privado): dura lo que dure la pestaña */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useDocsPlatform(): DocsPlatform {
  return React.useSyncExternalStore(subscribe, read, () => "todas");
}
