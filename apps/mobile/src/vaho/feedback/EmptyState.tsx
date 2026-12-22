import * as React from "react";
import { View } from "react-native";

import type { GlassTone, IconName } from "@/icons/iconTypes";
import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { Heading, Text } from "~/vaho/typography";

/** EmptyState: qué falta y qué hacer. Una acción como mucho; centrado en el hueco que deja la lista. */
export interface EmptyStateProps {
  /** Se pinta en vidrio sobre el título, como en la web. */
  icon?: IconName;
  iconTone?: GlassTone;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, iconTone = "brand", title, description, action }: EmptyStateProps) {
  return (
    <View className="items-center gap-3 px-6 py-10">
      {icon ? (
        <View className="mb-1">
          <GlassIcon name={icon} tone={iconTone} size={64} />
        </View>
      ) : null}
      <Heading level={4} className="text-center">
        {title}
      </Heading>
      {description ? (
        <Text variant="muted" className="text-center">
          {description}
        </Text>
      ) : null}
      {action ? <View className="mt-2">{action}</View> : null}
    </View>
  );
}
