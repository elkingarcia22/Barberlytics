import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

import { CACHE_MS, retryDelayMs, shouldRetry, STALE_MS } from "@/lib/query/queryPolicy";
import { subscribeOnline } from "~/vaho/device/network";

/**
 * La caché de la app, con la política de la web. Cambia lo que es del teléfono: volver a la app y recuperar
 * internet piden de nuevo lo que ya venció. `networkMode: "always"` hace que sin conexión la petición falle y se
 * diga; por defecto se quedaría en pausa, con el esqueleto puesto para siempre.
 */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_MS, gcTime: CACHE_MS, networkMode: "always", refetchOnReconnect: true, refetchOnWindowFocus: true, retry: shouldRetry, retryDelay: retryDelayMs },
      mutations: { networkMode: "always", retry: false },
    },
  });
}

export const queryClient = createAppQueryClient();

/** Engancha la caché al teléfono. Una vez, al arrancar. */
export function connectQueryClient(): () => void {
  const stopOnline = subscribeOnline((online) => onlineManager.setOnline(online !== false));
  if (Platform.OS === "web") return stopOnline;
  const appState = AppState.addEventListener("change", (state) => focusManager.setFocused(state === "active"));
  return () => {
    stopOnline();
    appState.remove();
  };
}
