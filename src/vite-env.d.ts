/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base de la API, p. ej. `https://api.empresa.com/v1`. Por defecto `/api`. */
  readonly VITE_API_URL?: string;
  /** `"true"` fuerza el backend simulado (MSW); `"false"` lo apaga incluso en desarrollo. */
  readonly VITE_USE_MOCKS?: string;
  /** `false` apaga la sesión de pruebas que `npm run dev` abre sola (las e2e la apagan). */
  readonly VITE_DEV_SESSION?: string;
  /** `"false"` apaga los datos de ejemplo de la demo (reseñas y embudo de ejemplo). Encendidos por defecto. */
  readonly VITE_SAMPLE_DATA?: string;
  /** Tope de espera de cada respuesta del backend simulado, en ms (`0` la quita). Ver `src/mocks/latency.ts`. */
  readonly VITE_MOCK_LATENCY_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
