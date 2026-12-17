/**
 * Cuánto tarda cada respuesta del backend simulado.
 *
 * Los manejadores declaran la espera de una red real (150–300 ms; 900 ms un cobro) para que se vean
 * los esqueletos y los estados de carga. En `npm run dev` esa espera se recorta a 30 ms: el 5195 se
 * usa para trabajar, y sumada pantalla a pantalla la hacía sentir lenta (0,2–0,4 s por pantalla,
 * ~2 s al entrar). Las pruebas y la versión compilada conservan la espera declarada.
 *
 * `VITE_MOCK_LATENCY_MS` manda sobre todo lo anterior: `0` la quita, `300` la tope en 300 ms
 * (útil para revisar en local cómo se ve una carga lenta).
 */
export const DEV_LATENCY_CAP_MS = 30;

interface LatencyEnv {
  VITE_MOCK_LATENCY_MS?: string;
  MODE?: string;
  DEV?: boolean;
}

/** El tope de espera, o `null` si se respeta la declarada. */
export function latencyCap(env: LatencyEnv): number | null {
  const raw = env.VITE_MOCK_LATENCY_MS?.trim();
  if (raw) {
    const ms = Number(raw);
    if (Number.isFinite(ms) && ms >= 0) return ms;
  }
  if (env.MODE === "test") return null;
  return env.DEV ? DEV_LATENCY_CAP_MS : null;
}

const CAP = latencyCap((import.meta as { env?: LatencyEnv }).env ?? {});

/** La espera que usa un manejador: la declarada, recortada al tope si lo hay. */
export function mockLatency(declaredMs: number): number {
  return CAP === null ? declaredMs : Math.min(declaredMs, CAP);
}
