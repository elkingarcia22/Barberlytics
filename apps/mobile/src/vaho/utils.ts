import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Lo mismo que `cn` en la web: une clases y la última gana. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
