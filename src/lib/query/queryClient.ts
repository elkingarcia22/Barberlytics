import { QueryClient } from "@tanstack/react-query";
import { CACHE_MS, retryDelayMs, shouldRetry, STALE_MS } from "./queryPolicy";

/** Política global de caché y reintentos: `queryPolicy.ts`, la misma que usa la app móvil. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_MS,
        gcTime: CACHE_MS,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
        retryDelay: retryDelayMs,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const queryClient = createQueryClient();
