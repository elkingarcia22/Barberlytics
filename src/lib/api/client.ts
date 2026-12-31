import type { ZodType } from "zod";
import { createAttempts, type AttemptStore } from "./attempts";
import { ApiError, codeFromStatus } from "./errors";

/**
 * Cliente HTTP mínimo y tipado sobre `fetch`. Sabe tres cosas: dónde está la
 * API, cómo adjuntar el token y cómo convertir cualquier fallo en `ApiError`.
 * Todo lo demás (caché, reintentos, estados) es de TanStack Query.
 */

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions<T> {
  query?: QueryParams;
  /** Valida la respuesta; si no cuadra, lanza `ApiError` con code `invalid_response`. */
  schema?: ZodType<T>;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  /** Milisegundos antes de abortar. Por defecto 15 s. */
  timeoutMs?: number;
  /** No se puede guardar dos veces (dinero): un reintento sin respuesta previa no crea otro. Ver `attempts.ts`. */
  idempotent?: boolean;
  /** La respuesta es un archivo (un Excel): se devuelve el `Blob` en vez de leer JSON. */
  as?: "blob";
  /** Interno: mira la respuesta antes de leerla. */
  onResponse?: (response: Response) => void;
  /** Interno: ya se pidió confirmar la identidad para esta petición. */
  retriedStepUp?: boolean;
  /** Interno: ya se intentó reconectar el transporte para esta petición. */
  retriedTransport?: boolean;
}

export interface ApiAuthBridge {
  getToken: () => string | null;
  /** Se llama ante un 401: la sesión debe cerrarse desde fuera. */
  onUnauthorized?: () => void;
  /** La confirmación de identidad vigente (`X-Step-Up`), si hay. */
  getStepUp?: () => string | null;
  /** El rol con el que se está mirando («Ver como», `X-View-As`): el servidor no deja cambiar nada así. */
  getViewAs?: () => string | null;
  /**
   * El servidor pidió confirmar la identidad: quien escucha pide el código y resuelve `true` cuando
   * hay una confirmación nueva (se repite la petición una vez) o `false` si la persona desistió.
   */
  onStepUpRequired?: () => Promise<boolean>;
}

export interface ApiClientOptions {
  baseUrl: string;
  auth?: ApiAuthBridge;
  fetchImpl?: typeof fetch;
  /**
   * La petición no llegó a la API (falló la red o volvió la página de la app en vez de JSON). Quien escucha
   * intenta reponer el transporte —en desarrollo, volver a conectar el backend simulado— y resuelve `true`
   * si vale la pena repetirla (se repite una sola vez).
   */
  recoverTransport?: () => Promise<boolean>;
  /** Dónde guardar las claves de lo que no se puede repetir, para que aguanten un cierre de la app. */
  attemptStore?: AttemptStore;
}

const DEFAULT_TIMEOUT_MS = 15_000;

export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = path.startsWith("http") ? path : `${baseUrl}/${path.replace(/^\/+/, "")}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}${url.includes("?") ? "&" : "?"}${qs}` : url;
}

function bypassedApi(response: Response): boolean {
  const contentType = response.headers.get("Content-Type") ?? "";
  if (contentType.includes("json")) return false;
  return contentType.includes("text/html") || (response.status === 404 && !contentType);
}

async function parseBody(response: Response, as?: "blob"): Promise<unknown> {
  if (as === "blob" && response.ok) return response.blob();
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toApiError(status: number, body: unknown): ApiError {
  const code = codeFromStatus(status);
  if (body && typeof body === "object") {
    const record = body as { message?: unknown; code?: unknown; details?: unknown; fields?: unknown };
    return new ApiError({
      status,
      code: typeof record.code === "string" && record.code in CODE_ALIASES ? CODE_ALIASES[record.code] : code,
      message: typeof record.message === "string" ? record.message : `HTTP ${status}`,
      details: record.details ?? (record.fields ? { fields: record.fields } : undefined),
    });
  }
  return new ApiError({ status, code, message: typeof body === "string" && body ? body : `HTTP ${status}` });
}

/** Códigos que un backend puede mandar y que mapeamos a los nuestros. */
const CODE_ALIASES: Record<string, ApiError["code"]> = {
  step_up_required: "step_up_required",
  unauthorized: "unauthorized",
  forbidden: "forbidden",
  not_found: "not_found",
  conflict: "conflict",
  validation_error: "validation",
  validation: "validation",
  rate_limited: "rate_limited",
  already_saved: "already_saved",
};

export interface ApiClient {
  get<T>(path: string, options?: RequestOptions<T>): Promise<T>;
  post<T>(path: string, body?: unknown, options?: RequestOptions<T>): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions<T>): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions<T>): Promise<T>;
  delete<T>(path: string, options?: RequestOptions<T>): Promise<T>;
}

export function createApiClient({ baseUrl, auth, fetchImpl, recoverTransport, attemptStore }: ApiClientOptions): ApiClient {
  const doFetch = fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const once = createAttempts(Date.now, attemptStore);

  async function request<T>(method: string, path: string, body: unknown, options: RequestOptions<T> = {}): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    options.signal?.addEventListener("abort", () => controller.abort(), { once: true });

    const headers: Record<string, string> = { Accept: "application/json", ...options.headers };
    // Con un archivo, el navegador pone el tipo y el separador de las partes.
    const isForm = body instanceof FormData;
    if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
    const token = auth?.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const stepUp = auth?.getStepUp?.();
    if (stepUp) headers["X-Step-Up"] = stepUp;
    const viewAs = auth?.getViewAs?.();
    if (viewAs) headers["X-View-As"] = viewAs;

    const isAborted = (error: unknown) => controller.signal.aborted || (error instanceof Error && error.name === "AbortError");
    const timedOut = () => new ApiError({ status: 0, code: "timeout", message: "El servidor tardó demasiado en responder. Inténtalo de nuevo." });

    const retryAfterRecovery = async (): Promise<T | undefined> => {
      if (options.retriedTransport || !recoverTransport || !(await recoverTransport())) return undefined;
      return request(method, path, body, { ...options, retriedTransport: true });
    };

    let response: Response;
    try {
      response = await doFetch(buildUrl(baseUrl, path, options.query), {
        method,
        headers,
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
        signal: controller.signal,
        credentials: "same-origin",
      });
    } catch (error) {
      clearTimeout(timeout);
      if (isAborted(error)) throw timedOut();
      const retried = await retryAfterRecovery();
      if (retried !== undefined) return retried;
      throw new ApiError({ status: 0, code: "network", message: "No se pudo conectar con el servidor." });
    }
    options.onResponse?.(response);
    // La API contesta JSON. Si llega la página de la app o un 404 sin cuerpo, la petición se saltó el backend.
    if (bypassedApi(response)) {
      clearTimeout(timeout);
      const retried = await retryAfterRecovery();
      if (retried !== undefined) return retried;
    }

    // El cuerpo también viaja por la red: puede cortarse o no llegar nunca. El tiempo corre hasta leerlo entero.
    let parsed: unknown;
    try {
      parsed = await parseBody(response, options.as);
    } catch (error) {
      // Con un error del servidor basta el estado; si dijo que sí y no se pudo leer, no se sabe qué guardó.
      if (response.ok) throw isAborted(error) ? timedOut() : new ApiError({ status: 0, code: "network", message: "No se pudo conectar con el servidor." });
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) {
      const apiError = toApiError(response.status, parsed);
      // Una respuesta que llega tarde es de la sesión anterior: no cierra la de quien acaba de entrar.
      if (apiError.code === "unauthorized" && token === auth?.getToken()) auth?.onUnauthorized?.();
      // Lo sensible: se confirma la identidad y se repite una sola vez.
      if (apiError.code === "step_up_required" && !options.retriedStepUp && auth?.onStepUpRequired && (await auth.onStepUpRequired())) {
        return request(method, path, body, { ...options, retriedStepUp: true });
      }
      throw apiError;
    }
    if (options.schema) {
      const result = options.schema.safeParse(parsed);
      if (!result.success) {
        throw new ApiError({
          status: response.status,
          code: "invalid_response",
          message: "La respuesta del servidor no tiene la forma esperada.",
          details: result.error.issues,
        });
      }
      return result.data;
    }
    return parsed as T;
  }

  return {
    get: (path, options) => request("GET", path, undefined, options),
    post: (path, body, options) =>
      options?.idempotent
        ? once(`POST ${path}`, ({ headers, onResponse }) => request("POST", path, body, { ...options, headers: { ...options.headers, ...headers }, onResponse }))
        : request("POST", path, body, options),
    put: (path, body, options) => request("PUT", path, body, options),
    patch: (path, body, options) => request("PATCH", path, body, options),
    delete: (path, options) => request("DELETE", path, undefined, options),
  };
}
