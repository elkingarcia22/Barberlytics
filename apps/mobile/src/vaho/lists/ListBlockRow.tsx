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

/** Los lados, siempre; las esquinas, solo la primera y la última. Cada fila monta 1 px bajo la siguiente: si no, el alto con decimales deja ver el fondo entre dos y la línea sale cortada. */
export const listBlockRowClass = (first: boolean, last: boolean) => cn("mx-page overflow-hidden border-x", LIST_BLOCK, first && "rounded-t-2xl border-t", last ? "rounded-b-2xl border-b" : "-mb-px pb-px");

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

/** RecordCard: el marco de un registro. Recorta lo de dentro, así las acciones al deslizar siguen sus esquinas. */
export function RecordCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return <View className={cn("overflow-hidden rounded-2xl border", LIST_BLOCK, className)}>{children}</View>;
}
