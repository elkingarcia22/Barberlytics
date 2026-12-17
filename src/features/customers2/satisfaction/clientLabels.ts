import type { AppMessageKey } from "@/app/i18n/types";
import type { ClientTrend, ClientView } from "./clientSatisfaction";

/** Hacia dónde va un cliente, en palabras y en su color: verde si mejora; si empeora, según cuánto (ver `trendVariantOf`). */
export const TREND_KEYS: Readonly<Record<ClientTrend, AppMessageKey>> = {
  up: "book.sat.clients.trend.up",
  down: "book.sat.clients.trend.down",
  steady: "book.sat.clients.trend.steady",
  single: "book.sat.clients.trend.single",
};
export const TREND_DELTA_KEYS: Readonly<Record<"up" | "down", AppMessageKey>> = {
  up: "book.sat.clients.trend.upDelta",
  down: "book.sat.clients.trend.downDelta",
};
export const TREND_VARIANT = { up: "positive", down: "negative", steady: "secondary", single: "secondary" } as const satisfies Readonly<Record<ClientTrend, string>>;

export type DropSeverity = "caution" | "warning" | "negative";

/** Dónde queda la calificación tras bajar: desde 4 estrellas sigue siendo buena (amarillo); desde 3, naranja; menos, rojo. */
export const LEVEL_GOOD = 4;
export const LEVEL_FAIR = 3;
/** Sin saber dónde queda, se mira cuánto bajó: desde medio punto, naranja; desde un punto entero, rojo. */
export const DROP_MODERATE = 0.5;
export const DROP_SEVERE = 1;

/**
 * Qué tan grave es una bajada. Lo que pesa es dónde queda, no cuánto bajó: de 5 a 4 sigue siendo un buen cliente
 * (amarillo), de 4 a 3 ya merece atención (naranja) y bajo 3 es rojo. `level` es la calificación que se muestra (el
 * ponderado del cliente, el promedio del grupo); sin ella, se gradúa por el tamaño de la bajada.
 */
export function dropSeverityOf(delta: number | null, level?: number | null): DropSeverity {
  if (level !== undefined && level !== null) return level >= LEVEL_GOOD ? "caution" : level >= LEVEL_FAIR ? "warning" : "negative";
  const drop = Math.abs(delta ?? DROP_SEVERE);
  if (drop >= DROP_SEVERE) return "negative";
  return drop >= DROP_MODERATE ? "warning" : "caution";
}

/** El color de la insignia de tendencia: verde si mejora, gris si se mantiene, y una bajada según `dropSeverityOf`. */
export function trendVariantOf(trend: ClientTrend, delta: number | null, level?: number | null): "positive" | DropSeverity | "secondary" {
  if (trend !== "down") return TREND_VARIANT[trend];
  return dropSeverityOf(delta, level);
}

export const CLIENT_VIEW_KEYS: Readonly<Record<ClientView, AppMessageKey>> = {
  all: "book.sat.clients.view.all",
  attention: "book.sat.clients.view.attention",
  declining: "book.sat.clients.view.declining",
  improving: "book.sat.clients.view.improving",
  repeat: "book.sat.clients.view.repeat",
  promoters: "book.sat.view.promoters",
  passives: "book.sat.view.passives",
  detractors: "book.sat.view.detractors",
};

/** El tono de la píldora de un promedio que bajó, según dónde quedó (`level`); sin bajada, el que diga su signo. */
export function ratingDropTone(delta: number, level?: number | null): DropSeverity | undefined {
  return delta < 0 ? dropSeverityOf(delta, level) : undefined;
}
