import { View } from "react-native";

import { Text } from "~/vaho/typography";

/** El mensaje como lo va a leer el cliente. */
export function MessageBubble({ label, children }: { label: string; children: string }) {
  return (
    <View className="gap-1">
      <Text size="sm" tone="muted">
        {label}
      </Text>
      <View className="self-start rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
        <Text>{children}</Text>
      </View>
    </View>
  );
}
