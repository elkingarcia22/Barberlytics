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

/**
 * Dónde sobrevive la clave si el sistema cierra la app a mitad de un envío. En la web no hace falta; en el
 * teléfono es AsyncStorage (`apps/mobile/src/data/attemptStore.ts`).
 */
export interface AttemptStore {
  read: () => Promise<string | null>;
  write: (value: string) => Promise<void>;
}

/** Lo que el servidor guarda una clave (docs/API_CONTRACT.md): pasado eso, repetirla no protege de nada. */
const KEY_LIFE_MS = 24 * 60 * 60_000;

function parseSaved(raw: string | null, now: number): [string, PendingAttempt][] {
  if (!raw) return [];
  try {
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return [];
    return Object.entries(saved as Record<string, Partial<PendingAttempt> | null>).flatMap(([operation, item]) =>
      typeof item?.key === "string" && typeof item.failedAt === "number" && now - item.failedAt < KEY_LIFE_MS ? [[operation, { key: item.key, failedAt: item.failedAt }] as [string, PendingAttempt]] : [],
    );
  } catch {
    return [];
  }
}

export function createAttempts(now: () => number = Date.now, store?: AttemptStore) {
  const pending = new Map<string, PendingAttempt>();
  /** Lo que hay en disco: lo que quedó sin respuesta y lo que va en camino. */
  const saved = new Map<string, PendingAttempt>();
  let loading: Promise<void> | null = null;
  let writing: Promise<void> = Promise.resolve();

  const load = (from: AttemptStore) =>
    (loading ??= from.read().then(
      (raw) => {
        for (const [operation, attempt] of parseSaved(raw, now())) {
          pending.set(operation, attempt);
          saved.set(operation, attempt);
        }
      },
      () => undefined,
    ));

  /** Una escritura detrás de otra, para que la última gane. No poder guardar no impide cobrar. */
  const persist = (to: AttemptStore) => {
    const value = JSON.stringify(Object.fromEntries(saved));
    writing = writing.then(() => to.write(value)).catch(() => undefined);
    return writing;
  };

  /** Al terminar, el disco se queda solo con lo que sigue en duda. */
  const settle = async (operation: string, key: string) => {
    if (!store) return;
    const doubt = pending.get(operation);
    if (doubt) saved.set(operation, doubt);
    else if (saved.get(operation)?.key === key) saved.delete(operation);
    else return;
    await persist(store);
  };

  return async function once<T>(operation: string, send: (context: AttemptContext) => Promise<T>): Promise<T> {
    if (store) await load(store);
    const previous = pending.get(operation);
    const key = previous?.key ?? newAttemptKey();
    const startedAt = now();
    if (store) {
      // Antes de enviar: si la app se cierra a medio camino, al volver se repite esta clave y no otra.
      saved.set(operation, previous ?? { key, failedAt: startedAt });
      await persist(store);
    }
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
      // Un fallo que no se reconoce también deja la duda: es mejor repetir la clave que cobrar dos veces.
      if (!isApiError(error) || UNANSWERED.includes(error.code)) pending.set(operation, { key, failedAt: now() });
      else if (ANSWERED.includes(error.code) && pending.get(operation)?.key === key) pending.delete(operation);
      throw error;
    } finally {
      await settle(operation, key);
    }
  };
}
