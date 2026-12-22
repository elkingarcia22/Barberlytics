import * as React from "react";
import { ScrollView, View } from "react-native";

import { Chip } from "~/vaho/data-display/Chip";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { useVahoTheme } from "~/vaho/theme";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import type { IconName } from "@/icons/iconTypes";
import { SegmentedControl } from "./SegmentedControl";

/**
 * ToggleGroup (ola C): con `single` es el control segmentado del sistema; con `multiple`, una fila de
 * chips que se marcan. En `single`, tocar el activo no lo apaga: en un teléfono quedarse sin nada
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
    return <SegmentedControl options={props.options} value={props.value} onChange={props.onValueChange} disabled={props.disabled} accessibilityLabel={props["aria-label"]} />;
  }
  const { value, onValueChange, options } = props;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={props["aria-label"]} contentContainerStyle={{ gap: 8 }}>
      {options.map((option) => {
        const selected = value.includes(option.value);
        return (
          <Chip
            key={option.value}
            selected={selected}
            count={option.count}
            onPress={option.disabled || props.disabled ? undefined : () => onValueChange(selected ? value.filter((v) => v !== option.value) : [...value, option.value])}
          >
            {option.label}
          </Chip>
        );
      })}
    </ScrollView>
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
        <ThemaIcon name={icon} size="sm" color={pressed ? theme.colors.primary : theme.colors.textSecondary} />
      </View>
    </VahoPressable>
  );
}
