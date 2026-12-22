import type * as React from "react";
import { View } from "react-native";

import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** PanelQuestion: una pregunta del panel («¿Con quién?») y su respuesta debajo. El título es encabezado: el lector salta de una a otra. */
export interface PanelQuestionProps {
  title: string;
  /** Un botón o un enlace corto a la derecha; con letra grande baja bajo el título. */
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function PanelQuestion({ title, aside, className, children }: PanelQuestionProps) {
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <View className={cn("gap-2", className)}>
      <View className={cn("gap-2", Boolean(aside) && "min-h-11", stacked ? "items-start" : "flex-row items-center")}>
        <Text size="sm" weight="semibold" accessibilityRole="header" className={cn(!stacked && "flex-1")}>
          {title}
        </Text>
        {aside}
      </View>
      {children}
    </View>
  );
}
