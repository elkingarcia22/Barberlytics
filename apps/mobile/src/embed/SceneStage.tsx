import * as React from "react";
import { View } from "react-native";

import type { Scene } from "~/demos/scenes/types";

import { SAMPLE_ID, tellDocs } from "./embed";

/** El ancho útil de un teléfono de 375: lo que ocupa una pieza que va de lado a lado. */
const PHONE_CONTENT = 343;
/** Aire para que la sombra y el anillo no salgan cortados por el marco. */
const EDGE = 4;

/** Una sola escena, sin nada alrededor, que le dice a la ficha cuánto mide. */
export function SceneStage({ scene, sample }: { scene: Exclude<Scene, { skip: string }>; sample: string }) {
  const Render = scene.render;
  const full = Boolean(scene.full);
  React.useEffect(() => {
    if (full) tellDocs({ type: "vaho:alto", sample, height: 0, fullScreen: true });
  }, [full, sample]);
  if (full) return <Render />;
  return (
    <View testID={SAMPLE_ID} style={{ width: PHONE_CONTENT + EDGE * 2, alignItems: scene.hug ? "flex-start" : "stretch" }}>
      <View
        style={{ padding: EDGE }}
        onLayout={({ nativeEvent: { layout } }) => tellDocs({ type: "vaho:alto", sample, height: Math.ceil(layout.height), width: Math.ceil(layout.width), fullScreen: false })}
      >
        <Render />
      </View>
    </View>
  );
}
