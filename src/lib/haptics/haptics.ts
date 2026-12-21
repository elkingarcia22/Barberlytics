/**
 * Los tokens de háptico de Vaho: el «sonido» táctil del sistema. Son nuevos con Vaho en móvil
 * (docs/MOVIL_PLAN.md) y los comparten la app nativa y la web en pantalla chica.
 *
 * Cada momento dice qué pide al sistema en cada plataforma:
 * - `ios` / `android`: el retorno de expo-haptics (notificación, impacto o selección).
 * - `web`: el patrón de `navigator.vibrate` (milisegundos). Solo Android lo cumple; en iPhone la web
 *   no puede vibrar y no pasa nada.
 *
 * Regla: el háptico acompaña un resultado que ya se ve; nunca es el único aviso.
 */
export type HapticMoment = "success" | "warning" | "error" | "selection" | "tap" | "press";

export interface HapticToken {
  /** Qué significa, para la doc. */
  meaning: string;
  native:
    | { kind: "notification"; type: "success" | "warning" | "error" }
    | { kind: "impact"; style: "light" | "medium" | "heavy" | "soft" | "rigid" }
    | { kind: "selection" };
  web: readonly number[];
}

export const HAPTICS: Readonly<Record<HapticMoment, HapticToken>> = {
  success: { meaning: "Algo salió bien: cita creada, cobro hecho", native: { kind: "notification", type: "success" }, web: [12, 60, 18] },
  warning: { meaning: "Hay que mirar algo antes de seguir", native: { kind: "notification", type: "warning" }, web: [20, 80, 20] },
  error: { meaning: "No se pudo: falló el guardado o el pago", native: { kind: "notification", type: "error" }, web: [30, 60, 30, 60, 30] },
  selection: { meaning: "Cambió una elección: control segmentado, rueda, chip", native: { kind: "selection" }, web: [6] },
  tap: { meaning: "Toque leve: botón de la barra, fila", native: { kind: "impact", style: "light" }, web: [8] },
  press: { meaning: "Pulsación larga reconocida: abre un menú o empieza a arrastrar", native: { kind: "impact", style: "medium" }, web: [14] },
};
