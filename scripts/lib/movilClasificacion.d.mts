/** Tipos de `movilClasificacion.mjs`, para que la doc (TypeScript) lea la matriz móvil. */
export type Clase = "igual" | "transforma" | "nativa" | "web" | "movil";
export type Fila = readonly [id: string, clase: Clase, ola: string, esfuerzo: "S" | "M" | "L" | "", alcance: string, nota: string, deps?: readonly string[]];
export declare const CLASIFICACION: readonly Fila[];
export declare const SOLO_MOVIL: readonly Fila[];
export declare const WEB_COMPACTA: Readonly<Record<string, string>>;
export declare const SIN_PIEZA_PROPIA: Readonly<Record<string, { en: string } | { espera: string }>>;
