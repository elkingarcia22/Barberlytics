import * as React from "react";

/**
 * Cómo mira las fichas quien lee la doc: en «web» o en «móvil». Se elige debajo del encabezado de
 * cada ficha y se recuerda en el navegador, así la siguiente ficha abre igual.
 */
export type DocsPlatform = "web" | "movil";

const KEY = "vaho.docs.platform";
const EVENT = "vaho:docs-platform";

function read(): DocsPlatform {
  try {
    return window.localStorage.getItem(KEY) === "movil" ? "movil" : "web";
  } catch {
    return "web";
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
  return React.useSyncExternalStore(subscribe, read, () => "web");
}
