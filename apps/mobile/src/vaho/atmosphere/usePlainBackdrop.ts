import * as React from "react";
import { AccessibilityInfo, Platform } from "react-native";

type Setting = { read: () => Promise<boolean>; event: "darkerSystemColorsChanged" | "reduceTransparencyChanged" | "highTextContrastChanged" };

const SETTINGS: readonly Setting[] =
  Platform.OS === "ios"
    ? [
        { read: () => AccessibilityInfo.isDarkerSystemColorsEnabled(), event: "darkerSystemColorsChanged" },
        { read: () => AccessibilityInfo.isReduceTransparencyEnabled(), event: "reduceTransparencyChanged" },
      ]
    : Platform.OS === "android"
      ? [{ read: () => AccessibilityInfo.isHighTextContrastEnabled(), event: "highTextContrastChanged" }]
      : [];

/**
 * Si la persona pidió más contraste o menos transparencia en su teléfono. Los fondos de atmósfera se
 * apagan entonces: el texto queda sobre el color liso del tema.
 */
export function usePlainBackdrop(): boolean {
  const [on, setOn] = React.useState<readonly string[]>([]);
  React.useEffect(() => {
    let alive = true;
    const set = (event: string, enabled: boolean) => {
      if (alive) setOn((now) => (enabled ? [...now.filter((item) => item !== event), event] : now.filter((item) => item !== event)));
    };
    const subscriptions = SETTINGS.map(({ read, event }) => {
      // Sin respuesta del sistema, el fondo se queda: es lo normal.
      read().then((enabled) => set(event, enabled), () => undefined);
      return AccessibilityInfo.addEventListener(event, (enabled: boolean) => set(event, enabled));
    });
    return () => {
      alive = false;
      subscriptions.forEach((subscription) => subscription?.remove());
    };
  }, []);
  return on.length > 0;
}
