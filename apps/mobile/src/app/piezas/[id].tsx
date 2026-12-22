import { Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView } from "react-native";

import { DEMOS } from "~/demos";
import { isEmbedded, tellDocs } from "~/embed/embed";
import { cn } from "~/vaho/utils";
import { Text } from "~/vaho/typography";

/** Dentro de la ficha de la doc sobra la cabecera, y el fondo es el de la ficha. */
const EMBED_OPTIONS = { headerShown: false, contentStyle: { backgroundColor: "transparent" } };

export default function PieceDemo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = DEMOS[id ?? ""];
  const fullScreen = Boolean(demo?.fullScreen);
  React.useEffect(() => {
    if (fullScreen) tellDocs({ type: "vaho:alto", height: 0, fullScreen: true });
  }, [fullScreen]);

  if (demo?.fullScreen) {
    return (
      <>
        <Stack.Screen options={{ title: demo.title, headerShown: !isEmbedded }} />
        <demo.Demo />
      </>
    );
  }
  return (
    <ScrollView
      className={cn("flex-1", !isEmbedded && "bg-background")}
      contentContainerClassName={cn("gap-section", isEmbedded ? "p-1" : "p-page")}
      contentInsetAdjustmentBehavior="automatic"
      onContentSizeChange={(_, height) => tellDocs({ type: "vaho:alto", height: Math.ceil(height), fullScreen: false })}
    >
      <Stack.Screen options={{ title: demo?.title ?? "Pieza", ...(isEmbedded ? EMBED_OPTIONS : null) }} />
      {demo ? <demo.Demo /> : <Text tone="muted">{`Todavía no hay demo de «${id}».`}</Text>}
    </ScrollView>
  );
}
