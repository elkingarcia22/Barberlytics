import { router } from "expo-router";
import * as React from "react";

import type { IconName } from "@/icons/iconTypes";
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
  onValueChange: (value: string | string[]) => void;
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** `true` fuerza el buscador aunque haya pocas (searchable-select); `false` lo quita (las horas). */
  search?: boolean;
  /** Una línea sobre la lista: qué se elige y para qué. */
  description?: string;
  /** En la múltiple, el pie con lo que va sumando lo elegido: «2 servicios», «$ 45.000». */
  summary?: (value: readonly string[]) => { label: string; value?: string } | null;
  /** En la simple, lo que sigue después de elegir y volver: abrir el campo siguiente. */
  next?: () => void;
  /** La última fila: lo que se hace si no está en la lista («Crear cliente nuevo»). */
  footerAction?: { label: string; icon?: IconName; onPress: () => void };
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
