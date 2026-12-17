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

/** Desde cuántas estrellas de bajada deja de ser leve (amarillo) y pasa a naranja, y desde cuántas a rojo. */
export const DROP_MODERATE = 0.5;
export const DROP_SEVERE = 1;

/**
 * El color de la insignia: una bajada no es igual de grave siempre. De 4,4 a 4 es amarillo; desde medio punto, naranja;
 * desde un punto entero, rojo. Sin el tamaño del cambio, una bajada se queda en rojo.
 */
export function trendVariantOf(trend: ClientTrend, delta: number | null): "positive" | "caution" | "warning" | "negative" | "secondary" {
  if (trend !== "down" || delta === null) return TREND_VARIANT[trend];
  const drop = Math.abs(delta);
  if (drop >= DROP_SEVERE) return "negative";
  return drop >= DROP_MODERATE ? "warning" : "caution";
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

/** El tono de la píldora de una calificación que bajó (de 4,4 a 4 no es rojo); sin bajada, el que diga su signo. */
export function ratingDropTone(delta: number): "caution" | "warning" | "negative" | undefined {
  if (delta >= 0) return undefined;
  const variant = trendVariantOf("down", delta);
  return variant === "caution" || variant === "warning" || variant === "negative" ? variant : undefined;
}
