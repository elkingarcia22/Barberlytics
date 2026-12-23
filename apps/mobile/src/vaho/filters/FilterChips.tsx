import * as React from "react";
import { ScrollView } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";

/**
 * FilterChips: lo que está puesto, bajo la cabecera, para verlo y quitarlo de un toque (el `filter-bar`
 * de la web en el teléfono). Sin filtros no ocupa alto. La búsqueda va a la cabecera y los selects, a
 * la hoja de filtros.
 */
export interface ActiveFilter {
  id: string;
  /** Lo que se ve: «Sucursal Norte», «Hace más de 6 semanas». */
  label: string;
  onRemove: () => void;
}

export interface FilterChipsProps {
  filters: readonly ActiveFilter[];
  /** «Quitar todos». Solo aparece con dos o más. */
  onClear?: () => void;
  clearLabel?: string;
}

/** Un filtro puesto: tocarlo lo quita. Suelto, va delante de las fichas (`FilterTiles leading`). */
export function FilterChip({ filter }: { filter: ActiveFilter }) {
  return (
    <VahoPressable
      role="button"
      accessibilityLabel={`Quitar ${filter.label}`}
      visualSize={{ height: 32, width: 72 }}
      onPress={() => {
        haptic("selection");
        filter.onRemove();
      }}
      className="h-8 flex-row items-center gap-1 rounded-full border border-primary/40 bg-primary/10 pl-3 pr-2"
      pressedClassName="active:bg-primary/20"
    >
      <Text maxScale={MAX_SCALE.chrome} weight="medium" size="sm">
        {filter.label}
      </Text>
      <ThemaIcon name="close" size="xs" tone="default" />
    </VahoPressable>
  );
}

export function FilterChips({ filters, onClear, clearLabel = "Quitar todos" }: FilterChipsProps) {
  if (filters.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="items-center gap-2 px-page"
      accessibilityLabel="Filtros puestos"
    >
      {filters.map((filter) => (
        <FilterChip key={filter.id} filter={filter} />
      ))}
      {onClear && filters.length > 1 ? (
        <Button variant="ghost" size="sm" onPress={onClear}>
          {clearLabel}
        </Button>
      ) : null}
    </ScrollView>
  );
}
