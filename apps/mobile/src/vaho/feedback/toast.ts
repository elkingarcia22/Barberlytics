import { AccessibilityInfo, Platform } from "react-native";
import { toast as sonner } from "sonner-native";

import { haptic } from "~/vaho/haptics/haptics";

/**
 * toast(): la misma llamada que en la web (Sonner), con lo que la librería no trae (ola B):
 * el háptico del resultado (aquí vibra «Guardado», no el botón), el anuncio al lector de pantalla y,
 * en Android, un tiempo más largo para quien lee despacio.
 */
interface ToastOptions {
  description?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

const DURATION = Platform.select({ android: 6000, default: 4000 });

function announce(message: string, description?: string) {
  AccessibilityInfo.announceForAccessibility([message, description].filter(Boolean).join(". "));
}

function show(kind: "success" | "error" | "warning" | "info" | "message", message: string, options: ToastOptions = {}) {
  if (kind === "success") haptic("success");
  else if (kind === "error") haptic("error");
  else if (kind === "warning") haptic("warning");
  announce(message, options.description);
  const config = { description: options.description, duration: options.duration ?? DURATION, action: options.action ? { label: options.action.label, onClick: options.action.onClick } : undefined };
  return kind === "message" ? sonner(message, config) : sonner[kind](message, config);
}

export const toast = Object.assign((message: string, options?: ToastOptions) => show("message", message, options), {
  success: (message: string, options?: ToastOptions) => show("success", message, options),
  error: (message: string, options?: ToastOptions) => show("error", message, options),
  warning: (message: string, options?: ToastOptions) => show("warning", message, options),
  info: (message: string, options?: ToastOptions) => show("info", message, options),
  dismiss: (id?: string | number) => sonner.dismiss(id),
});
