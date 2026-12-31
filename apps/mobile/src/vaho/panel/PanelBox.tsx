import * as React from "react";
import { View } from "react-native";

import { VahoPressable } from "~/vaho/primitives";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * PanelBox: la caja de un panel (ola G). `subtle` para un resumen que no se edita, `primary` para lo
 * que hay a favor, `warning` para lo que falta. Dentro de una `PanelCard`, el borde lo pone esta y la
 * de fuera se descarga.
 */
export type PanelBoxTone = "default" | "subtle" | "primary" | "warning";

const TONE: Record<PanelBoxTone, string> = {
  default: "border-border bg-surface",
  subtle: "border-border bg-surface-subtle",
  primary: "border-primary/30 bg-primary/5",
  warning: "border-warning/40 bg-warning/5",
};

export interface PanelBoxProps {
  tone?: PanelBoxTone;
  /** Una lista: cada hijo es una fila con su separador y su relleno, y la caja no pone el suyo. */
  divided?: boolean;
  /** Toda la caja acciona su control (el `as="label"` de la web). */
  onPress?: () => void;
  /** Con `onPress`: si la caja prende y apaga algo, su estado. */
  checked?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
  testID?: string;
  children: React.ReactNode;
}

export function PanelBox({ tone = "default", divided = false, onPress, checked, disabled, "aria-label": accessibilityLabel, className, testID, children }: PanelBoxProps) {
  const base = cn("overflow-hidden rounded-2xl border", TONE[tone], !divided && "gap-3 p-card", className);
  if (onPress) {
    return (
      <VahoPressable
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole={checked === undefined ? "button" : "switch"}
        accessibilityState={{ checked, disabled }}
        aria-checked={checked}
        accessibilityLabel={accessibilityLabel}
        className={base}
        pressedClassName="active:bg-muted"
      >
        {children}
      </VahoPressable>
    );
  }
  if (!divided) {
    return (
      <View testID={testID} accessibilityLabel={accessibilityLabel} className={base}>
        {children}
      </View>
    );
  }
  return (
    <View testID={testID} role="list" accessibilityLabel={accessibilityLabel} className={base}>
      {React.Children.toArray(children).map((child, index) => (
        <View key={React.isValidElement(child) && child.key ? child.key : index} role="listitem" className="pl-card">
          <View className={cn("min-h-11 justify-center py-2.5 pr-card", index > 0 && "border-t border-border/60")}>{child}</View>
        </View>
      ))}
    </View>
  );
}

export interface PanelBoxHeadProps {
  /** Un `IconTile` o una foto. */
  leading?: React.ReactNode;
  title: string;
  description?: string;
  /** A la derecha: quitarlo, un interruptor, un botón. Con letra grande baja bajo el título. */
  action?: React.ReactNode;
}

export function PanelBoxHead({ leading, title, description, action }: PanelBoxHeadProps) {
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <View className={cn("gap-3", !stacked && "flex-row items-center")}>
      <View className={cn("flex-row items-center gap-3", !stacked && "flex-1")}>
        {leading}
        <View className="flex-1 gap-0.5">
          <Text weight="medium">{title}</Text>
          {description ? (
            <Text size="sm" tone="muted">
              {description}
            </Text>
          ) : null}
        </View>
      </View>
      {action}
    </View>
  );
}
