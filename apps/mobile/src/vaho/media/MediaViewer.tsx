import { Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { FlatList, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { goBack } from "~/vaho/navigation/goBack";

import { ZoomableImage } from "./ZoomableImage";
import { shareUrl, useMediaRequest, type MediaItem } from "./mediaStore";

/** El visor es negro en los dos modos: la foto manda y el tema no la tiñe. */
const BACKDROP = "#000000";
const ON_BACKDROP = "#FFFFFF";

function ChromeButton({ label, icon, onPress }: { label: string; icon: "close" | "share"; onPress: () => void }) {
  return (
    <VahoPressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="h-12 w-12 items-center justify-center rounded-full bg-black/50" pressedClassName="active:bg-black/70">
      <ThemaIcon name={icon} color={ON_BACKDROP} />
    </VahoPressable>
  );
}

/**
 * MediaPreview en la app: un visor a pantalla completa (ola G). Deslizar de lado pasa de foto, pellizcar
 * o tocar dos veces la acerca, bajarla la cierra y un toque esconde los botones.
 */
export function MediaViewer({ items, initialIndex = 0, onClose }: { items: readonly MediaItem[]; initialIndex?: number; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = React.useState(Math.min(initialIndex, items.length - 1));
  const [zoomed, setZoomed] = React.useState(false);
  const [chrome, setChrome] = React.useState(true);
  const list = React.useRef<FlatList<MediaItem>>(null);
  const drag = useSharedValue(0);
  const backdrop = useAnimatedStyle(() => ({ opacity: interpolate(drag.value, [0, height / 2], [1, 0.3], "clamp") }));
  const current = items[index];
  const goTo = (next: number) => {
    if (next < 0 || next >= items.length) return;
    setIndex(next);
    list.current?.scrollToOffset({ offset: next * width, animated: !reducedMotion });
  };
  const position = `${index + 1} de ${items.length}`;
  return (
    <View className="flex-1">
      <StatusBar style="light" hidden={!chrome} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: BACKDROP }, backdrop]} />
      <View
        testID="media-viewer"
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Foto ${position}, ${current.alt}`}
        accessibilityActions={[
          { name: "increment", label: "Foto siguiente" },
          { name: "decrement", label: "Foto anterior" },
          { name: "escape", label: "Cerrar" },
        ]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === "escape") onClose();
          else goTo(index + (nativeEvent.actionName === "increment" ? 1 : -1));
        }}
        style={StyleSheet.absoluteFill}
      >
        <FlatList
          ref={list}
          data={items}
          horizontal
          pagingEnabled
          // Acercada, el dedo mueve la foto: pasar de página la sacaría de debajo.
          scrollEnabled={!zoomed}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={index}
          getItemLayout={(_, position) => ({ length: width, offset: width * position, index: position })}
          keyExtractor={(item) => item.id}
          onScroll={(event) => {
            const next = Math.round(event.nativeEvent.contentOffset.x / width);
            if (next !== index && next >= 0 && next < items.length) setIndex(next);
          }}
          scrollEventThrottle={32}
          renderItem={({ item }) => (
            <ZoomableImage item={item} width={width} height={height} drag={drag} reducedMotion={reducedMotion} onZoomChange={setZoomed} onTap={() => setChrome((shown) => !shown)} onClose={onClose} />
          )}
        />
      </View>
      {chrome ? (
        <>
          <View pointerEvents="box-none" className="absolute inset-x-0 flex-row items-center justify-between px-3" style={{ top: top + 8 }}>
            <ChromeButton label="Cerrar" icon="close" onPress={onClose} />
            {items.length > 1 ? (
              <Text size="sm" weight="medium" tabular style={{ color: ON_BACKDROP }} aria-hidden>
                {position}
              </Text>
            ) : null}
            <ChromeButton label="Compartir la foto" icon="share" onPress={() => void shareUrl(current.src, current.title ?? current.alt)} />
          </View>
          {current.title || current.meta ? (
            <View pointerEvents="none" className="absolute inset-x-0 bottom-0 gap-0.5 bg-black/50 px-4 pt-3" style={{ paddingBottom: bottom + 12 }}>
              {current.title ? (
                <Text weight="semibold" style={{ color: ON_BACKDROP }}>
                  {current.title}
                </Text>
              ) : null}
              {current.meta ? (
                <Text size="sm" style={{ color: ON_BACKDROP }}>
                  {current.meta}
                </Text>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

export function MediaViewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useMediaRequest(id);
  const close = goBack;
  return (
    <View className="flex-1">
      <Stack.Screen options={{ headerShown: false }} />
      {request && request.items.length > 0 ? (
        <MediaViewer items={request.items} initialIndex={request.index} onClose={close} />
      ) : (
        <EmptyState icon="image" title="Esta foto ya no está abierta" action={<Button onPress={close}>Cerrar</Button>} />
      )}
    </View>
  );
}
