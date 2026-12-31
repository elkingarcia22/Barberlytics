import type { AppMessageKey } from "@/app/i18n/types";
import type { PromoAnswer, TouchKind } from "./touches";

/** Cómo responde a las promociones, en el orden del filtro. */
export const PROMO_ANSWERS = ["responds", "ignores"] as const satisfies readonly PromoAnswer[];
export const PROMO_ANSWER_KEYS: Readonly<Record<PromoAnswer, AppMessageKey>> = { responds: "book.promo.responds", ignores: "book.promo.ignores" };

/** De qué clase fue lo que le llegó. */
export const TOUCH_KIND_KEYS: Readonly<Record<TouchKind, AppMessageKey>> = { campaign: "book.touches.kind.campaign", moment: "book.touches.kind.moment", followUp: "book.touches.kind.followUp" };
