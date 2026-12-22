import { Image } from "expo-image";
import { Stack } from "expo-router";
import * as React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { useVahoTheme } from "~/vaho/theme";
import { Heading, Text } from "~/vaho/typography";

/**
 * CoverHero: una pantalla con foto arriba (ola G). La foto pasa por debajo de la barra de estado, se
 * estira al tirar hacia abajo y se pliega bajo la cabecera, que entonces se vuelve opaca y dice el
 * título. Es la pantalla entera: lleva su propio scroll.
 */
export interface CoverHeroProps {
  imageUrl?: string | null;
  title: string;
  lead?: string;
  /** Junto al título: una insignia, una calificación. */
  aside?: React.ReactNode;
  children: React.ReactNode;
}

const PHOTO_HEIGHT = 192;
const HEADER_HEIGHT = 44;
const FADE_MS = 300;
/** Sobre la foto, letra y velo no siguen al tema: la foto es la misma en claro y en oscuro. */
const VEIL = "#000000";
const ON_PHOTO = "#FFFFFF";

export function CoverHero({ imageUrl, title, lead, aside, children }: CoverHeroProps) {
  const { theme } = useVahoTheme();
  const { top } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const gradientId = `cover-${React.useId().replace(/:/g, "")}`;
  const [folded, setFolded] = React.useState(false);
  const height = PHOTO_HEIGHT + top;
  const foldAt = height - top - HEADER_HEIGHT;
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    y.value = event.contentOffset.y;
  });
  useAnimatedReaction(
    () => y.value >= foldAt,
    (now, before) => {
      if (now !== before) scheduleOnRN(setFolded, now);
    },
  );
  const photoStyle = useAnimatedStyle(() => {
    // Al tirar hacia abajo, `y` es negativo: la foto crece lo mismo y sigue pegada arriba.
    const pull = reduced ? 0 : Math.max(0, -y.value);
    return { transform: [{ translateY: -pull / 2 }, { scale: 1 + pull / height }] };
  });
  const barStyle = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [foldAt - 24, foldAt], [0, 1], Extrapolation.CLAMP) }));

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{ title: folded ? title : "", headerTransparent: true, headerLargeTitleEnabled: false, headerStyle: { backgroundColor: "transparent" }, headerTintColor: folded || !imageUrl ? theme.colors.primary : ON_PHOTO }}
      />
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ height }} className="justify-end">
          <Animated.View style={[StyleSheet.absoluteFill, photoStyle]} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {/* Animated.View no recibe clases de NativeWind: el color va en una View por dentro. */}
            <View className="absolute inset-0 bg-muted" />
            {imageUrl ? <Image source={{ uri: imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={reduced ? 0 : FADE_MS} accessible={false} /> : null}
            {imageUrl ? (
              <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
                <Defs>
                  <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={VEIL} stopOpacity={0.35} />
                    <Stop offset="0.35" stopColor={VEIL} stopOpacity={0.1} />
                    <Stop offset="1" stopColor={VEIL} stopOpacity={0.75} />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
              </Svg>
            ) : null}
          </Animated.View>
          <View className="flex-row items-end gap-3 p-page">
            <View className="flex-1 gap-1">
              <Heading level={2} style={imageUrl ? { color: ON_PHOTO } : undefined}>
                {title}
              </Heading>
              {lead ? <Text style={imageUrl ? { color: ON_PHOTO } : undefined}>{lead}</Text> : null}
            </View>
            {/* Con su propio fondo: una insignia tenue no se lee sobre la foto. */}
            {aside ? <View className="rounded-full bg-surface">{aside}</View> : null}
          </View>
        </View>
        <View className="gap-6 bg-background p-page">{children}</View>
      </Animated.ScrollView>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, left: 0, right: 0, height: top + HEADER_HEIGHT }, barStyle]}>
        <View className="flex-1 border-b border-border/60 bg-background" />
      </Animated.View>
    </View>
  );
}
