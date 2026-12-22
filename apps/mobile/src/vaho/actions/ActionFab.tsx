import * as React from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import Animated, { FadeIn, FadeOut, LinearTransition, useReducedMotion } from "react-native-reanimated";

import type { IconName } from "@/icons/iconTypes";
import { toast } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { MAX_SCALE, Text } from "~/vaho/typography";

/**
 * ActionFab: el botón flotante de crear, solo en Android (ola G). Hace la acción; no despliega nada. Al
 * bajar por la pantalla se encoge al icono y con el teclado se esconde. Lo pone `ModuleScreen`: una
 * pantalla solo marca su acción principal con `create`.
 */
export interface ActionFabProps {
  label: string;
  icon?: IconName;
  onPress: () => void;
  /** `false` lo deja en el icono. Sale de `useFabScroll`. */
  extended?: boolean;
  blockedReason?: string | null;
}

const MOTION_MS = 180;

export function ActionFab({ label, icon = "plus", onPress, extended = true, blockedReason }: ActionFabProps) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const keyboardOpen = useKeyboardState((state) => state.isVisible);
  if (keyboardOpen) return null;
  return (
    <Animated.View
      entering={reduced ? undefined : FadeIn.duration(MOTION_MS)}
      exiting={reduced ? undefined : FadeOut.duration(MOTION_MS)}
      layout={reduced ? undefined : LinearTransition.duration(MOTION_MS)}
      style={{ position: "absolute", right: 16, bottom: 16, borderRadius: 16, elevation: 6, boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)" }}
    >
      <VahoPressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={blockedReason ?? undefined}
        onPress={blockedReason ? () => toast.info(blockedReason) : onPress}
        rippleColor={theme.colors.primaryForeground}
        pressedClassName="active:bg-primary/80"
        style={{ borderRadius: 16, minWidth: 56 }}
        className="h-14 flex-row items-center justify-center gap-2 overflow-hidden bg-primary px-4"
      >
        <ThemaIcon name={icon} tone="inverse" />
        {extended ? (
          <Text size="sm" weight="semibold" maxScale={MAX_SCALE.chrome} className="text-primary-foreground">
            {label}
          </Text>
        ) : null}
      </VahoPressable>
    </Animated.View>
  );
}

/** Lo que hay que mover para que cuente como bajar o subir, y no un temblor del dedo. */
const SCROLL_SLACK = 8;

/** Bajar encoge el botón; subir o llegar arriba lo extiende. */
export function useFabScroll() {
  const [extended, setExtended] = React.useState(true);
  const last = React.useRef(0);
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    if (y > SCROLL_SLACK && Math.abs(y - last.current) < SCROLL_SLACK) return;
    setExtended(y <= SCROLL_SLACK || y < last.current);
    last.current = y;
  };
  return { extended, onScroll };
}
