import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { HAPTICS, type HapticMoment } from "@/lib/haptics/haptics";

const IMPACT: Record<string, Haptics.ImpactFeedbackStyle> = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
  soft: Haptics.ImpactFeedbackStyle.Soft,
  rigid: Haptics.ImpactFeedbackStyle.Rigid,
};

const NOTIFICATION: Record<string, Haptics.NotificationFeedbackType> = {
  success: Haptics.NotificationFeedbackType.Success,
  warning: Haptics.NotificationFeedbackType.Warning,
  error: Haptics.NotificationFeedbackType.Error,
};

const ANDROID: Record<HapticMoment, Haptics.AndroidHaptics> = {
  success: Haptics.AndroidHaptics.Confirm,
  warning: Haptics.AndroidHaptics.Reject,
  error: Haptics.AndroidHaptics.Reject,
  selection: Haptics.AndroidHaptics.Segment_Tick,
  tap: Haptics.AndroidHaptics.Virtual_Key,
  press: Haptics.AndroidHaptics.Long_Press,
};

/**
 * Dispara el háptico de un momento de Vaho. Nunca lanza: si el teléfono no puede vibrar (o es la
 * vista previa web), no pasa nada, porque el háptico siempre acompaña algo que ya se ve.
 */
export function haptic(moment: HapticMoment): void {
  const token = HAPTICS[moment];
  if (Platform.OS === "web") {
    globalThis.navigator?.vibrate?.(token.web as number[]);
    return;
  }
  // Android: los hápticos del sistema (como los de iOS y sin pedir el permiso VIBRATE), que es lo
  // que recomienda Expo; el aviso usa «Reject» porque Android no tiene uno propio (ola B).
  if (Platform.OS === "android") {
    Haptics.performAndroidHapticsAsync(ANDROID[moment]).catch(() => undefined);
    return;
  }
  const run = () => {
    switch (token.native.kind) {
      case "notification":
        return Haptics.notificationAsync(NOTIFICATION[token.native.type]);
      case "impact":
        return Haptics.impactAsync(IMPACT[token.native.style]);
      case "selection":
        return Haptics.selectionAsync();
    }
  };
  run().catch(() => undefined);
}

export type { HapticMoment };
