import { Image } from "expo-image";
import * as React from "react";
import { View } from "react-native";
import { GestureDetector, useExclusiveGestures, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { EmptyState } from "~/vaho/feedback";
import { Spinner } from "~/vaho/primitives";

import type { MediaItem } from "./mediaStore";

const MAX_SCALE = 3;
const DOUBLE_TAP_SCALE = 2;
/** Cuánto hay que bajar la foto para cerrar al soltarla, y a qué velocidad basta con un tirón. */
const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 900;
const SETTLE_MS = 200;

const clamp = (value: number, limit: number) => {
  "worklet";
  return Math.min(Math.max(value, -limit), limit);
};

export interface ZoomableImageProps {
  item: MediaItem;
  width: number;
  height: number;
  /** Cuánto se ha bajado la foto: el fondo se aclara con ella. */
  drag: SharedValue<number>;
  reducedMotion: boolean;
  onZoomChange: (zoomed: boolean) => void;
  onTap: () => void;
  onClose: () => void;
}

/** Una foto del visor: pellizcar hasta 3×, doble toque, mover si está acercada y bajar para cerrar si no. */
export function ZoomableImage({ item, width, height, drag, reducedMotion, onZoomChange, onTap, onClose }: ZoomableImageProps) {
  const [zoomed, setZoomed] = React.useState(false);
  const [status, setStatus] = React.useState<"loading" | "ready" | "failed">("loading");
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startScale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const ms = reducedMotion ? 0 : SETTLE_MS;

  const reportZoom = (next: boolean) => {
    setZoomed(next);
    onZoomChange(next);
  };
  const settle = (next: number) => {
    "worklet";
    scale.value = withTiming(next, { duration: ms });
    x.value = withTiming(clamp(x.value, ((next - 1) * width) / 2), { duration: ms });
    y.value = withTiming(clamp(y.value, ((next - 1) * height) / 2), { duration: ms });
    scheduleOnRN(reportZoom, next > 1);
  };

  const pinch = usePinchGesture({
    onActivate: () => {
      startScale.value = scale.value;
    },
    onUpdate: (event) => {
      // Se puede pasar un poco de los topes; al soltar vuelve.
      scale.value = Math.min(Math.max(startScale.value * event.scale, 0.8), MAX_SCALE * 1.2);
    },
    onDeactivate: () => {
      settle(Math.min(Math.max(scale.value, 1), MAX_SCALE));
    },
  });
  const move = usePanGesture({
    enabled: zoomed,
    onActivate: () => {
      startX.value = x.value;
      startY.value = y.value;
    },
    onUpdate: (event) => {
      x.value = clamp(startX.value + event.translationX, ((scale.value - 1) * width) / 2);
      y.value = clamp(startY.value + event.translationY, ((scale.value - 1) * height) / 2);
    },
  });
  const dismiss = usePanGesture({
    enabled: !zoomed,
    activeOffsetY: 16,
    failOffsetX: [-12, 12],
    onUpdate: (event) => {
      drag.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      if (event.translationY > CLOSE_DISTANCE || event.velocityY > CLOSE_VELOCITY) scheduleOnRN(onClose);
      else drag.value = withTiming(0, { duration: ms });
    },
  });
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: () => {
      settle(scale.value > 1 ? 1 : DOUBLE_TAP_SCALE);
    },
  });
  const singleTap = useTapGesture({
    onActivate: () => {
      scheduleOnRN(onTap);
    },
  });
  const pans = useSimultaneousGestures(pinch, move);
  const taps = useExclusiveGestures(doubleTap, singleTap);
  const gesture = useSimultaneousGestures(pans, dismiss, taps);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value + drag.value }, { scale: scale.value }] }));
  return (
    <GestureDetector gesture={gesture}>
      <View style={{ width, height }} className="items-center justify-center overflow-hidden">
        {status === "failed" ? (
          <View className="mx-page rounded-2xl bg-surface">
            <EmptyState icon="image" title="No se pudo cargar la foto" description="Revisa tu conexión y vuelve a abrirla." />
          </View>
        ) : (
          <Animated.View style={[{ width, height }, style]}>
            <Image source={{ uri: item.src }} style={{ width, height }} contentFit="contain" onLoad={() => setStatus("ready")} onError={() => setStatus("failed")} accessible={false} />
          </Animated.View>
        )}
        {status === "loading" ? (
          <View className="absolute" pointerEvents="none">
            <Spinner size="large" tone="primaryForeground" label="Cargando la foto" />
          </View>
        ) : null}
      </View>
    </GestureDetector>
  );
}
