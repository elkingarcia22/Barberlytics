import { createApiClient, type ApiAuthBridge } from "./client";
import { env } from "./env";

/**
 * Puente entre el cliente HTTP y la sesión. `AuthProvider` lo rellena al
 * montar; hasta entonces las peticiones salen sin token.
 */
export const apiAuth: ApiAuthBridge = {
  getToken: () => null,
  onUnauthorized: undefined,
  getStepUp: undefined,
  getViewAs: undefined,
  onStepUpRequired: undefined,
};

/**
 * Cómo reponer el transporte cuando una petición no llega a la API. `main.tsx` lo rellena con mocks:
 * el navegador apaga el service worker de MSW cuando la pestaña queda quieta y, al despertar, ya no la
 * reconoce y deja pasar las peticiones al servidor de Vite (que devuelve HTML o, si está apagado, nada).
 */
export const apiTransport: { recover?: () => Promise<boolean> } = { recover: undefined };

/** El cliente que usan todas las features. */
export const api = createApiClient({
  baseUrl: env.apiUrl,
  auth: {
    getToken: () => apiAuth.getToken(),
    onUnauthorized: () => apiAuth.onUnauthorized?.(),
    getStepUp: () => apiAuth.getStepUp?.() ?? null,
    getViewAs: () => apiAuth.getViewAs?.() ?? null,
    onStepUpRequired: () => apiAuth.onStepUpRequired?.() ?? Promise.resolve(false),
  },
  recoverTransport: () => apiTransport.recover?.() ?? Promise.resolve(false),
});

export { createApiClient, buildUrl, type ApiClient, type RequestOptions, type QueryParams } from "./client";
export { ApiError, isApiError, describeError, codeFromStatus, type ApiErrorCode } from "./errors";
export { env } from "./env";
