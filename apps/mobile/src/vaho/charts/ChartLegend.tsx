import * as React from "react";
import { View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

export interface ChartLegendItem {
  id: string;
  label: string;
  /** El mismo color de su parte en la gráfica. */
  color: string;
  /** La cifra ya escrita: «72 %», «14». */
  value?: string;
  /** Lo que la completa: de cuántos, qué parte es. */
  hint?: string;
  /** Sin nada detrás: se lee, pero no se toca. */
  disabled?: boolean;
}

export interface ChartLegendProps {
  items: readonly ChartLegendItem[];
  /** La parte destacada, la misma que se le pasa a la gráfica. */
  focusId?: string | null;
  onFocusChange?: (id: string | null) => void;
  /** Abrir el detalle de una parte o filtrar por ella. */
  onSelect?: (id: string) => void;
  /** La parte por la que se filtra. Pasarlo, aunque sea `null`, hace que cada toque filtre sin destacar antes. */
  selectedId?: string | null;
  "aria-label"?: string;
}

/**
 * ChartLegend: la leyenda que también es el control. En columna, una parte por fila de 44. Sin cursor, el
 * primer toque destaca la parte en la gráfica y el segundo abre su detalle. La gráfica va oculta al
 * lector: esto es lo que se lee.
 */
export function ChartLegend({ items, focusId = null, onFocusChange, onSelect, selectedId, "aria-label": accessibilityLabel }: ChartLegendProps) {
  const filters = selectedId !== undefined;
  const press = (id: string) => {
    if (onFocusChange && !filters) {
      if (focusId !== id) {
        haptic("selection");
        onFocusChange(id);
        return;
      }
      if (!onSelect) {
        onFocusChange(null);
        return;
      }
    }
    if (filters) haptic("selection");
    onSelect?.(id);
  };
  return (
    <View role="list" accessibilityLabel={accessibilityLabel}>
      {items.map((item) => {
        const focused = focusId === item.id;
        const selected = selectedId === item.id;
        const label = [item.label, item.value, item.hint].filter(Boolean).join(", ");
        const content = (
          <>
            <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <Text size="sm" tone="secondary" className="flex-1">
              {item.label}
            </Text>
            {item.value !== undefined ? (
              <Text weight="semibold" tabular>
                {item.value}
              </Text>
            ) : null}
            {item.hint ? (
              <Text size="sm" tone="muted" tabular>
                {item.hint}
              </Text>
            ) : null}
          </>
        );
        const box = "min-h-11 android:min-h-12 flex-row items-center gap-3 rounded-lg px-2 py-1.5";
        if ((!onSelect && !onFocusChange) || item.disabled) {
          return (
            <View key={item.id} accessible accessibilityLabel={label} className={box}>
              {content}
            </View>
          );
        }
        return (
          <VahoPressable
            key={item.id}
            role="button"
            accessibilityLabel={label}
            aria-selected={filters ? selected : focused}
            accessibilityHint={!onSelect ? "La destaca en la gráfica" : filters ? "Filtra por esta parte" : onFocusChange && !focused ? "La destaca; tócala otra vez para abrirla" : "Abre su detalle"}
            onPress={() => press(item.id)}
            className={cn(box, (focused || selected) && "bg-primary/10")}
            pressedClassName="active:bg-muted"
          >
            {content}
            {onSelect && !filters ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
          </VahoPressable>
        );
      })}
    </View>
  );
}
