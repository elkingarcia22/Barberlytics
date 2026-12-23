import * as React from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { BACKDROP_ID } from "~/embed/embed";

import { setAlertPresenter, type EmbedAlert } from "./embedAlert";
import { usePresence } from "./usePresence";

/** La alerta del sistema, como se ve en un teléfono, para la ficha de la doc: en la web no hay una que pintar. */
export function AlertHost() {
  const [current, setCurrent] = React.useState<EmbedAlert | null>(null);
  React.useEffect(() => {
    setAlertPresenter(setCurrent);
    return () => setAlertPresenter(null);
  }, []);
  const { shown: alert, progress } = usePresence(current);
  if (!alert) return null;
  const answer = (isConfirmed: boolean) => {
    if (!current) return;
    setCurrent(null);
    current.answer(isConfirmed);
  };
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] });
  return (
    // Mientras sale ya no recibe toques: ni tapa lo de debajo ni se elige dos veces.
    <View style={[StyleSheet.absoluteFill, { pointerEvents: current ? "auto" : "none" }]} className="z-50 items-center justify-center p-8" accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <Pressable testID={BACKDROP_ID} accessibilityLabel={alert.cancelLabel ?? alert.confirmLabel} className="flex-1 bg-black/50" onPress={() => answer(false)} />
      </Animated.View>
      <Animated.View accessibilityRole="alert" style={{ width: "100%", maxWidth: 290, opacity: progress, transform: [{ scale }] }}>
        <View className="gap-1.5 rounded-3xl bg-surface p-5 shadow-lg">
          <Text className="font-body-semibold text-[17px] text-text-primary">{alert.title}</Text>
          {alert.message ? <Text className="font-body text-[15px] leading-[21px] text-text-secondary">{alert.message}</Text> : null}
          <View className="mt-3 flex-row gap-2">
            {alert.cancelLabel ? <AlertButton label={alert.cancelLabel} onPress={() => answer(false)} /> : null}
            <AlertButton label={alert.confirmLabel} destructive={alert.destructive} onPress={() => answer(true)} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

function AlertButton({ label, destructive = false, onPress }: { label: string; destructive?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[44px] flex-1 items-center justify-center rounded-xl bg-muted px-3 active:opacity-70">
      <Text className={destructive ? "text-center font-body-semibold text-[15px] text-destructive" : "text-center font-body-semibold text-[15px] text-text-primary"}>{label}</Text>
    </Pressable>
  );
}
