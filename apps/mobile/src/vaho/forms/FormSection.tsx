import * as React from "react";
import { View } from "react-native";

import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * FormSection (ola C): el grupo de Ajustes. Título pequeño encima, los campos en una superficie y la
 * nota debajo, como en iOS y Material. Propia con NativeWind: dentro van campos de Vaho, no los de
 * SwiftUI `Form`.
 */
export interface FormSectionProps {
  title?: string;
  /** Va debajo del grupo, como la nota de Ajustes. */
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function FormSection({ title, description, actions, className, children }: FormSectionProps) {
  return (
    <View className={cn("gap-2", className)}>
      {title || actions ? (
        <View className="flex-row items-end justify-between gap-3 px-card">
          {title ? (
            <Text variant="eyebrow" accessibilityRole="header">
              {title}
            </Text>
          ) : (
            <View />
          )}
          {actions}
        </View>
      ) : null}
      <View className="gap-5 rounded-2xl border border-border/60 bg-card p-card">{children}</View>
      {description ? (
        <Text size="sm" tone="muted" className="px-card">
          {description}
        </Text>
      ) : null}
    </View>
  );
}
