import * as React from "react";
import { View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { SelectMark } from "./SelectMark";

/**
 * SelectableRow: una fila entera que se elige —un barbero con su foto, un método de pago— (ola C).
 * Mide 56 con la marca a la derecha, como las listas de iOS y Material. Toda la fila es el blanco;
 * la acción secundaria, si la hay, es un elemento aparte con su nombre.
 */
export interface SelectableRowProps {
  role?: "radio" | "checkbox";
  checked: boolean;
  label: string;
  description?: string;
  leading?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  size?: "default" | "sm";
  markPosition?: "end" | "start";
  /** Un botón al lado de la marca (ver la ficha, editar). */
  action?: React.ReactNode;
  /** Lo que se abre debajo al elegirla (el monto a devolver). */
  below?: React.ReactNode;
  className?: string;
}

export function SelectableRow({
  role = "radio",
  checked,
  label,
  description,
  leading,
  onPress,
  disabled = false,
  size = "default",
  markPosition = "end",
  action,
  below,
  className,
}: SelectableRowProps) {
  const mark = <SelectMark kind={role} checked={checked} disabled={disabled} />;
  return (
    <View className={cn("overflow-hidden rounded-xl border", checked ? "border-primary bg-primary/5" : "border-border bg-card", className)}>
      <View className="flex-row items-center">
        <VahoPressable
          onPress={() => {
            haptic("selection");
            onPress();
          }}
          disabled={disabled}
          accessibilityRole={role}
          accessibilityState={{ checked, disabled }}
          accessibilityLabel={description ? `${label}, ${description}` : label}
          pressedClassName="active:bg-muted"
          className={cn("flex-1 flex-row items-center gap-3 px-card", size === "sm" ? "min-h-12 py-2" : "min-h-14 py-3", disabled && "opacity-60")}
        >
          {markPosition === "start" ? mark : null}
          {leading}
          <View className="flex-1 gap-0.5">
            <Text weight="medium">{label}</Text>
            {description ? <Text size="sm" tone="muted">{description}</Text> : null}
          </View>
          {markPosition === "end" ? mark : null}
        </VahoPressable>
        {action ? <View className="pr-2">{action}</View> : null}
      </View>
      {checked && below ? <View className="border-t border-border/60 px-card py-3">{below}</View> : null}
    </View>
  );
}
