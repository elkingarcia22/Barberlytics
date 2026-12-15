import { SATISFACTION_THEMES, type SatisfactionResponse, type SatisfactionTheme } from "./satisfactionTypes";

/**
 * Las cuentas de «Satisfacción», puras: el promedio de estrellas, el índice de recomendación (NPS), cuántos
 * contestan, qué se menciona y cómo va cada barbero. La pantalla solo las pinta.
 */

const DAY_MS = 86_400_000;

/** Los plazos que se pueden mirar, en días. */
export const SATISFACTION_PERIODS = [30, 90, 180] as const;
export type SatisfactionPeriod = (typeof SATISFACTION_PERIODS)[number];
export const DEFAULT_PERIOD: SatisfactionPeriod = 90;

export const parsePeriod = (raw: string | null): SatisfactionPeriod => {
  const value = Number(raw);
  return (SATISFACTION_PERIODS as readonly number[]).includes(value) ? (value as SatisfactionPeriod) : DEFAULT_PERIOD;
};

/** El grupo del NPS: 9-10 recomiendan, 7-8 neutrales, 0-6 detractores. */
export type NpsGroup = "promoter" | "passive" | "detractor";
export const PROMOTER_MIN = 9;
export const PASSIVE_MIN = 7;
/** Hasta cuántas estrellas una respuesta pide que alguien la atienda. */
export const LOW_RATING_MAX = 3;

export function npsGroupOf(nps: number | null): NpsGroup | null {
  if (nps === null) return null;
  if (nps >= PROMOTER_MIN) return "promoter";
  return nps >= PASSIVE_MIN ? "passive" : "detractor";
}

/** Pide atención: pocas estrellas o no nos recomendaría. */
export const isLow = (item: Pick<SatisfactionResponse, "rating" | "nps">): boolean => item.rating <= LOW_RATING_MAX || npsGroupOf(item.nps) === "detractor";

/** Mala y nadie la ha atendido todavía. */
export const isOpen = (item: Pick<SatisfactionResponse, "recovery">): boolean => item.recovery?.status === "open";

/** Mala, sin contactar y con más horas de las que da la configuración para atenderla. */
export const isOverdue = (item: Pick<SatisfactionResponse, "recovery" | "answeredAt">, respondHours: number, now: Date): boolean =>
  isOpen(item) && now.getTime() - Date.parse(item.answeredAt) > respondHours * 3_600_000;

/** Las respuestas contestadas en `[now - days, now)`, corrido `offset` plazos hacia atrás (1: el plazo anterior). */
export function inPeriod<T extends { answeredAt: string }>(items: readonly T[], days: number, now: Date, offset = 0): T[] {
  const end = now.getTime() - offset * days * DAY_MS;
  const start = end - days * DAY_MS;
  return items.filter((item) => {
    const at = Date.parse(item.answeredAt);
    return at >= start && at < end;
  });
}

export function datesInPeriod(dates: readonly string[], days: number, now: Date, offset = 0): string[] {
  return inPeriod(
    dates.map((answeredAt) => ({ answeredAt })),
    days,
    now,
    offset,
  ).map((item) => item.answeredAt);
}

const share = (part: number, total: number): number => (total === 0 ? 0 : Math.round((part / total) * 100));

export interface SatisfactionSummary {
  count: number;
  /** El promedio de estrellas, con un decimal; `null` sin respuestas. */
  average: number | null;
  /** Qué parte dio 4 o 5 estrellas (CSAT), en %. */
  csat: number | null;
  /** % de promotores menos % de detractores, de -100 a 100; `null` si nadie contestó la pregunta. */
  nps: number | null;
  promoters: number;
  passives: number;
  detractors: number;
  /** Cuántos contestaron la pregunta de recomendación. */
  npsCount: number;
  /** De 1 a 5 estrellas, cuántas de cada una (índice 0 = 1 estrella). */
  stars: [number, number, number, number, number];
  sent: number;
  /** Qué parte de las encuestas enviadas se contestó, en %; `null` si no salió ninguna. */
  responseRate: number | null;
  /** Malas que nadie atendió todavía. */
  open: number;
  low: number;
  /** Cuántos fueron después a dejar su reseña pública. */
  publicReviews: number;
}

export function summaryOf(items: readonly SatisfactionResponse[], sent: number): SatisfactionSummary {
  const stars: SatisfactionSummary["stars"] = [0, 0, 0, 0, 0];
  let promoters = 0;
  let passives = 0;
  let detractors = 0;
  for (const item of items) {
    stars[item.rating - 1] += 1;
    const group = npsGroupOf(item.nps);
    if (group === "promoter") promoters += 1;
    else if (group === "passive") passives += 1;
    else if (group === "detractor") detractors += 1;
  }
  const count = items.length;
  const npsCount = promoters + passives + detractors;
  const sum = items.reduce((total, item) => total + item.rating, 0);
  return {
    count,
    average: count === 0 ? null : Math.round((sum / count) * 10) / 10,
    csat: count === 0 ? null : share(stars[3] + stars[4], count),
    nps: npsCount === 0 ? null : share(promoters, npsCount) - share(detractors, npsCount),
    promoters,
    passives,
    detractors,
    npsCount,
    stars,
    sent,
    responseRate: sent === 0 ? null : Math.min(100, share(count, sent)),
    open: items.filter(isOpen).length,
    // Lo decide el servidor con la configuración de la encuesta (qué cuenta como mala).
    low: items.filter((item) => item.recovery !== null).length,
    publicReviews: items.filter((item) => item.publicReview).length,
  };
}

/** La diferencia frente al plazo anterior, si en los dos hay cifra. */
export const deltaOf = (current: number | null, previous: number | null): number | null => (current === null || previous === null ? null : Math.round((current - previous) * 10) / 10);

export interface ThemeCount {
  id: SatisfactionTheme;
  good: number;
  bad: number;
}

/** Cuántas veces se menciona cada tema para bien y para mal, de lo más mencionado a lo menos (sin los que nadie nombra). */
export function themeCountsOf(items: readonly SatisfactionResponse[]): ThemeCount[] {
  const counts = new Map<SatisfactionTheme, ThemeCount>(SATISFACTION_THEMES.map((id) => [id, { id, good: 0, bad: 0 }]));
  for (const item of items) {
    for (const theme of item.themes) {
      const current = counts.get(theme.id) as ThemeCount;
      counts.set(theme.id, theme.tone === "good" ? { ...current, good: current.good + 1 } : { ...current, bad: current.bad + 1 });
    }
  }
  return [...counts.values()].filter((row) => row.good + row.bad > 0);
}

/** Lo que más gusta y lo que más molesta, cada lista ordenada por cuántas veces se nombra. */
export function topThemes(items: readonly SatisfactionResponse[], limit = 4): { good: ThemeCount[]; bad: ThemeCount[] } {
  const counts = themeCountsOf(items);
  return {
    good: counts.filter((row) => row.good > 0).sort((a, b) => b.good - a.good).slice(0, limit),
    bad: counts.filter((row) => row.bad > 0).sort((a, b) => b.bad - a.bad).slice(0, limit),
  };
}

export interface BarberSatisfaction {
  barberId: string | null;
  name: string;
  count: number;
  average: number | null;
  nps: number | null;
  open: number;
}

/** Cómo va cada barbero en el plazo: del que más respuestas tiene al que menos. */
export function barberRowsOf(items: readonly SatisfactionResponse[]): BarberSatisfaction[] {
  const groups = new Map<string, SatisfactionResponse[]>();
  for (const item of items) {
    const key = item.barberId ?? "";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()]
    .map((group) => {
      const summary = summaryOf(group, 0);
      return { barberId: group[0].barberId, name: group[0].barberName, count: summary.count, average: summary.average, nps: summary.nps, open: summary.open };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
}

/** Las vistas de la lista de respuestas. */
export const SATISFACTION_VIEWS = ["all", "attention", "promoters", "passives", "detractors"] as const;
export type SatisfactionView = (typeof SATISFACTION_VIEWS)[number];

export const parseView = (raw: string | null): SatisfactionView => ((SATISFACTION_VIEWS as readonly string[]).includes(raw ?? "") ? (raw as SatisfactionView) : "all");

const VIEW_GROUP: Partial<Record<SatisfactionView, NpsGroup>> = { promoters: "promoter", passives: "passive", detractors: "detractor" };

export function matchesView(item: SatisfactionResponse, view: SatisfactionView): boolean {
  if (view === "all") return true;
  if (view === "attention") return isOpen(item);
  return npsGroupOf(item.nps) === VIEW_GROUP[view];
}

export interface SatisfactionFilters {
  rating: number | null;
  barber: string | null;
  theme: SatisfactionTheme | null;
}

export const SATISFACTION_PARAM = { view: "vista", period: "plazo", rating: "estrellas", barber: "barbero", theme: "tema" } as const;

export function parseFilters(params: URLSearchParams): SatisfactionFilters {
  const rating = Number(params.get(SATISFACTION_PARAM.rating));
  const theme = params.get(SATISFACTION_PARAM.theme);
  return {
    rating: Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : null,
    barber: params.get(SATISFACTION_PARAM.barber) || null,
    theme: (SATISFACTION_THEMES as readonly string[]).includes(theme ?? "") ? (theme as SatisfactionTheme) : null,
  };
}

export const hasFilters = (filters: SatisfactionFilters): boolean => filters.rating !== null || filters.barber !== null || filters.theme !== null;

export function matchesFilters(item: SatisfactionResponse, filters: SatisfactionFilters): boolean {
  if (filters.rating !== null && item.rating !== filters.rating) return false;
  if (filters.barber !== null && (item.barberId ?? "") !== filters.barber) return false;
  if (filters.theme !== null && !item.themes.some((theme) => theme.id === filters.theme)) return false;
  return true;
}

/** Lo malo que menciona, si menciona algo: con eso se arma la disculpa del borrador. */
export const mainComplaintOf = (item: SatisfactionResponse): SatisfactionTheme | null => item.themes.find((theme) => theme.tone === "bad")?.id ?? null;
