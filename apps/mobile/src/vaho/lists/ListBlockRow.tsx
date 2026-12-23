import type * as React from "react";
import { View } from "react-native";

import { cn } from "~/vaho/utils";

/** El borde y el fondo del bloque: los mismos en tres filas (`ListSection`) que en trescientas (`DataList`). */
export const LIST_BLOCK = "border-border/60 bg-card";

export interface ListBlockRowProps {
  /** La primera del bloque: cierra por arriba. */
  first: boolean;
  /** La última: cierra por abajo. */
  last: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Los lados, siempre; las esquinas, solo la primera y la última. */
export const listBlockRowClass = (first: boolean, last: boolean) => cn("mx-page overflow-hidden border-x", LIST_BLOCK, first && "rounded-t-2xl border-t", last && "rounded-b-2xl border-b");

/**
 * ListBlockRow: una fila de una lista que se recicla (FlashList, SectionList). El bloque no puede ser
 * una caja alrededor de todas, así que cada fila dibuja su trozo: los lados siempre, y las esquinas la
 * primera y la última. Recorta lo de dentro: al deslizar, las acciones no se salen del bloque.
 *
 * Es la única pieza de lista con el margen de la pantalla puesto: la lista ocupa todo el ancho para que
 * se desplace desde el borde.
 */
export function ListBlockRow({ first, last, className, children }: ListBlockRowProps) {
  return <View className={cn(listBlockRowClass(first, last), className)}>{children}</View>;
}
