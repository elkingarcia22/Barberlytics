import Constants from "expo-constants";
import { Platform } from "react-native";

/** El puerto de `npm run dev`, la web en este equipo. */
const DEV_PORT = 5173;

/**
 * Dónde está la web, para abrir en el navegador lo que la app aún no tiene. En una versión para la gente manda
 * `EXPO_PUBLIC_WEB_URL`, que se pone al compilar; sin ella no se inventa una dirección (`null`). Mientras se
 * desarrolla es la web del equipo que sirve el código.
 */
export function resolveWebUrl({ configured, hostUri, isDev, isWeb }: { configured?: string; hostUri?: string; isDev: boolean; isWeb: boolean }): string | null {
  if (configured?.trim()) return configured.trim().replace(/\/+$/, "");
  if (!isDev) return null;
  const host = isWeb ? "localhost" : (hostUri?.split(":")[0] ?? "localhost");
  return `http://${host}:${DEV_PORT}`;
}

export const WEB_URL = resolveWebUrl({ configured: process.env.EXPO_PUBLIC_WEB_URL, hostUri: Constants.expoConfig?.hostUri, isDev: __DEV__, isWeb: Platform.OS === "web" });
