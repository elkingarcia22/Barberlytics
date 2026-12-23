import * as React from "react";
import { ScrollView, View } from "react-native";

import { Chip } from "~/vaho/data-display/Chip";
import { Skeleton } from "~/vaho/feedback";

/**
 * FilterTiles en el teléfono (ola D): las fichas con cuenta de la web pasan a chips de una sola
 * elección, en fila con scroll horizontal. La primera («Todas») quita el filtro. Sin `actions` (van al
 * «⋯» de la pantalla) ni `hint` (se dice en el resumen de la lista).
 *
 * Se desliza de lado, así que va a todo el ancho: empieza en el margen de la pantalla y sale por el
 * borde. No la metas en una caja que ya tenga `px-page`.
 */
export interface FilterTileItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export interface FilterTilesProps<T extends string> {
  items: readonly FilterTileItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** El nombre del grupo para el lector («Categorías»). */
  label: string;
  loading?: boolean;
  /** Lo que va delante en la misma tira: el botón «Filtros» y lo que tiene puesto. Así cabe en una fila. */
  leading?: React.ReactNode;
}

const SKELETON_CHIPS = 4;

export function FilterTiles<T extends string>({ items, value, onChange, label, loading = false, leading }: FilterTilesProps<T>) {
  if (loading) {
    return (
      <View className="flex-row gap-2 px-page" accessibilityLabel={`${label}, cargando`}>
        {Array.from({ length: SKELETON_CHIPS }, (_, i) => (
          <Skeleton key={i} width={80} height={32} className="rounded-full" />
        ))}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="items-center gap-2 px-page"
    >
      {leading}
      <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row gap-2">
        {items.map((item) => (
          <Chip key={item.value} role="radio" selected={item.value === value} count={item.count} onPress={() => onChange(item.value)}>
            {item.label}
          </Chip>
        ))}
      </View>
    </ScrollView>
  );
}
