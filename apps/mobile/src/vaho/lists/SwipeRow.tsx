import * as React from "react";
import { Platform, View, type LayoutChangeEvent } from "react-native";
import ReanimatedSwipeable, { SwipeDirection, type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { runOnJS, useAnimatedReaction, type SharedValue } from "react-native-reanimated";

import type { IconName } from "@/icons/iconTypes";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * SwipeRow: acciones al deslizar una fila (ola D, solo móvil). Dos como máximo por lado; la
 * destructiva, la última y en rojo. Deslizar del todo ejecuta la primera del lado, solo si se puede
 * deshacer. Nunca es la única vía: las mismas acciones van en el «⋯» de la fila y como acciones del
 * lector de pantalla (VoiceOver: deslizar arriba o abajo; TalkBack: menú de acciones).
 */
export interface SwipeAction {
  id: string;
  label: string;
  icon: IconName;
  tone?: "default" | "positive" | "danger";
  onPress: () => void;
}

export interface SwipeRowProps {
  leading?: readonly SwipeAction[];
  trailing?: readonly SwipeAction[];
  /** Deslizar del todo ejecuta la primera del lado. Solo para lo que se puede deshacer. */
  fullSwipe?: boolean;
  /** En modo selección no se desliza. */
  disabled?: boolean;
  /** «Carlos Pérez, 10:30, Corte»: la fila para el lector. */
  rowLabel: string;
  onPress?: () => void;
  children: React.ReactNode;
}

const ACTION_WIDTH = 80;
const MAX_PER_SIDE = 2;
/** Fracción del ancho de la fila a partir de la cual el deslizar es completo. */
const FULL_SWIPE_FRACTION = 0.55;

const TONE: Record<NonNullable<SwipeAction["tone"]>, string> = {
  default: "bg-text-secondary",
  positive: "bg-success",
  danger: "bg-destructive",
};

// Al final, en el orden declarado: la destructiva, la última, queda en el borde.
function Actions({ actions, close }: { actions: readonly SwipeAction[]; close: () => void }) {
  const { theme } = useVahoTheme();
  return (
    <View className="flex-row" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {actions.map((action) => (
        <VahoPressable
          key={action.id}
          onPress={() => {
            close();
            action.onPress();
          }}
          style={{ width: ACTION_WIDTH }}
          className={cn("items-center justify-center gap-1", TONE[action.tone ?? "default"])}
        >
          <ThemaIcon name={action.icon} size="sm" color={theme.colors.primaryForeground} />
          <Text size="xs" weight="semibold" className="text-primary-foreground" numberOfLines={1}>
            {action.label}
          </Text>
        </VahoPressable>
      ))}
    </View>
  );
}

/** Vibra una vez al cruzar el umbral del deslizar completo, en los dos sentidos. */
function FullSwipeWatcher({ translation, limit, onCross }: { translation: SharedValue<number>; limit: number; onCross: (beyond: boolean) => void }) {
  useAnimatedReaction(
    () => Math.abs(translation.value) > limit,
    (beyond, previous) => {
      if (previous !== null && beyond !== previous) runOnJS(onCross)(beyond);
    },
    [limit],
  );
  return null;
}

export function SwipeRow({ leading = [], trailing = [], fullSwipe = false, disabled = false, rowLabel, onPress, children }: SwipeRowProps) {
  const ref = React.useRef<SwipeableMethods>(null);
  const [width, setWidth] = React.useState(0);
  const beyond = React.useRef(false);
  const start = leading.slice(0, MAX_PER_SIDE);
  const end = trailing.slice(0, MAX_PER_SIDE);
  const close = () => ref.current?.close();
  const all = [...start, ...end];
  const limit = width * FULL_SWIPE_FRACTION;

  const onCross = (isBeyond: boolean) => {
    beyond.current = isBeyond;
    haptic("selection");
  };

  const render = (actions: readonly SwipeAction[]) =>
    actions.length === 0
      ? undefined
      : (_progress: SharedValue<number>, translation: SharedValue<number>) => (
          <>
            {fullSwipe && width > 0 ? <FullSwipeWatcher translation={translation} limit={limit} onCross={onCross} /> : null}
            <Actions actions={actions} close={close} />
          </>
        );

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      // En iOS y Android la fila es un solo elemento con sus acciones para el lector. En la web, el rol
      // «button» haría un <button> dentro de otro: allí la fila de dentro ya es el botón.
      {...(Platform.OS === "web"
        ? {}
        : {
            accessible: true,
            accessibilityRole: onPress ? ("button" as const) : undefined,
            accessibilityLabel: rowLabel,
            accessibilityActions: [...(onPress ? [{ name: "activate" as const }] : []), ...all.map((a) => ({ name: a.id, label: a.label }))],
            onAccessibilityAction: (event: { nativeEvent: { actionName: string } }) => {
              const name = event.nativeEvent.actionName;
              if (name === "activate") onPress?.();
              else all.find((a) => a.id === name)?.onPress();
            },
          })}
    >
      <ReanimatedSwipeable
        ref={ref}
        enabled={!disabled && all.length > 0}
        friction={1.5}
        overshootLeft={fullSwipe && start.length > 0}
        overshootRight={fullSwipe && end.length > 0}
        leftThreshold={ACTION_WIDTH / 2}
        rightThreshold={ACTION_WIDTH / 2}
        renderLeftActions={render(start)}
        renderRightActions={render(end)}
        onSwipeableOpen={(direction) => {
          if (!fullSwipe || !beyond.current) return;
          // La dirección es hacia dónde se abrió: LEFT muestra las del inicio.
          const first = direction === SwipeDirection.LEFT ? start[0] : end[0];
          beyond.current = false;
          close();
          first?.onPress();
        }}
      >
        {children}
      </ReanimatedSwipeable>
    </View>
  );
}
