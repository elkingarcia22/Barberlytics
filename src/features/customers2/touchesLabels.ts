import type { AppMessageKey } from "@/app/i18n";
import type { PromoAnswer } from "./touches";

/** Cómo responde a las promociones, en el orden del filtro. */
export const PROMO_ANSWERS = ["responds", "ignores"] as const satisfies readonly PromoAnswer[];
export const PROMO_ANSWER_KEYS: Readonly<Record<PromoAnswer, AppMessageKey>> = { responds: "book.promo.responds", ignores: "book.promo.ignores" };
