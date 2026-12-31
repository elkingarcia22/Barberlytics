import { createApiClient, type ApiAuthBridge } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

import { API_URL } from "./apiUrl";
import { attemptStore } from "./attemptStore";

/** Lo que la sesión le presta al cliente. `SessionProvider` lo rellena; sin sesión, las peticiones salen sin token. */
export const apiAuth: ApiAuthBridge = { getToken: () => null };

const notConfigured: typeof fetch = () => Promise.reject(new ApiError({ status: 0, code: "network", message: "Falta EXPO_PUBLIC_API_URL al compilar la app." }));

/** El cliente de toda la app: el mismo de la web, con la dirección de la app. */
export const api = createApiClient({
  baseUrl: API_URL ?? "",
  attemptStore,
  fetchImpl: API_URL ? undefined : notConfigured,
  auth: {
    getToken: () => apiAuth.getToken(),
    onUnauthorized: () => apiAuth.onUnauthorized?.(),
    getViewAs: () => apiAuth.getViewAs?.() ?? null,
  },
});
