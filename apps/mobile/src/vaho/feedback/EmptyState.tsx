import * as React from "react";
import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Heading, Text } from "~/vaho/typography";

/** EmptyState: qué falta y qué hacer. Una acción como mucho; centrado en el hueco que deja la lista. */
export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <View className="items-center gap-3 px-6 py-10">
      {icon ? (
        <View className="mb-1 h-14 w-14 items-center justify-center rounded-2xl border border-border/60 bg-card">
          <ThemaIcon name={icon} size="md" tone="muted" />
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
