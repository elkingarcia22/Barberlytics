import type * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { FilterIconButton } from "./FilterIconButton";
import { useFilterSheet } from "./filterSheetStore";

/**
 * FilterSheet: el `filter-panel` de la web en el teléfono (ola D). Es el botón «Filtros» (con cuántos
 * hay puestos) y su contenido; al tocarlo, el contenido sale en una hoja con alturas. Se aplica al
 * cambiar cada criterio, como en la web; el pie dice cuántos resultados quedan y cierra la hoja.
 */
export interface FilterSheetProps {
  /** Criterios puestos. */
  count: number;
  /** Para «Ver 12 clientes». Sin él, el pie dice «Listo». */
  resultCount?: number;
  noun: string;
  nounPlural?: string;
  onClear: () => void;
  label?: string;
  /** Solo el icono, para cerrar la fila de acciones de una lista. */
  iconOnly?: boolean;
  /** Las filas: `Select`, `MultiSelect` (con `inSheet`), `Switch`, `ToggleGroup`… dentro de `Field`. */
  children: React.ReactNode;
}

export function FilterSheet({ count, resultCount, noun, nounPlural: plural, onClear, label = "Filtros", iconOnly = false, children }: FilterSheetProps) {
  const nounPlural = plural ?? `${noun}s`;
  const open = useFilterSheet({ title: label, count, resultCount, noun, nounPlural, onClear, render: () => children });

  const spoken = count === 0 ? label : `${label}, ${count} ${count === 1 ? "puesto" : "puestos"}`;
  if (iconOnly) return <FilterIconButton label={spoken} isOn={count > 0} onPress={open} />;
  return (
    <VahoPressable
      role="button"
      accessibilityLabel={spoken}
      visualSize={{ height: 32, width: 72 }}
      onPress={open}
      className={cn("h-8 flex-row items-center gap-1.5 self-start rounded-full border px-3", count ? "border-primary bg-primary/10" : "border-border bg-card")}
      pressedClassName="active:bg-muted"
    >
      <ThemaIcon name="filter" size="xs" tone={count ? "primary" : "default"} />
      <Text maxScale={MAX_SCALE.chrome} weight="medium" size="sm">
        {label}
      </Text>
      {count ? (
        <View className="h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1">
          <Text maxScale={MAX_SCALE.chrome} size="xs" tabular className="text-primary-foreground">
            {count}
          </Text>
        </View>
      ) : null}
    </VahoPressable>
  );
}
