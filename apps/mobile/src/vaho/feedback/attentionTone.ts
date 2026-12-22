import type { IconTileTone } from "~/vaho/data-display/IconTile";

export type AttentionTone = "brand" | "positive" | "warning" | "negative" | "neutral";

/** El tono en la baldosa del icono, en el filo y en palabra: el lector no ve el color. */
export const ATTENTION_TONE: Record<AttentionTone, { tile: IconTileTone; rail: string; word?: string }> = {
  brand: { tile: "primary", rail: "bg-primary" },
  positive: { tile: "positive", rail: "bg-status-positive", word: "Todo al día" },
  warning: { tile: "warning", rail: "bg-status-warning", word: "Pide atención" },
  negative: { tile: "negative", rail: "bg-status-negative", word: "Urgente" },
  neutral: { tile: "neutral", rail: "bg-border" },
};
