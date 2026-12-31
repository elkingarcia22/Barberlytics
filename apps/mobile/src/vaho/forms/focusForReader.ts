import type * as React from "react";
import { AccessibilityInfo, Platform, type View } from "react-native";

/** La vista ya montada (en RN 0.88 el componente y su instancia tienen tipos distintos). */
export type HostView = React.ComponentRef<typeof View>;

/** Lleva ahí el foco del lector de pantalla. Lo que no es de texto no abre teclado: solo se señala. */
export function focusForReader(view: HostView | null): void {
  if (!view) return;
  if (Platform.OS === "web") view.focus();
  else AccessibilityInfo.sendAccessibilityEvent(view, "focus");
}

/** Lo dice después de lo que esté sonando: en iOS, mover el foco corta un anuncio que no hace cola. */
export function announceNext(message: string): void {
  if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
  else AccessibilityInfo.announceForAccessibility(message);
}
