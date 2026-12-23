import { ApiError, isApiError, type ApiErrorCode } from "./errors";

/**
 * Para lo que no se puede guardar dos veces (una venta, un movimiento de caja): cada envío lleva una clave
 * única. Si se queda sin respuesta, no se sabe si el servidor lo guardó; el siguiente a la misma dirección
 * repite la clave y el servidor devuelve lo que ya tenía en vez de crear otro (docs/API_CONTRACT.md,
 * «Envíos que no se repiten»).
 */
export const IDEMPOTENCY_HEADER = "Idempotency-Key";
/** El servidor la pone en `true` cuando responde con algo que ya había guardado. */
export const REPLAYED_HEADER = "Idempotency-Replayed";

/** Hasta aquí es el mismo intento. Más tarde puede ser otra venta igual: se avisa en vez de darla por hecha. */
const SAME_ATTEMPT_MS = 60_000;

/** No hubo respuesta que sirva: pudo guardarse o no. */
const UNANSWERED: readonly ApiErrorCode[] = ["network", "timeout", "server", "invalid_response", "unknown"];
/** El servidor lo miró y respondió: la clave ya cumplió. */
const ANSWERED: readonly ApiErrorCode[] = ["validation", "conflict", "not_found", "already_saved"];

interface PendingAttempt {
  key: string;
  failedAt: number;
}

export interface AttemptContext {
  headers: Record<string, string>;
  onResponse: (response: Response) => void;
}

/** `randomUUID` no existe en React Native ni en una página sin https. */
export function newAttemptKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const part = () => Math.random().toString(36).slice(2, 12).padEnd(10, "0");
  return `${Date.now().toString(36)}-${part()}-${part()}`;
}

export function createAttempts(now: () => number = Date.now) {
  const pending = new Map<string, PendingAttempt>();

  return async function once<T>(operation: string, send: (context: AttemptContext) => Promise<T>): Promise<T> {
    const previous = pending.get(operation);
    const key = previous?.key ?? newAttemptKey();
    const startedAt = now();
    let isReplay = false;
    try {
      const result = await send({
        headers: { [IDEMPOTENCY_HEADER]: key },
        onResponse: (response) => {
          isReplay = response.headers.get(REPLAYED_HEADER) === "true";
        },
      });
      if (pending.get(operation)?.key === key) pending.delete(operation);
      if (isReplay && previous && startedAt - previous.failedAt > SAME_ATTEMPT_MS) {
        throw new ApiError({ status: 409, code: "already_saved", message: "" });
      }
      return result;
    } catch (error) {
      if (!isApiError(error)) throw error;
      if (UNANSWERED.includes(error.code)) pending.set(operation, { key, failedAt: now() });
      else if (ANSWERED.includes(error.code) && pending.get(operation)?.key === key) pending.delete(operation);
      throw error;
    }
  };
}
