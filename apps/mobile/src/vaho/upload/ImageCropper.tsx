import * as React from "react";
import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { StyleSheet, View, type AccessibilityActionEvent, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { clampView, coverScale, cropArea, guideIn, MAX_ZOOM, MIN_ZOOM, scaleArea, turned, type CropArea, type CropView, type Size } from "./cropMath";

/**
 * ImageCropper: encuadrar una foto con el dedo. Se arrastra para moverla y se pellizca para acercarla bajo una guía fija;
 * debajo, los mismos ajustes en botones, para quien no puede pellizcar. No cambia la foto: `onChange` da el trozo elegido
 * y `cropImage` lo exporta.
 */
export interface ImageCropValue {
  area: CropArea;
  /** La foto en la que se midió `area`, ya girada. Android la carga reducida: no siempre mide lo que el archivo. */
  photo: Size;
  /** 0, 90, 180 o 270. */
  rotation: number;
  zoom: number;
}

export interface ImageCropperProps {
  uri: string;
  /** Ancho entre alto del sitio donde se verá: 1 en un isologo, 16 / 9 en la portada. */
  aspect?: number;
  /** `round` solo cambia la guía: el resultado sigue siendo un cuadrado. */
  cropShape?: "rect" | "round";
  onValueChange?: (value: ImageCropValue) => void;
  "aria-label"?: string;
}

const MARGIN = 16;
const ZOOM_STEP = 0.5;
const SETTLE_MS = 180;
const START: CropView = { x: 0, y: 0, zoom: 1 };

export function ImageCropper({ uri, aspect = 1, cropShape = "rect", onValueChange, "aria-label": accessibilityLabel = "Encuadre de la foto" }: ImageCropperProps) {
  const isStill = useReducedMotion();
  const [side, setSide] = React.useState(0);
  const [photo, setPhoto] = React.useState<Size | null>(null);
  const [rotation, setRotation] = React.useState(0);
  const [zoom, setZoom] = React.useState(MIN_ZOOM);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const from = useSharedValue<CropView>(START);

  const guide = guideIn(side, aspect, MARGIN);
  const height = guide.height + MARGIN * 2;
  const size = photo ?? { width: 1, height: 1 };
  const shown = turned(size, rotation);

  const report = (view: CropView, degrees: number) => {
    if (!photo || side === 0) return;
    const upright = turned(photo, degrees);
    onValueChange?.({ area: cropArea(view, upright, guide), photo: upright, rotation: degrees, zoom: view.zoom });
  };
  const settle = (view: CropView) => {
    setZoom(view.zoom);
    report(view, rotation);
  };
  const go = (view: CropView, degrees = rotation) => {
    const next = clampView(view, turned(size, degrees), guide);
    const move = (value: number) => (isStill ? value : withTiming(value, { duration: SETTLE_MS }));
    x.set(move(next.x));
    y.set(move(next.y));
    scale.set(move(next.zoom));
    setZoom(next.zoom);
    report(next, degrees);
  };
  const zoomBy = (step: number) => {
    haptic("selection");
    go({ x: x.get(), y: y.get(), zoom: zoom + step });
  };
  const turn = () => {
    haptic("selection");
    const next = (rotation + 90) % 360;
    setRotation(next);
    go(START, next);
  };
  const reset = () => {
    setRotation(0);
    go(START, 0);
  };

  const remember = () => {
    "worklet";
    from.set({ x: x.get(), y: y.get(), zoom: scale.get() });
  };
  const apply = (view: CropView) => {
    "worklet";
    const next = clampView(view, shown, guide);
    x.set(next.x);
    y.set(next.y);
    scale.set(next.zoom);
  };
  const finish = () => {
    "worklet";
    runOnJS(settle)({ x: x.get(), y: y.get(), zoom: scale.get() });
  };
  const pan = Gesture.Pan()
    .maxPointers(2)
    .onStart(remember)
    .onUpdate((event) => apply({ x: from.get().x + event.translationX, y: from.get().y + event.translationY, zoom: scale.get() }))
    .onEnd(finish);
  const pinch = Gesture.Pinch()
    .onStart(remember)
    .onUpdate((event) => apply({ x: x.get(), y: y.get(), zoom: from.get().zoom * event.scale }))
    .onEnd(finish);

  const base = coverScale(shown, guide);
  const photoStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }] }));
  const isReady = photo !== null && side > 0;
  const onAction = (event: AccessibilityActionEvent) => zoomBy(event.nativeEvent.actionName === "increment" ? ZOOM_STEP : -ZOOM_STEP);

  return (
    <View className="gap-3" onLayout={(event: LayoutChangeEvent) => setSide(event.nativeEvent.layout.width)}>
      <GestureDetector gesture={Gesture.Simultaneous(pan, pinch)}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={{ text: `Acercada ${Math.round(zoom * 100)} %` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={onAction}
          className="items-center justify-center overflow-hidden rounded-2xl bg-muted"
          style={{ height: side === 0 ? undefined : height }}
        >
          <Animated.View style={photoStyle}>
            <Image
              source={{ uri }}
              accessible={false}
              contentFit="fill"
              onLoad={(event) => setPhoto({ width: event.source.width, height: event.source.height })}
              style={{ width: size.width * base, height: size.height * base, opacity: isReady ? 1 : 0, transform: [{ rotate: `${rotation}deg` }] }}
            />
          </Animated.View>
          <Guide guide={guide} canvas={{ width: side, height }} isRound={cropShape === "round"} />
        </View>
      </GestureDetector>
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Alejar" disabled={zoom <= MIN_ZOOM} onPress={() => zoomBy(-ZOOM_STEP)}>
            <ThemaIcon name="zoomOut" size="md" />
          </Button>
          <Text size="sm" tone="muted" tabular className="w-14 text-center">
            {Math.round(zoom * 100)} %
          </Text>
          <Button variant="ghost" size="icon" aria-label="Acercar" disabled={zoom >= MAX_ZOOM} onPress={() => zoomBy(ZOOM_STEP)}>
            <ThemaIcon name="zoomIn" size="md" />
          </Button>
        </View>
        <View className="flex-row items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Girar 90 grados" onPress={turn}>
            <ThemaIcon name="rotateRight" size="md" />
          </Button>
          <Button variant="ghost" size="sm" onPress={reset}>
            Restablecer
          </Button>
        </View>
      </View>
    </View>
  );
}

/** Lo de fuera de la guía, oscurecido con un borde ancho: así el hueco puede ser redondo sin una máscara. */
function Guide({ guide, canvas, isRound }: { guide: Size; canvas: Size; isRound: boolean }) {
  const shade = Math.max(canvas.width, canvas.height);
  const radius = isRound ? guide.width / 2 : 0;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} className="items-center justify-center">
      <View
        className="absolute border-black/45"
        style={{ width: guide.width + shade * 2, height: guide.height + shade * 2, borderWidth: shade, borderRadius: isRound ? radius + shade : 0 }}
      />
      <View className="border-2 border-white" style={{ width: guide.width, height: guide.height, borderRadius: radius }} />
    </View>
  );
}

/** Exporta el trozo elegido como una foto nueva; la original no se toca. */
export async function cropImage(uri: string, { area, photo, rotation }: ImageCropValue): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  const upright = await (rotation === 0 ? context : context.rotate(rotation)).renderAsync();
  const { x, y, width, height } = scaleArea(area, photo, upright);
  const image = await ImageManipulator.manipulate(upright).crop({ originX: x, originY: y, width, height }).renderAsync();
  return (await image.saveAsync({ compress: 0.9, format: SaveFormat.JPEG })).uri;
}
