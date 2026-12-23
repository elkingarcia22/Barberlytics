import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import type { IconName } from "@/icons/iconTypes";
import { Text } from "~/vaho/typography";

export interface DataLineProps {
  icon?: IconName;
  label: string;
  value: string | null | undefined;
  /** Lo que se lee cuando no está. */
  empty?: string;
  detail?: string;
}

/** Un dato que se lee entero y se puede copiar: un correo o una dirección no se cortan. */
export function DataLine({ icon, label, value, empty, detail }: DataLineProps) {
  return (
    <View className="flex-row gap-3 py-2">
      {icon ? (
        <View className="pt-0.5">
          <ThemaIcon name={icon} size="sm" tone="muted" />
        </View>
      ) : null}
      <View className="flex-1 gap-0.5">
        <Text variant="muted">{label}</Text>
        <Text selectable tone={value ? undefined : "muted"}>
          {value || empty}
        </Text>
        {detail ? <Text variant="muted">{detail}</Text> : null}
      </View>
    </View>
  );
}
