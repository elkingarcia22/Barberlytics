import type { AppMessageKey } from "@/app/i18n/types";
import type { ClientTrend, ClientView } from "./clientSatisfaction";

/** Hacia dónde va un cliente, en palabras y en su color: rojo si empeora, verde si mejora. */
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
