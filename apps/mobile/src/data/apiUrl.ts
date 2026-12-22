import Constants from "expo-constants";
import { Platform } from "react-native";

/** El puerto de `npm run api`, el backend de demo. */
const DEMO_PORT = 8790;

/**
 * Dónde está la API. En una versión para la gente manda `EXPO_PUBLIC_API_URL`, que se pone al compilar. Mientras
 * se desarrolla, sin ella, es el backend de demo del mismo equipo que sirve el código: el teléfono llega por la
 * dirección que ya usa Metro, no por `localhost`, que ahí es el propio teléfono.
 */
export function resolveApiUrl({ configured, hostUri, isDev, isWeb }: { configured?: string; hostUri?: string; isDev: boolean; isWeb: boolean }): string | null {
  if (configured?.trim()) return configured.trim().replace(/\/+$/, "");
  if (!isDev) return null;
  const host = isWeb ? "localhost" : (hostUri?.split(":")[0] ?? "localhost");
  return `http://${host}:${DEMO_PORT}/api`;
}

export const API_URL = resolveApiUrl({ configured: process.env.EXPO_PUBLIC_API_URL, hostUri: Constants.expoConfig?.hostUri, isDev: __DEV__, isWeb: Platform.OS === "web" });
