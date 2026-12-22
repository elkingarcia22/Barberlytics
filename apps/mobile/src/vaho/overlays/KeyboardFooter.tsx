import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { cn } from "~/vaho/utils";

/**
 * KeyboardFooter (ola A, solo móvil): el pie con la acción principal que sube con el teclado, así
 * «Guardar» se toca sin cerrarlo. Sigue al teclado cuadro a cuadro, en el hilo de la UI.
 *
 * Hoy usa `useAnimatedKeyboard` de Reanimated porque funciona en Expo Go. Está marcado como
 * obsoleto: al pasar a *development build* se cambia por `KeyboardStickyView` de
 * react-native-keyboard-controller, aquí dentro y sin tocar las pantallas (DECISIONES.md).
 *
 * Dentro de una hoja (`sheetScreenOptions`) en iOS no hace falta: el sistema ya sube la hoja.
 */
export interface KeyboardFooterProps {
  children: React.ReactNode;
  /** Respeta la barra de inicio del iPhone cuando el teclado está cerrado. */
  safeArea?: boolean;
  /** Lo que hay debajo del pie y el teclado tapa igual (una barra de pestañas). */
  offset?: number;
  className?: string;
}

export function KeyboardFooter({ children, safeArea = true, offset = 0, className }: KeyboardFooterProps) {
  const keyboard = useAnimatedKeyboard();
  const insets = useSafeAreaInsets();
  const bottomInset = safeArea ? insets.bottom : 0;
  const lift = useAnimatedStyle(() => {
    const covered = Math.max(0, keyboard.height.value - bottomInset - offset);
    return { transform: [{ translateY: -covered }] };
  });
  return (
    <Animated.View style={[{ paddingBottom: bottomInset }, lift]}>
      {/* Animated.View no recibe clases de NativeWind: van en el hijo. */}
      <View className={cn("gap-2 border-t border-border/60 bg-background px-4 pt-3", className)}>{children}</View>
    </Animated.View>
  );
}
