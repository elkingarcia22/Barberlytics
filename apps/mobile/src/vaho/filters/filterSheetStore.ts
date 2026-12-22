import * as React from "react";

/**
 * La hoja de filtros es una ruta (ola A: lo que tiene contenido es una pantalla con URL). Su contenido
 * lo pinta la pantalla que filtra, con su estado: aquí queda la función que lo pinta, con una clave que
 * va en la URL, y se avisa a la hoja cada vez que cambia.
 */
export interface FilterSheetEntry {
  title: string;
  count: number;
  resultCount?: number;
  /** El sustantivo para «Ver 12 clientes». */
  noun: string;
  nounPlural: string;
  onClear: () => void;
  render: () => React.ReactNode;
}

interface FilterSheetStore {
  entries: Map<string, FilterSheetEntry>;
  listeners: Set<() => void>;
}

// Un solo almacén por app, colgado de `globalThis`: el módulo puede cargarse dos veces (la ruta va en
// su propio trozo y Fast Refresh lo recarga), y con dos copias la hoja leía una y la pantalla escribía
// en la otra.
const STORE_KEY = "__vahoFilterSheets";
const holder = globalThis as typeof globalThis & { [STORE_KEY]?: FilterSheetStore };
const store: FilterSheetStore = (holder[STORE_KEY] ??= { entries: new Map(), listeners: new Set() });

export function setFilterSheet(id: string, entry: FilterSheetEntry): void {
  store.entries.set(id, entry);
  store.listeners.forEach((notify) => notify());
}

export function removeFilterSheet(id: string): void {
  store.entries.delete(id);
}

function subscribe(listener: () => void): () => void {
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}

/**
 * La foto es la entrada misma: cada cambio trae un objeto nuevo. Leerla aparte del hook no sirve: el
 * React Compiler (encendido en Expo 58) recuerda `entries.get(id)` mientras `id` no cambie.
 */
export function useFilterSheetEntry(id: string | undefined): FilterSheetEntry | undefined {
  const read = React.useCallback(() => (id ? store.entries.get(id) : undefined), [id]);
  return React.useSyncExternalStore(subscribe, read, read);
}
