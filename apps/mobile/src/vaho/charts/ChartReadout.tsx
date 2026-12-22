import * as React from "react";
import { View } from "react-native";

import { Text } from "~/vaho/typography";

/** La línea que se lee encima del lienzo: el punto marcado o, sin tocar, el titular. Guarda el alto mayor que haya tenido para que la gráfica no salte. */
export function ChartReadout({ point, summary }: { point: string | null; summary: string }) {
  const [tallest, setTallest] = React.useState(0);
  return (
    <View className="justify-end" style={{ minHeight: tallest }}>
      <View onLayout={(event) => setTallest(Math.max(tallest, event.nativeEvent.layout.height))}>
        <Text size="sm" weight={point ? "semibold" : "medium"} tone={point ? "default" : "secondary"} tabular>
          {point ?? summary}
        </Text>
      </View>
    </View>
  );
}
