import { router } from "expo-router";
import * as React from "react";

import type { SelectOption } from "./selectTypes";

/**
 * La pantalla de selección es una ruta de la pila (se empuja, tiene atrás y gesto). Una ruta solo
 * recibe texto por la URL; las opciones (con fotos) y el `onChange` viven aquí, con una clave que va
 * en la URL. Se borran al cerrar la pantalla.
 */
export interface SelectionRequest {
  title: string;
  mode: "single" | "multiple";
  options: readonly SelectOption[];
  value: string | readonly string[] | null;
  onChange: (value: string | string[]) => void;
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** `true` fuerza el buscador aunque haya pocas (searchable-select); `false` lo quita (las horas). */
  search?: boolean;
}

const requests = new Map<string, SelectionRequest>();
let counter = 0;

/** Empuja la pantalla; `sheet` si ya se está dentro de una hoja. */
export function openSelection(request: SelectionRequest, presentation: "push" | "sheet" = "push"): void {
  const id = String(++counter);
  requests.set(id, request);
  router.push({ pathname: presentation === "sheet" ? "/seleccion-hoja/[id]" : "/seleccion/[id]", params: { id } });
}

export function useSelectionRequest(id: string | undefined): SelectionRequest | undefined {
  const request = id ? requests.get(id) : undefined;
  React.useEffect(() => () => {
    if (id) requests.delete(id);
  }, [id]);
  return request;
}
