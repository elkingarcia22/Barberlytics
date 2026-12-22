import { View } from "react-native";

import type { ChatCard } from "@/lib/chat/types";
import { BarList } from "~/vaho/charts";
import { Text } from "~/vaho/typography";

/** Los datos de una respuesta: un ranking (`BarList`) o unas cifras, de dos en dos. */
export function ChatCardView({ card }: { card: ChatCard }) {
  if (card.kind === "bars") {
    const shown = new Map(card.rows.map((row) => [row.value, row.display ?? `${row.value} %`]));
    return <BarList title={card.title} items={card.rows.map((row) => ({ id: row.label, label: row.label, value: row.value }))} sorted={false} formatValue={(value) => shown.get(value) ?? String(value)} />;
  }
  return (
    <View className="gap-3 self-stretch rounded-2xl border border-border/60 bg-card p-4">
      {card.title ? (
        <Text role="heading" weight="semibold">
          {card.title}
        </Text>
      ) : null}
      <View className="flex-row flex-wrap gap-y-4">
        {card.items.map((item) => (
          <View key={item.label} accessible accessibilityLabel={[item.label, item.value, item.delta].filter(Boolean).join(", ")} className="w-1/2 gap-0.5 pr-3">
            <Text size="xs" tone="muted">
              {item.label}
            </Text>
            <Text size="lg" weight="semibold" tabular>
              {item.value}
            </Text>
            {item.delta ? (
              <Text size="xs" tone={item.tone === "positive" ? "positive" : item.tone === "negative" ? "negative" : "muted"}>
                {item.delta}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
