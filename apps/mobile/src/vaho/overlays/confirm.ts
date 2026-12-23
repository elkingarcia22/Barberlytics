import { Alert, Platform } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";

import { askInEmbed } from "./embedAlert";

/**
 * confirm-dialog / alert-dialog: las confirmaciones son la alerta del sistema (ola A, decisión 7),
 * con los textos de Vaho. Devuelve si la persona confirmó. Lo que tiene más de dos salidas va en una
 * hoja de acciones, no aquí.
 */
export interface ConfirmRequest {
  title: string;
  message?: string;
  /** El verbo de lo que pasa: «Borrar», «Cancelar la cita». Nunca «Aceptar». */
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function confirm({ title, message, confirmLabel, cancelLabel = "Cancelar", destructive = false }: ConfirmRequest): Promise<boolean> {
  if (destructive) haptic("warning");
  const asked = askInEmbed({ title, message, confirmLabel, cancelLabel, destructive });
  if (asked) return asked;
  if (Platform.OS === "web") {
    // React Native para web no pinta Alert: la vista previa usa la del navegador.
    return Promise.resolve(typeof window !== "undefined" && window.confirm([title, message].filter(Boolean).join("\n\n")));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: "cancel", onPress: () => resolve(false) },
        { text: confirmLabel, style: destructive ? "destructive" : "default", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Una explicación corta que se cierra con «Entendido» (qué mide una cifra, de dónde sale un texto). */
export function notify(title: string, message?: string): void {
  if (askInEmbed({ title, message, confirmLabel: "Entendido" })) return;
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") window.alert([title, message].filter(Boolean).join("\n\n"));
    return;
  }
  Alert.alert(title, message);
}
