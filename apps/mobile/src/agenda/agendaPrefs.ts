import AsyncStorage from "@react-native-async-storage/async-storage";
import * as React from "react";
import { z } from "zod";

import { DEFAULT_CARD_PREFS, type CalendarCardPrefs } from "@/features/calendar/calendarCardDefaults";

/**
 * Cómo mira la agenda quien usa este teléfono: la vista y qué cuenta cada tarjeta. Es suyo y no de la barbería, así que
 * se guarda aquí (la web lo guarda en el navegador).
 */
export const AGENDA_VIEWS = ["day", "list", "week", "month"] as const;
export type AgendaView = (typeof AGENDA_VIEWS)[number];

/** En la columna de un teléfono el precio no cabe siempre: arranca apagado. El siguiente paso se da al abrir la cita. */
export const PHONE_CARD: CalendarCardPrefs = { ...DEFAULT_CARD_PREFS, nextStep: false, price: false };

const cardSchema = z.object({
  clientType: z.boolean(),
  service: z.boolean(),
  price: z.boolean(),
  time: z.boolean(),
  status: z.boolean(),
  notes: z.boolean(),
  requested: z.boolean(),
  origin: z.boolean(),
  repeat: z.boolean(),
  firstVisit: z.boolean(),
});
export type AgendaCardPref = keyof z.infer<typeof cardSchema>;

const prefsSchema = z.object({
  view: z.enum(AGENDA_VIEWS),
  colorBy: z.enum(["neutral", "service", "status", "client"]),
  card: cardSchema.partial(),
});
export type AgendaPrefs = z.infer<typeof prefsSchema>;

const STORAGE_KEY = "vaho.agenda.vista";
export const DEFAULT_PREFS: AgendaPrefs = { view: "day", colorBy: "neutral", card: {} };

let prefs: AgendaPrefs = DEFAULT_PREFS;
let hasChanged = false;
const listeners = new Set<() => void>();
const publish = (next: AgendaPrefs) => {
  prefs = next;
  listeners.forEach((notify) => notify());
};

AsyncStorage.getItem(STORAGE_KEY)
  .then((raw) => {
    const saved = prefsSchema.safeParse(JSON.parse(raw ?? "null"));
    // Si ya se tocó algo mientras se leía, manda lo de ahora.
    if (saved.success && !hasChanged) publish(saved.data);
  })
  // Sin almacenamiento la agenda funciona igual: solo no recuerda la vista.
  .catch(() => undefined);

export function setAgendaPrefs(patch: Partial<AgendaPrefs>): void {
  hasChanged = true;
  publish({ ...prefs, ...patch });
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)).catch(() => undefined);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const read = () => prefs;

export const useAgendaPrefs = (): AgendaPrefs => React.useSyncExternalStore(subscribe, read, read);

/** Lo que cuenta la tarjeta con lo elegido encima de lo de siempre. */
export const cardOf = ({ card }: Pick<AgendaPrefs, "card">): CalendarCardPrefs => ({ ...PHONE_CARD, ...card });
