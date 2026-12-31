import * as React from "react";
import { View } from "react-native";

import { Chip, type ChipProps } from "~/vaho/data-display/Chip";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { useVahoTheme } from "~/vaho/theme";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import type { IconName } from "@/icons/iconTypes";
import { SegmentedControl } from "./SegmentedControl";

/**
 * ToggleGroup (ola C): con `single` es el control segmentado del sistema; con `multiple`, chips
 * que se marcan. Son opciones de un formulario, así que se ven todas: pasan a otra línea y nunca se
 * esconden al deslizar; los días de la semana se reparten el ancho en una sola fila. En `single`, tocar el activo no lo apaga: en un teléfono quedarse sin nada
 * elegido por un toque de más confunde.
 */
export interface ToggleGroupOption {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
}

type SingleProps = { type: "single"; value: string; onValueChange: (value: string) => void };
type MultipleProps = { type: "multiple"; value: readonly string[]; onValueChange: (value: string[]) => void };

export type ToggleGroupProps = (SingleProps | MultipleProps) & {
  options: readonly ToggleGroupOption[];
  disabled?: boolean;
  "aria-label": string;
};

export function ToggleGroup(props: ToggleGroupProps) {
  if (props.type === "single") {
    return <SegmentedControl options={props.options} value={props.value} onValueChange={props.onValueChange} disabled={props.disabled} aria-label={props["aria-label"]} />;
  }
  const { value, onValueChange, options } = props;
  const toggle = (id: string) => onValueChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  const shared = isShortSet(options);
  return (
    <View accessibilityLabel={props["aria-label"]} className={shared ? "flex-row gap-1" : "flex-row flex-wrap gap-x-2 gap-y-3"}>
      {options.map((option) => {
        const Item = shared ? DayToggle : Chip;
        return (
          <Item key={option.value} selected={value.includes(option.value)} count={option.count} onPress={option.disabled || props.disabled ? undefined : () => toggle(option.value)}>
            {option.label}
          </Item>
        );
      })}
    </View>
  );
}

const WEEK = 7;
const SHORT_LABEL = 3;

/** Los días de la semana y otras series cortas: caben todas en una fila, a partes iguales. */
const isShortSet = (options: readonly ToggleGroupOption[]) =>
  options.length > SHORT_LABEL && options.length <= WEEK && options.every(({ label, count }) => label.length <= SHORT_LABEL && count === undefined);

/** Una opción de una serie corta: reparte el ancho y mide 44 de alto. */
function DayToggle({ selected = false, onPress, children }: ChipProps) {
  return (
    <VahoPressable
      role="checkbox"
      aria-checked={selected}
      accessibilityState={{ checked: selected, disabled: !onPress }}
      accessibilityLabel={children}
      disabled={!onPress}
      visualSize={{ height: 44 }}
      onPress={() => {
        haptic("selection");
        onPress?.();
      }}
      className={cn("h-11 flex-1 items-center justify-center rounded-xl border", selected ? "border-primary bg-primary" : "border-border bg-card")}
      pressedClassName={selected ? "active:opacity-80" : "active:bg-muted"}
    >
      {/* NativeWind en web no repinta el color al cambiar la clase: la key lo remonta. */}
      <Text key={selected ? "on" : "off"} maxScale={MAX_SCALE.chrome} numberOfLines={1} weight="medium" size="sm" className={selected ? "text-primary-foreground" : "text-text-primary"}>
        {children}
      </Text>
    </VahoPressable>
  );
}

/** Toggle: un botón de icono que queda pulsado (negrita, fijar). */
export interface ToggleProps {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  icon: IconName;
  disabled?: boolean;
  "aria-label": string;
}

export function Toggle({ pressed, onPressedChange, icon, disabled, "aria-label": ariaLabel }: ToggleProps) {
  const { theme } = useVahoTheme();
  return (
    <VahoPressable
      onPress={() => {
        haptic("tap");
        onPressedChange(!pressed);
      }}
      disabled={disabled}
      visualSize={{ height: 36 }}
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: pressed, disabled }}
      accessibilityLabel={ariaLabel}
      pressedClassName="active:bg-muted"
      className={pressed ? "size-9 items-center justify-center rounded-lg bg-primary/15" : "size-9 items-center justify-center rounded-lg"}
    >
      <View>
        <ThemaIcon name={icon} size="sm" color={pressed ? theme.colors.primaryText : theme.colors.textSecondary} />
      </View>
    </VahoPressable>
  );
}
