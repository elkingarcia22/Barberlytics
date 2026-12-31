import * as React from "react";
import { Platform, View, type LayoutChangeEvent } from "react-native";
import ReanimatedSwipeable, { SwipeDirection, type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, { runOnJS, useAnimatedReaction, useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import type { IconName } from "@/icons/iconTypes";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { useVahoTheme, type ColorName } from "~/vaho/theme";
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
  /** El registro que pinta. Una lista reutiliza la fila para otro al desplazarse: si cambia, se cierra. */
  rowId?: string;
  onPress?: () => void;
  children: React.ReactNode;
}

/** La fila abierta de toda la app: al abrir otra, esta se cierra (como en Mail). */
type RowRef = React.RefObject<SwipeableMethods | null>;
let openRow: RowRef | null = null;

function setOpenRow(row: RowRef): void {
  if (openRow !== row) openRow?.current?.close();
  openRow = row;
}

function forgetOpenRow(row: RowRef): void {
  if (openRow === row) openRow = null;
}

const ACTION_WIDTH = 80;
const MAX_PER_SIDE = 2;
/** Fracción del ancho de la fila a partir de la cual el deslizar es completo. */
const FULL_SWIPE_FRACTION = 0.55;

const TONE: Record<NonNullable<SwipeAction["tone"]>, { box: string; text: string; ink: ColorName }> = {
  default: { box: "bg-text-secondary", text: "text-background", ink: "background" },
  positive: { box: "bg-success", text: "text-success-foreground", ink: "successForeground" },
  danger: { box: "bg-destructive", text: "text-destructive-foreground", ink: "destructiveForeground" },
};

// Al final, en el orden declarado: la destructiva, la última, queda en el borde.
function Actions({ actions, close }: { actions: readonly SwipeAction[]; close: () => void }) {
  const { theme } = useVahoTheme();
  return (
    <View className="flex-row" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {actions.map((action) => {
        const tone = TONE[action.tone ?? "default"];
        return (
          <VahoPressable
            key={action.id}
            onPress={() => {
              close();
              action.onPress();
            }}
            style={{ width: ACTION_WIDTH }}
            className={cn("items-center justify-center gap-1", tone.box)}
            rippleColor={theme.colors[tone.ink]}
          >
            <ThemaIcon name={action.icon} size="sm" color={theme.colors[tone.ink]} />
            <Text size="xs" weight="semibold" className={tone.text} numberOfLines={1}>
              {action.label}
            </Text>
          </VahoPressable>
        );
      })}
    </View>
  );
}

/** Con la fila quieta no se pintan: su color asomaba como una línea entre dos filas. */
function RevealOnSwipe({ translation, children }: { translation: SharedValue<number>; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => ({ opacity: Math.abs(translation.value) > 0.5 ? 1 : 0 }));
  return <Animated.View style={[{ flexDirection: "row" }, style]}>{children}</Animated.View>;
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

export function SwipeRow({ leading = [], trailing = [], fullSwipe = false, disabled = false, rowLabel, rowId, onPress, children }: SwipeRowProps) {
  const ref = React.useRef<SwipeableMethods>(null);
  const [width, setWidth] = React.useState(0);
  const beyond = React.useRef(false);
  /** Tras soltar, la fila cruza el umbral de vuelta: eso no es el dedo y no vibra. */
  const released = React.useRef(false);
  const start = leading.slice(0, MAX_PER_SIDE);
  const end = trailing.slice(0, MAX_PER_SIDE);
  const close = () => ref.current?.close();
  const all = [...start, ...end];
  const limit = width * FULL_SWIPE_FRACTION;

  // Se decide al soltar: después la fila vuelve sola a su tope y ya no se sabe si se deslizó del todo.
  const onWillOpen = (direction: SwipeDirection) => {
    setOpenRow(ref);
    released.current = true;
    if (!fullSwipe || !beyond.current) return;
    beyond.current = false;
    // La dirección es hacia dónde se movió el dedo: a la derecha asoman las del inicio.
    const first = direction === SwipeDirection.RIGHT ? start[0] : end[0];
    close();
    first?.onPress();
  };
  const onStartDrag = () => {
    released.current = false;
  };
  const onClosed = () => {
    released.current = false;
    forgetOpenRow(ref);
  };
  // Al irse la fila, o al recibir otro registro, no se queda abierta ni como «la abierta».
  React.useLayoutEffect(() => {
    ref.current?.reset();
    beyond.current = false;
    released.current = false;
    return () => forgetOpenRow(ref);
  }, [rowId]);

  const onCross = (isBeyond: boolean) => {
    if (released.current) return;
    beyond.current = isBeyond;
    haptic("selection");
  };

  const render = (actions: readonly SwipeAction[]) =>
    actions.length === 0
      ? undefined
      : (_progress: SharedValue<number>, translation: SharedValue<number>) => (
          <>
            {fullSwipe && width > 0 ? <FullSwipeWatcher translation={translation} limit={limit} onCross={onCross} /> : null}
            <RevealOnSwipe translation={translation}>
              <Actions actions={actions} close={close} />
            </RevealOnSwipe>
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
        onSwipeableOpenStartDrag={onStartDrag}
        onSwipeableCloseStartDrag={onStartDrag}
        onSwipeableWillOpen={onWillOpen}
        onSwipeableClose={onClosed}
      >
        {children}
      </ReanimatedSwipeable>
    </View>
  );
}
