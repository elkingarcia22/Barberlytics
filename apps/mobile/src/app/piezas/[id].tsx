import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView } from "react-native";

import { DEMOS } from "~/demos";
import { isEmbedded } from "~/demos/embed";
import { Text } from "~/vaho/typography";

export default function PieceDemo() {
  const { id, seccion } = useLocalSearchParams<{ id: string; seccion?: string }>();
  const demo = DEMOS[id ?? ""];
  if (demo?.fullScreen) {
    return (
      <>
        <Stack.Screen options={{ title: demo.title }} />
        <demo.Demo section={seccion} />
      </>
    );
  }
  // Dentro de la doc la ficha ya dice qué pieza es: sin cabecera, con aire para la isla del teléfono.
  const embedded = isEmbedded();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName={embedded ? "gap-section px-page pb-page pt-12" : "gap-section p-page"}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: demo?.title ?? "Pieza", headerShown: !embedded }} />
      {demo ? <demo.Demo section={seccion} /> : <Text tone="muted">{`Todavía no hay demo de «${id}».`}</Text>}
    </ScrollView>
  );
}
