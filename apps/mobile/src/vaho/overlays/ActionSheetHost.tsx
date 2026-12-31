import * as React from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

import { BACKDROP_ID } from "~/embed/embed";

import { ActionSheetPanel } from "./ActionSheetPanel";
import { DEFAULT_CANCEL_LABEL, type ActionSheetRequest } from "./actionSheetTypes";
import { usePresence } from "./usePresence";

/** De dónde sube la hoja mientras no se sabe cuánto mide. */
const START_HEIGHT = 480;

/**
 * Web (Expo para web): una hoja simple desde abajo. Es la vista previa de la doc; en la web del
 * producto la hoja de acciones es la de Vaho web (DropdownMenu en pantalla chica).
 */
export function ActionSheetHost({ request: current, onClose }: { request: ActionSheetRequest | null; onClose: () => void }) {
  const { shown: request, progress } = usePresence(current);
  const [height, setHeight] = React.useState(START_HEIGHT);
  if (!request) return null;
  return (
    // Una capa dentro del árbol y no un Modal: el Modal de React Native para web sale del contexto
    // donde NativeWind resuelve las variables del tema, y la hoja se pintaba sin colores.
    // Mientras sale ya no recibe toques: ni tapa lo de debajo ni se elige dos veces.
    <View style={[StyleSheet.absoluteFill, { pointerEvents: current ? "auto" : "none" }]} className="z-50 justify-end overflow-hidden" accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <Pressable testID={BACKDROP_ID} accessibilityLabel={request.cancelLabel ?? DEFAULT_CANCEL_LABEL} className="flex-1 bg-black/40" onPress={onClose} />
      </Animated.View>
      <Animated.View
        onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
        style={{ transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] }}
      >
        <ActionSheetPanel request={request} onClose={onClose} />
      </Animated.View>
    </View>
  );
}

export const NATIVE_PRESENTS = false;
/** Solo iOS la presenta el sistema. */
export function useNativeActionSheet(): ((request: ActionSheetRequest) => void) | null {
  return null;
}
