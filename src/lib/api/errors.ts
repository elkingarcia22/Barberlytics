/**
 * Un único tipo de error para todo lo que sale de la API. La UI nunca mira
 * un `Response` ni un `fetch` fallido: recibe un `ApiError` con un `code`
 * estable y un mensaje ya pensado para mostrarse.
 */
export type ApiErrorCode =
  | "network"
  | "timeout"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  /** Un envío anterior sin respuesta sí se guardó y este no es el mismo (`attempts.ts`). */
  | "already_saved"
  | "validation"
  | "rate_limited"
  /** Lo sensible pide confirmar la identidad con un código nuevo (`X-Step-Up`). */
  | "step_up_required"
  | "server"
  | "invalid_response"
  | "unknown";

export interface ApiErrorShape {
  status: number;
  code: ApiErrorCode;
  message: string;
  /** Errores por campo (`{ email: ["Ya existe"] }`) u otro detalle del servidor. */
  details?: unknown;
}

export class ApiError extends Error implements ApiErrorShape {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor({ status, code, message, details }: ApiErrorShape) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Errores por campo si el servidor los envió con la forma `{ fields: { campo: [msg] } }`. */
  get fieldErrors(): Record<string, string[]> | undefined {
    if (this.details && typeof this.details === "object" && "fields" in this.details) {
      const fields = (this.details as { fields?: unknown }).fields;
      if (fields && typeof fields === "object") return fields as Record<string, string[]>;
    }
    return undefined;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function codeFromStatus(status: number): ApiErrorCode {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 422 || status === 400) return "validation";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server";
  return "unknown";
}

/**
 * Lo que ve quien atiende cuando algo falla, en la voz de Barberlytics (`docs/VOZ_Y_TONO.md`): qué no pasó
 * y qué hacer, sin códigos ni palabras de máquina. La culpa es nuestra, nunca de quien usa la app.
 */
const MESSAGES: Record<ApiErrorCode, { title: string; description: string }> = {
  network: { title: "Sin conexión", description: "No pudimos llegar al servidor. Revisa tu internet e inténtalo de nuevo." },
  timeout: { title: "Está tardando más de la cuenta", description: "No recibimos respuesta a tiempo. Inténtalo de nuevo en un momento." },
  unauthorized: { title: "Tu sesión se cerró", description: "Vuelve a entrar para seguir donde ibas." },
  forbidden: { title: "No tienes acceso a esto", description: "Pídeselo a quien administra la barbería." },
  not_found: { title: "Ya no está aquí", description: "Lo que buscas se borró o se movió." },
  conflict: { title: "Alguien lo cambió hace un momento", description: "Recarga para ver la última versión y vuelve a hacer tu cambio." },
  already_saved: { title: "Lo anterior sí quedó guardado", description: "Se cortó la conexión, pero se guardó. Revísalo antes de guardar otra vez." },
  validation: { title: "Revisa lo marcado", description: "Hay datos que faltan o no tienen el formato que esperamos." },
  rate_limited: { title: "Vamos un poco rápido", description: "Espera unos segundos e inténtalo de nuevo." },
  step_up_required: { title: "Confirma que eres tú", description: "Para esto hace falta el código que te enviamos al celular." },
  server: { title: "No pudimos terminar", description: "Algo falló de nuestro lado y ya nos llegó el aviso. Inténtalo de nuevo en un momento." },
  invalid_response: { title: "No pudimos leer la respuesta", description: "Llegó algo que no esperábamos. Inténtalo de nuevo; si se repite, avísanos." },
  unknown: { title: "No pudimos terminar", description: "Inténtalo de nuevo. Si se repite, avísanos desde «Enviar comentarios»." },
};

/** Título y descripción listos para un `ErrorState`, un toast o un `Alert`. */
export function describeError(error: unknown): { title: string; description: string; code: ApiErrorCode } {
  if (isApiError(error)) {
    const base = MESSAGES[error.code];
    // El mensaje del servidor gana cuando es humano (no un stack ni un JSON).
    const serverMessage = error.message && error.message.length < 200 && !error.message.startsWith("{") ? error.message : undefined;
    return { ...base, description: serverMessage ?? base.description, code: error.code };
  }
  if (error instanceof Error && error.name === "AbortError") {
    return { ...MESSAGES.timeout, code: "timeout" };
  }
  return { ...MESSAGES.unknown, code: "unknown" };
}
