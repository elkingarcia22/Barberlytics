import * as React from "react";
import { AccessibilityInfo } from "react-native";

/** Espera a que se deje de escribir antes de decir cuántos hay. */
const ANNOUNCE_DELAY_MS = 700;

/**
 * Dice al lector cuántos resultados quedan al buscar («3 clientes», «Sin clientes»: sirve igual para «cita», que es femenino), una vez que se
 * deja de escribir. Con la búsqueda vacía no dice nada.
 */
export function useAnnounceCount(query: string, count: number, noun: string, nounPlural: string): void {
  React.useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => {
      AccessibilityInfo.announceForAccessibility(count === 0 ? `Sin ${nounPlural}` : `${count} ${count === 1 ? noun : nounPlural}`);
    }, ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, count, noun, nounPlural]);
}
