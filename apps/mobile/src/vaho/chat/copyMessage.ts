import * as Clipboard from "expo-clipboard";
import { AccessibilityInfo } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";

/** Copia un mensaje; vibra suave y se dice. Devuelve si se pudo. */
export async function copyMessage(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
  } catch {
    return false;
  }
  haptic("tap");
  AccessibilityInfo.announceForAccessibility("Copiado");
  return true;
}
