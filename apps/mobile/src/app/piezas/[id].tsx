import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView } from "react-native";

import { DEMOS } from "~/demos";
import { Text } from "~/vaho/typography";

export default function PieceDemo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = DEMOS[id ?? ""];
  if (demo?.fullScreen) {
    return (
      <>
        <Stack.Screen options={{ title: demo.title }} />
        <demo.Demo />
      </>
    );
  }
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section p-page" contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: demo?.title ?? "Pieza" }} />
      {demo ? <demo.Demo /> : <Text tone="muted">{`Todavía no hay demo de «${id}».`}</Text>}
    </ScrollView>
  );
}
