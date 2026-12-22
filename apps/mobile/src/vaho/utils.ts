import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Los espacios con nombre del tema: sin contarlos, `p-0` no le gana a `p-card`. */
const SPACING = ["inline", "stack", "card", "page", "section"];

const twMerge = extendTailwindMerge({ extend: { theme: { spacing: SPACING } } });

/** Lo mismo que `cn` en la web: une clases y la última gana. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
