import { MutationCache, QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/lib/api/errors";
import { CACHE_MS, retryDelayMs, shouldRetry, STALE_MS } from "./queryPolicy";

/** Política global de caché y reintentos: `queryPolicy.ts`, la misma que usa la app móvil. */
export function createQueryClient(): QueryClient {
  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({
      // «Lo anterior sí quedó guardado»: quien lo lee va a buscarlo, así que las listas se piden de nuevo.
      onError: (error) => {
        if (isApiError(error) && error.code === "already_saved") void client.invalidateQueries();
      },
    }),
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
  return client;
}

export const queryClient = createQueryClient();
