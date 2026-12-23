import type { TeamRole } from "@/features/team/types";
import type { Clase } from "../../mobile/mobilePlatform";

/** Los datos de Fundamentos › Móvil. `mobileData.test.ts` compara los números con el código de la app. */

/** El color de cada manera de llegar a la app, en el mapa de piezas. */
export const CLASSES: readonly { clase: Clase; tone: string }[] = [
  { clase: "igual", tone: "bg-success" },
  { clase: "transforma", tone: "bg-primary" },
  { clase: "nativa", tone: "bg-info" },
  { clase: "movil", tone: "bg-ai-gradient-start" },
  { clase: "web", tone: "bg-border-strong" },
];

/* ── El dedo ────────────────────────────────────────────────────────────────────────────── */

export const TOUCH: Readonly<Record<"ios" | "android", number>> = { ios: 44, android: 48 };

/** Lo que falta por lado para llegar al blanco: la misma cuenta que `hitSlopFor` en la app. */
export const missingPerSide = (size: number, target: number): number => Math.max(0, Math.ceil((target - size) / 2));

export type Reach = "easy" | "stretch" | "hard";

export const REACH: Readonly<Record<Reach, { label: string; use: string }>> = {
  easy: { label: "Fácil", use: "Lo de todos los días: las pestañas, el botón principal, el pie de una hoja." },
  stretch: { label: "Estirando", use: "Lo que se lee y se toca de vez en cuando: las filas de la lista, un filtro." },
  hard: { label: "Difícil", use: "Lo que casi no se toca o conviene pensar: «Atrás», el título, «Cancelar»." },
};

/** Qué tan lejos queda un punto (0 a 1 en cada eje) del pulgar que sostiene el teléfono. */
export function reachOf(x: number, y: number, hand: "left" | "right"): Reach {
  const fromThumb = hand === "right" ? 1 - x : x;
  // El pulgar nace abajo, en el lado de la mano: ni la esquina ni el otro extremo quedan cómodos.
  const distance = Math.hypot((fromThumb - 0.3) * 0.75, (0.82 - y) * 1.05);
  if (distance < 0.34) return "easy";
  return distance < 0.6 ? "stretch" : "hard";
}

/* ── El ancho ───────────────────────────────────────────────────────────────────────────── */

export interface WidthRule {
  what: string;
  compact: string;
  wide: string;
}

export const WIDTH_RULES: readonly WidthRule[] = [
  { what: "Menú", compact: "Pestañas abajo", wide: "Barra lateral" },
  { what: "Tabla", compact: "Lista de filas", wide: "Columnas" },
  { what: "Cajón y modal", compact: "Hoja de abajo", wide: "A la derecha o al centro" },
  { what: "Letra de un campo", compact: "16 px", wide: "13 px" },
  { what: "Avisos", compact: "Arriba al centro", wide: "Arriba a la derecha" },
];

export const WIDTH_STOPS: readonly { width: number; label: string }[] = [
  { width: 375, label: "Teléfono" },
  { width: 768, label: "Tableta" },
  { width: 1023, label: "Justo antes" },
  { width: 1024, label: "El corte" },
  { width: 1440, label: "Computador" },
];

/* ── La letra ───────────────────────────────────────────────────────────────────────────── */

/** Topes de `apps/mobile/src/vaho/typography/scale.ts`; 0 es sin tope. */
export const TEXT_CAPS = { h2: 2, body: 0, chrome: 1.5 } as const;
export const LARGE_TEXT_SCALE = 1.35;
export const TEXT_STEPS: readonly { value: number; label: string }[] = [
  { value: 0.82, label: "Pequeña" },
  { value: 1, label: "Normal" },
  { value: 1.35, label: "Grande" },
  { value: 2, label: "Muy grande" },
  { value: 3.1, label: "Máxima" },
];

export const cappedScale = (scale: number, cap: number): number => (cap ? Math.min(scale, cap) : scale);

/* ── Los roles ──────────────────────────────────────────────────────────────────────────── */

export const ROLE_OPTIONS: readonly { value: TeamRole; label: string }[] = [
  { value: "owner", label: "Dueño" },
  { value: "recepcion", label: "Recepción" },
  { value: "barbero-comision", label: "Barbero" },
];
