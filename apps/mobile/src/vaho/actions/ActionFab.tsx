import { Platform, StyleSheet, View } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import Animated, { FadeIn, FadeOut, useReducedMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-screens/experimental";

import type { IconName } from "@/icons/iconTypes";
import { toast } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";

/**
 * ActionFab: la acción principal de la agenda, un botón redondo abajo a la derecha, igual en iOS, Android
 * y web chica (`docs/movil/REGLAS.md`, regla 4). Hace la acción; no despliega nada. Con el teclado se esconde.
 * Lo pone `ModuleScreen` con `roundPrimary`. En las demás pantallas la principal abre la fila de acciones (`ScreenActionsRow`).
 */
export interface ActionFabProps {
  /** No se ve: lo dice el lector de pantalla. */
  label: string;
  icon?: IconName;
  onPress: () => void;
  blockedReason?: string | null;
}

const MOTION_MS = 180;
const SIZE = 56;
const EDGE = 16;
/** Lo que el contenido deja libre abajo para que la última fila suba por encima del botón. */
export const FAB_CLEARANCE = SIZE + EDGE * 2;

/** En iOS el contenido pasa por debajo de las pestañas: esta zona mide su alto. En Android ya viene descontado. */
const Dock = Platform.OS === "ios" ? SafeAreaView : View;

export function ActionFab({ label, icon = "plus", onPress, blockedReason }: ActionFabProps) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const keyboardOpen = useKeyboardState((state) => state.isVisible);
  if (keyboardOpen) return null;
  return (
    <Dock pointerEvents="box-none" style={StyleSheet.absoluteFill} {...(Platform.OS === "ios" ? { edges: { bottom: true } } : null)}>
      <View pointerEvents="box-none" style={{ flex: 1, alignItems: "flex-end", justifyContent: "flex-end", padding: EDGE }}>
        <Animated.View
          entering={reduced ? undefined : FadeIn.duration(MOTION_MS)}
          exiting={reduced ? undefined : FadeOut.duration(MOTION_MS)}
          style={{ borderRadius: SIZE / 2, elevation: 6, boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)" }}
        >
          <VahoPressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityHint={blockedReason ?? undefined}
            onPress={blockedReason ? () => toast.info(blockedReason) : onPress}
            rippleColor={theme.colors.primaryForeground}
            pressedClassName="active:bg-primary/80"
            style={{ borderRadius: SIZE / 2, width: SIZE, height: SIZE }}
            className="items-center justify-center overflow-hidden bg-primary"
          >
            <ThemaIcon name={icon} tone="inverse" />
          </VahoPressable>
        </Animated.View>
      </View>
    </Dock>
  );
}
