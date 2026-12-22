import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { cn } from "~/vaho/utils";

/**
 * SelectMark: la marca de elegir de Vaho en móvil (ola C). iOS no tiene casilla ni radio: Apple los
 * deja para macOS. Por eso Checkbox, RadioGroup y SelectableRow dibujan esta, igual que la web. Solo
 * dibuja: el rol y el estado los lleva quien la contiene.
 */
export interface SelectMarkProps {
  kind?: "radio" | "checkbox";
  checked?: boolean | "indeterminate";
  size?: "default" | "sm";
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}

export function SelectMark({ kind = "radio", checked = false, size = "default", disabled, invalid, className }: SelectMarkProps) {
  const on = checked === true || checked === "indeterminate";
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      className={cn(
        "shrink-0 items-center justify-center border-2",
        size === "sm" ? "size-5" : "size-6",
        kind === "radio" ? "rounded-full" : "rounded-md",
        on ? "border-primary bg-primary" : invalid ? "border-destructive bg-surface" : "border-border-strong bg-surface",
        disabled && "opacity-50",
        className,
      )}
    >
      {checked === "indeterminate" ? (
        <View className="h-0.5 w-2.5 rounded-full bg-primary-foreground" />
      ) : on ? (
        kind === "radio" ? <View className="size-2 rounded-full bg-primary-foreground" /> : <ThemaIcon name="check" size={size === "sm" ? "xs" : "sm"} tone="inverse" />
      ) : null}
    </View>
  );
}
