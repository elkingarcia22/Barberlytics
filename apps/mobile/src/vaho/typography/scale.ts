import * as React from "react";
import { AccessibilityInfo, PixelRatio, Platform } from "react-native";

/**
 * La letra grande del sistema. React Native agranda todo el texto por igual (hasta ×3,57 en iOS);
 * Apple agranda menos los títulos que el cuerpo. Cada nivel lleva un tope que imita la curva de
 * Apple (docs/movil/olas/ola-b.md, decisión 1). 0 = sin tope.
 */
export const MAX_SCALE = {
  h1: 1.75,
  h2: 2,
  h3: 2.3,
  h4: 2.75,
  h5: 3,
  /** Etiquetas de altura fija: botón, badge, tag, chip. */
  chrome: 1.5,
  body: 0,
} as const;

/** A partir de aquí (xxxLarge) lo que se truncaba en una línea pasa a dos. */
export const LARGE_TEXT_SCALE = 1.35;

/** El tamaño de letra que eligió la persona (1 = normal). Se actualiza al volver a la app. */
export function useFontScale(): number {
  const [scale, setScale] = React.useState(() => PixelRatio.getFontScale());
  React.useEffect(() => {
    const sub = AccessibilityInfo.addEventListener?.("change" as never, () => setScale(PixelRatio.getFontScale()));
    return () => sub?.remove?.();
  }, []);
  return scale;
}

/** iOS «Texto en negrita»: Inter es letra propia y el sistema no la engruesa sola; Vaho sube un peso. */
export function useBoldText(): boolean {
  const [bold, setBold] = React.useState(false);
  React.useEffect(() => {
    if (Platform.OS !== "ios") return;
    AccessibilityInfo.isBoldTextEnabled().then(setBold).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("boldTextChanged", setBold);
    return () => sub.remove();
  }, []);
  return bold;
}
