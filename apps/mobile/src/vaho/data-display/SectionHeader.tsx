import * as React from "react";
import { View } from "react-native";

import { Heading, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * SectionHeader: la cabecera de un grupo dentro de una pantalla. En el teléfono no lleva la raya
 * de abajo de la web (la lista que sigue ya marca el corte) y la acción es un enlace corto a la
 * derecha («Ver todo»), no una fila de botones.
 */
export interface SectionHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, description, eyebrow, action, className }: SectionHeaderProps) {
  return (
    <View className={cn("flex-row items-end justify-between gap-4 pb-2", className)}>
      <View className="flex-1 gap-0.5">
        {eyebrow ? <Text variant="eyebrow">{eyebrow}</Text> : null}
        <Heading level={4}>{title}</Heading>
        {description ? <Text variant="muted">{description}</Text> : null}
      </View>
      {action}
    </View>
  );
}
