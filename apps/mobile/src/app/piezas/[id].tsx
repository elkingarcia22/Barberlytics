import { Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView } from "react-native";

import { DEMOS } from "~/demos";
import { findScene } from "~/demos/scenes";
import { isEmbedded, SAMPLE_ID, tellDocs } from "~/embed/embed";
import { SceneStage } from "~/embed/SceneStage";
import { cn } from "~/vaho/utils";
import { Text } from "~/vaho/typography";

/** Dentro de la ficha de la doc sobra la cabecera, y el fondo es el de la ficha. */
const HEADER_IS_THE_PIECE: ReadonlySet<string> = new Set(["screen-header", "page-header"]);
const EMBED_OPTIONS = { headerShown: false, contentStyle: { backgroundColor: "transparent" } };

export default function PieceDemo() {
  const { id, escena } = useLocalSearchParams<{ id: string; escena?: string }>();
  const scene = findScene(id ?? "", escena);
  const demo = DEMOS[id ?? ""];
  const fullScreen = Boolean(demo?.fullScreen) && !scene;
  React.useEffect(() => {
    if (fullScreen) tellDocs({ type: "vaho:alto", piece: id, height: 0, fullScreen: true });
  }, [fullScreen, id]);

  if (scene) {
    return (
      <>
        <Stack.Screen options={{ title: demo?.title ?? "Pieza", ...(isEmbedded ? EMBED_OPTIONS : null) }} />
        <SceneStage key={`${id}/${escena}`} sample={`${id}/${escena}`} scene={scene} />
      </>
    );
  }
  if (demo?.fullScreen) {
    return (
      <>
        {/* La cabecera es la pieza en las fichas de `screen-header` y `page-header`; en las demás sobra. */}
        <Stack.Screen options={{ title: demo.title, headerShown: !isEmbedded || HEADER_IS_THE_PIECE.has(id ?? "") }} />
        <demo.Demo />
      </>
    );
  }
  return (
    <ScrollView
      key={id}
      testID={SAMPLE_ID}
      className={cn("flex-1", !isEmbedded && "bg-background")}
      contentContainerClassName={cn("gap-section", isEmbedded ? "p-1" : "p-page")}
      contentInsetAdjustmentBehavior="automatic"
      onContentSizeChange={(_, height) => tellDocs({ type: "vaho:alto", piece: id, height: Math.ceil(height), fullScreen: false })}
    >
      <Stack.Screen options={{ title: demo?.title ?? "Pieza", ...(isEmbedded ? EMBED_OPTIONS : null) }} />
      {demo ? <demo.Demo /> : <Text tone="muted">{`Todavía no hay demo de «${id}».`}</Text>}
    </ScrollView>
  );
}
