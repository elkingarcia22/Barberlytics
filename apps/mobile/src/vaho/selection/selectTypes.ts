import type * as React from "react";

/**
 * Lo común de Select, MultiSelect y la pantalla de selección (ola C, decisión 3). La pieza elige
 * sola la forma por las opciones: la pantalla no escribe `if`.
 */
export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  /** Una segunda línea: «Libre a las 3:30 p. m.». Con detalle no cabe en un menú. */
  detail?: string;
  /** Foto o icono a la izquierda. Con él tampoco cabe en un menú. */
  leading?: React.ReactNode;
  disabled?: boolean;
  /** Agrupa la lista con un título («Centro», «Norte»). */
  section?: string;
}

export type SelectPresentation = "auto" | "menu" | "screen";

/** Hasta aquí, el menú del sistema; desde 8, la pantalla de selección. Medir en un iPhone SE. */
export const MENU_MAX_OPTIONS = 7;
/** Con más de esto, la pantalla lleva buscador (como `searchable-select` en la web). */
export const SEARCH_FROM_OPTIONS = 10;

export function usesMenu(options: readonly SelectOption[], presentation: SelectPresentation = "auto"): boolean {
  if (presentation !== "auto") return presentation === "menu";
  if (options.length > MENU_MAX_OPTIONS) return false;
  return options.every((option) => !option.detail && !option.leading && !option.section);
}

export function needsSearch(count: number): boolean {
  return count > SEARCH_FROM_OPTIONS;
}
