import * as React from "react";
import { DEFAULT_CARD_PREFS, type CalendarCardPref, type CalendarCardPrefs } from "./calendarCardDefaults";

export { DEFAULT_CARD_PREFS, type CalendarCardPref, type CalendarCardPrefs };

const STORAGE_KEY = "thema.calendar.card.v1";

function read(): CalendarCardPrefs {
  if (typeof window === "undefined") return DEFAULT_CARD_PREFS;
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Record<string, unknown>> | null;
    if (!stored || typeof stored !== "object") return DEFAULT_CARD_PREFS;
    // Solo se toman claves conocidas y booleanas: lo demás vuelve a su valor por defecto.
    const entries = (Object.keys(DEFAULT_CARD_PREFS) as CalendarCardPref[]).map((key) => [key, typeof stored[key] === "boolean" ? stored[key] : DEFAULT_CARD_PREFS[key]]);
    return Object.fromEntries(entries) as CalendarCardPrefs;
  } catch {
    return DEFAULT_CARD_PREFS;
  }
}

let prefs = read();
const listeners = new Set<() => void>();

function write(next: CalendarCardPrefs): void {
  prefs = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Almacenamiento bloqueado: la sesión sigue, solo que sin recordarlo.
  }
  listeners.forEach((listener) => listener());
}

export const setCalendarCardPref = (key: CalendarCardPref, value: boolean): void => {
  if (prefs[key] !== value) write({ ...prefs, [key]: value });
};

export const resetCalendarCardPrefs = (): void => write(DEFAULT_CARD_PREFS);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Las preferencias de la tarjeta y cómo cambiarlas; cualquier pantalla que las use se entera. */
export function useCalendarCardPrefs(): [CalendarCardPrefs, (key: CalendarCardPref, value: boolean) => void, () => void] {
  const value = React.useSyncExternalStore(subscribe, () => prefs, () => DEFAULT_CARD_PREFS);
  return [value, setCalendarCardPref, resetCalendarCardPrefs];
}
