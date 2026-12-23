import * as React from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { BACKDROP_ID } from "~/embed/embed";
import { cn } from "~/vaho/utils";

import { setAlertPresenter, type EmbedAlert } from "./embedAlert";
import { usePresence } from "./usePresence";

/** Lo más largo que cabe en medio renglón. Si un botón no cabe, van uno debajo del otro: el texto nunca se parte. */
const MAX_ROW_LABEL = 12;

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
  const isStacked = [alert.confirmLabel, alert.cancelLabel ?? ""].some((label) => label.length > MAX_ROW_LABEL);
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] });
  return (
    // Mientras sale ya no recibe toques: ni tapa lo de debajo ni se elige dos veces.
    <View style={[StyleSheet.absoluteFill, { pointerEvents: current ? "auto" : "none" }]} className="z-50 items-center justify-center p-8" accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <Pressable testID={BACKDROP_ID} accessibilityLabel={alert.cancelLabel ?? alert.confirmLabel} className="flex-1 bg-black/50" onPress={() => answer(false)} />
      </Animated.View>
      <Animated.View accessibilityRole="alert" style={{ width: "100%", maxWidth: 300, opacity: progress, transform: [{ scale }] }}>
        <View className="gap-1.5 rounded-[28px] border border-border bg-surface p-5 shadow-lg">
          <Text className="font-body-semibold text-[17px] text-text-primary">{alert.title}</Text>
          {alert.message ? <Text className="font-body text-[15px] leading-[21px] text-text-secondary">{alert.message}</Text> : null}
          {/* En fila, «Cancelar» a la izquierda; apiladas, abajo. Es el orden de las guías de Apple. */}
          <View className={isStacked ? "mt-4 flex-col-reverse gap-2" : "mt-4 flex-row gap-2"}>
            {alert.cancelLabel ? <AlertButton label={alert.cancelLabel} kind="cancel" isStacked={isStacked} onPress={() => answer(false)} /> : null}
            <AlertButton label={alert.confirmLabel} kind={alert.destructive ? "destructive" : "confirm"} isStacked={isStacked} onPress={() => answer(true)} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

type ButtonKind = "cancel" | "confirm" | "destructive";

const BUTTON: Readonly<Record<ButtonKind, { box: string; text: string }>> = {
  cancel: { box: "bg-muted", text: "text-text-primary" },
  confirm: { box: "bg-primary", text: "text-primary-foreground" },
  destructive: { box: "bg-destructive", text: "text-destructive-foreground" },
};

function AlertButton({ label, kind, isStacked, onPress }: { label: string; kind: ButtonKind; isStacked: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className={cn("h-12 items-center justify-center rounded-2xl px-3 active:opacity-70", !isStacked && "flex-1", BUTTON[kind].box)}>
      <Text numberOfLines={1} className={cn("font-body-semibold text-[15px]", BUTTON[kind].text)}>{label}</Text>
    </Pressable>
  );
}
