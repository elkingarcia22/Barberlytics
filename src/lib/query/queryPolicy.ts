import { isApiError } from "@/lib/api/errors";

/**
 * Cuánto vale lo guardado y qué se reintenta, igual en la web y en la app móvil. Los errores del cliente
 * (4xx) no se reintentan: repetir un 403 no lo convierte en 200. Los de red y servidor sí, dos veces, con
 * espera creciente.
 */
export const STALE_MS = 30_000;
export const CACHE_MS = 5 * 60_000;
const MAX_RETRIES = 2;

export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
  return failureCount < MAX_RETRIES;
}

export const retryDelayMs = (attempt: number): number => Math.min(1000 * 2 ** attempt, 8000);
