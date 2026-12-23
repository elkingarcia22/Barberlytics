import * as React from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { BACKDROP_ID } from "~/embed/embed";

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
        <View className="gap-2 rounded-t-3xl bg-surface p-card pb-10">
          {request.title ? <Text className="px-2 pb-1 text-center font-body-semibold text-[13px] text-text-muted">{request.title}</Text> : null}
          {request.message ? <Text className="px-2 pb-2 text-center font-body text-[13px] text-text-muted">{request.message}</Text> : null}
          {request.options
            .filter((option) => !option.disabled)
            .map((option) => (
              <Pressable
                key={option.label}
                accessibilityRole="button"
                className="min-h-[48px] justify-center rounded-xl px-4 active:bg-muted"
                onPress={() => {
                  onClose();
                  option.onPress();
                }}
              >
                <Text className={option.destructive ? "font-body-medium text-[17px] text-destructive" : "font-body-medium text-[17px] text-text-primary"}>{option.label}</Text>
              </Pressable>
            ))}
          <Pressable accessibilityRole="button" className="mt-1 min-h-[48px] items-center justify-center rounded-xl bg-muted" onPress={onClose}>
            <Text className="font-body-semibold text-[17px] text-text-primary">{request.cancelLabel ?? DEFAULT_CANCEL_LABEL}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

export const NATIVE_PRESENTS = false;
export const useNativeActionSheet = undefined;
