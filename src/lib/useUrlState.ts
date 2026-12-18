import * as React from "react";
import { useSearchParams } from "react-router";

/** Un valor de la URL: `null` (o el valor por defecto) lo quita para que el enlace quede corto. */
export type UrlValue = string | null | undefined;

/**
 * Escribe valores en la búsqueda de la URL sin tocar los demás. Lo que es `null`, `undefined`, vacío
 * o igual a su valor por defecto se borra: una pestaña o un filtro que no cambian nada no ensucian el
 * enlace que se comparte.
 */
export function writeUrlParams(current: URLSearchParams, values: Readonly<Record<string, UrlValue>>, defaults: Readonly<Record<string, string>> = {}): URLSearchParams {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(values)) {
    if (value === null || value === undefined || value === "" || value === defaults[key]) next.delete(key);
    else next.set(key, value);
  }
  return next;
}

export interface UrlState {
  params: URLSearchParams;
  /** Lee un valor, o su valor por defecto si no está. */
  get: (key: string) => string | null;
  /** Cambia un valor. Reemplaza la entrada del historial: filtrar no deja un «atrás» por cada clic. */
  set: (key: string, value: UrlValue) => void;
  /** Cambia varios a la vez, en una sola navegación. */
  setMany: (values: Readonly<Record<string, UrlValue>>) => void;
}

/**
 * El estado de una pantalla que vive en la URL —la pestaña, la vista, los filtros, lo que está
 * abierto—, para que un enlace lleve a lo mismo que se ve. Sustituye al `setParam` que cada pantalla
 * escribía a mano.
 *
 * @example
 * const url = useUrlState({ vista: "all" });
 * url.set("vista", view); // «all» no sale en la URL
 */
export function useUrlState(defaults: Readonly<Record<string, string>> = {}): UrlState {
  const [params, setParams] = useSearchParams();
  // Los valores por defecto suelen llegar como literal: se comparan por contenido, no por referencia.
  const defaultsKey = JSON.stringify(defaults);
  const stableDefaults = React.useMemo(() => JSON.parse(defaultsKey) as Record<string, string>, [defaultsKey]);

  const setMany = React.useCallback(
    (values: Readonly<Record<string, UrlValue>>) => setParams((current) => writeUrlParams(current, values, stableDefaults), { replace: true }),
    [setParams, stableDefaults]
  );
  const set = React.useCallback((key: string, value: UrlValue) => setMany({ [key]: value }), [setMany]);
  const get = React.useCallback((key: string) => params.get(key) ?? stableDefaults[key] ?? null, [params, stableDefaults]);

  return { params, get, set, setMany };
}
