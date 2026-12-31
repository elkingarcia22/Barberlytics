import { appointmentGroups, hasFilters, isActive, matchesFilters, type AgendaFilters, type Translate } from "./calendarModel";
import type { Appointment, CalendarCatalog } from "./types";

/**
 * Lo que dicen los filtros en la semana y el mes, donde no hay tarjetas que apagar: cada día cambia su cifra.
 * Sin filtros es cuánto está reservado; con ellos, cuántas citas los cumplen («12 de 48»). «Solo huecos» dice cuánto
 * queda libre, y ausencias o bloqueos, cuántos hay. La comparten la web y la app.
 */
export type PeriodMode = "load" | "match" | "free" | "timeOff";

export interface PeriodLens {
  mode: PeriodMode;
  /** Si una cita cumple lo elegido. */
  matches: (appointment: Appointment) => boolean;
}

export interface PeriodLensInput {
  filters: AgendaFilters;
  now: Date | undefined;
  catalog: CalendarCatalog;
  /** Las del periodo: de ellas salen los grupos de enlazadas. */
  appointments: readonly Appointment[];
  linkedOnly?: boolean;
  freeOnly?: boolean;
  timeOffOnly?: boolean;
}

/** Como en la vista Día, los huecos y las ausencias mandan sobre los filtros de citas: allí las apagan todas. */
export function periodLens({ filters, now, catalog, appointments, linkedOnly = false, freeOnly = false, timeOffOnly = false }: PeriodLensInput): PeriodLens {
  const groups = linkedOnly ? appointmentGroups(appointments) : null;
  const matches = (item: Appointment) => isActive(item) && (!groups || groups.has(item.id)) && matchesFilters(item, filters, now, catalog);
  return { mode: freeOnly ? "free" : timeOffOnly ? "timeOff" : linkedOnly || hasFilters(filters) ? "match" : "load", matches };
}

export interface DayMeasure {
  /** 0–1 de la jornada reservada; `null` si nadie trabaja. */
  load: number | null;
  matched: number;
  /** Todas las citas vivas del día. */
  total: number;
  timeOff: number;
  /** Un día que ya pasó: sus huecos no se pueden vender. */
  past?: boolean;
}

/** La cifra de un día con un filtro puesto, en lugar del porcentaje reservado. */
export interface DayFigure {
  value: string;
  /** Lo que acompaña a la cifra: «de 48», «libre». */
  caption: string;
  /** 0–1 para la barra; `null`, sin barra. */
  share: number | null;
  /** Lo mismo con palabras, para lectores de pantalla. */
  spoken: string;
  /** Ese día no hay nada de lo que se busca: va atenuado. */
  empty: boolean;
}

/** `undefined` cuando ese día se cuenta como siempre: sin filtros, o si nadie trabaja y no hay nada que decir. */
export function dayFigure(mode: PeriodMode, { load, matched, total, timeOff, past = false }: DayMeasure, t: Translate): DayFigure | undefined {
  if (mode === "match" && (load !== null || total > 0)) {
    return { value: String(matched), caption: t("calendar.lens.of", { total }), share: total > 0 ? Math.min(1, matched / total) : 0, spoken: t("calendar.lens.matchLine", { count: matched, total }), empty: matched === 0 };
  }
  if (mode === "free" && past && load !== null) return { value: "–", caption: "", share: null, spoken: t("calendar.lens.past"), empty: true };
  if (mode === "free" && load !== null) {
    const percent = Math.round((1 - load) * 100);
    return { value: `${percent}%`, caption: t("calendar.lens.free"), share: 1 - load, spoken: t("calendar.lens.freeSpoken", { percent }), empty: percent === 0 };
  }
  if (mode === "timeOff" && (load !== null || timeOff > 0)) {
    return { value: String(timeOff), caption: "", share: null, spoken: t("calendar.lens.timeOffSpoken", { count: timeOff }), empty: timeOff === 0 };
  }
  return undefined;
}

export interface PeriodDay extends DayMeasure {
  date: Date;
}

export interface PeriodSummary {
  /** La cifra del periodo entero, ya escrita. */
  text: string;
  /** El día que más tiene de lo que se busca. */
  top: Date | null;
}

/** El periodo en una línea: «120 de 1517 citas», «57 % libre» o «8 ausencias y bloqueos», y qué día destaca. */
export function periodSummary(mode: PeriodMode, days: readonly PeriodDay[], t: Translate): PeriodSummary {
  // Lo libre se mide sobre lo que queda por delante; en un periodo ya pasado, no queda nada.
  const open = days.filter((day) => day.load !== null && !(mode === "free" && day.past));
  const average = open.length > 0 ? open.reduce((sum, day) => sum + (day.load ?? 0), 0) / open.length : 0;
  const scoreOf = (day: PeriodDay): number => (mode === "match" ? day.matched : mode === "timeOff" ? day.timeOff : day.load === null || (mode === "free" && day.past) ? 0 : mode === "free" ? 1 - day.load : day.load);
  const top = days.reduce<PeriodDay | null>((best, day) => (scoreOf(day) > (best ? scoreOf(best) : 0) ? day : best), null);
  const sum = (pick: (day: PeriodDay) => number) => days.reduce((total, day) => total + pick(day), 0);
  const total = sum((day) => day.total);
  const text =
    mode === "match" ? t("calendar.lens.matchLine", { count: sum((day) => day.matched), total })
    : mode === "free" ? t("calendar.lens.freeSpoken", { percent: open.length > 0 ? Math.round((1 - average) * 100) : 0 })
    : mode === "timeOff" ? t("calendar.lens.timeOffSpoken", { count: sum((day) => day.timeOff) })
    : t("calendar.compact.monthLine", { count: total, percent: Math.round(average * 100) });
  return { text, top: top?.date ?? null };
}
