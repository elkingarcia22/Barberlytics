import { SATISFACTION_THEMES, type SatisfactionResponse, type SatisfactionTheme } from "./satisfactionTypes";
import { CONDITIONS, STAGES } from "../bookModel";
import type { BookConditionKind, BookStage } from "../types";

/**
 * Las cuentas de «Satisfacción», puras: el promedio de estrellas, el índice de recomendación (NPS), cuántos
 * contestan, qué se menciona y cómo va cada barbero. La pantalla solo las pinta.
 */

const DAY_MS = 86_400_000;

/** El plazo de las cifras del Resumen, en días: los últimos 90 contra los 90 de antes. */
export const DEFAULT_PERIOD = 90;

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

/** Cómo suena lo que escribió: a favor, en contra o de los dos. */
export const SENTIMENTS = ["positive", "mixed", "negative"] as const;
export type Sentiment = (typeof SENTIMENTS)[number];

/**
 * El sentimiento de un comentario, por el tono de lo que menciona (puede dar cinco estrellas y quejarse de la espera).
 * Si no se reconoce ningún tema, por sus estrellas. `null` si no escribió nada: no hay qué leer.
 */
export function sentimentOf(item: Pick<SatisfactionResponse, "comment" | "themes" | "rating">): Sentiment | null {
  if (item.comment.trim() === "") return null;
  const good = item.themes.some((theme) => theme.tone === "good");
  const bad = item.themes.some((theme) => theme.tone === "bad");
  if (good || bad) return good && bad ? "mixed" : good ? "positive" : "negative";
  if (item.rating >= 4) return "positive";
  return item.rating === 3 ? "mixed" : "negative";
}

export type SentimentCounts = Readonly<Record<Sentiment, number>> & { readonly total: number };

/** Cuántos comentarios de cada sentimiento; los que no escribieron no cuentan. */
export function sentimentCountsOf(items: readonly SatisfactionResponse[]): SentimentCounts {
  const of = (sentiment: Sentiment) => items.filter((item) => sentimentOf(item) === sentiment).length;
  const counts = { positive: of("positive"), mixed: of("mixed"), negative: of("negative") };
  return { ...counts, total: counts.positive + counts.mixed + counts.negative };
}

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

/** En qué va una respuesta: sin nada que atender o, si fue mala, su seguimiento (vencida si pasó el plazo). */
export const SATISFACTION_STATUSES = ["none", "overdue", "open", "contacted", "resolved"] as const;
export type SatisfactionStatus = (typeof SATISFACTION_STATUSES)[number];
export const COMMENT_FILTERS = ["with", "without"] as const;
export type CommentFilter = (typeof COMMENT_FILTERS)[number];
export const SATISFACTION_CHANNELS = ["whatsapp", "email", "booking"] as const satisfies readonly SatisfactionResponse["channel"][];

/**
 * Los filtros de la tabla: el periodo (por el día en que contestó, `AAAA-MM-DD`), los del panel «Filtros»
 * (barbero, servicios, tema, canal, si dejó la reseña en Google) y los de columna (estrellas, comentario,
 * seguimiento).
 */
export interface SatisfactionFilters {
  from: string | null;
  to: string | null;
  rating: number | null;
  barber: string | null;
  services: readonly string[];
  theme: SatisfactionTheme | null;
  /** Solo las que escribieron algo con ese sentimiento. */
  sentiment: Sentiment | null;
  channel: SatisfactionResponse["channel"] | null;
  google: boolean;
  comment: CommentFilter | null;
  status: SatisfactionStatus | null;
  /** La etapa del cliente hoy (Clientes): una mala de un VIP pesa más que la de una primera visita. */
  stage: BookStage | null;
  /** Cómo va su ritmo hoy (Clientes): a tiempo, tarde, se está yendo… */
  condition: BookConditionKind | null;
}

export const NO_SATISFACTION_FILTERS: SatisfactionFilters = { from: null, to: null, rating: null, barber: null, services: [], theme: null, sentiment: null, channel: null, google: false, comment: null, status: null, stage: null, condition: null };

/** `?respuesta=<id>`: abre esa calificación en el cajón (desde el panel de un caso con queja). */
export const RESPONSE_PARAM = "respuesta";

export const SATISFACTION_PARAM = {
  view: "vista",
  from: "desde",
  to: "hasta",
  rating: "estrellas",
  barber: "barbero",
  service: "servicio",
  theme: "tema",
  sentiment: "sentimiento",
  channel: "canal",
  google: "google",
  comment: "comentario",
  status: "seguimiento",
  stage: "etapa",
  condition: "ritmo",
  sort: "orden",
  dir: "dir",
} as const;

/** Las del panel «Filtros»: cuántas hay puestas va en su botón. */
export const panelFilterCount = (filters: SatisfactionFilters): number =>
  [filters.barber !== null, filters.services.length > 0, filters.theme !== null, filters.sentiment !== null, filters.channel !== null, filters.google, filters.stage !== null, filters.condition !== null].filter(Boolean).length;

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const dayOf = (raw: string | null): string | null => (raw !== null && DAY_KEY.test(raw) && !Number.isNaN(Date.parse(raw)) ? raw : null);
const oneOf = <T extends string>(values: readonly T[], raw: string | null): T | null => ((values as readonly string[]).includes(raw ?? "") ? (raw as T) : null);

export function parseFilters(params: URLSearchParams): SatisfactionFilters {
  const rating = Number(params.get(SATISFACTION_PARAM.rating));
  let from = dayOf(params.get(SATISFACTION_PARAM.from));
  let to = dayOf(params.get(SATISFACTION_PARAM.to));
  // Un periodo al revés no filtra nada a medias: se ignora entero.
  if (from !== null && to !== null && from > to) [from, to] = [null, null];
  return {
    from,
    to,
    rating: Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : null,
    barber: params.get(SATISFACTION_PARAM.barber) || null,
    services: [...new Set(params.getAll(SATISFACTION_PARAM.service).filter(Boolean))],
    theme: oneOf(SATISFACTION_THEMES, params.get(SATISFACTION_PARAM.theme)),
    sentiment: oneOf(SENTIMENTS, params.get(SATISFACTION_PARAM.sentiment)),
    channel: oneOf(SATISFACTION_CHANNELS, params.get(SATISFACTION_PARAM.channel)),
    google: params.get(SATISFACTION_PARAM.google) === "1",
    comment: oneOf(COMMENT_FILTERS, params.get(SATISFACTION_PARAM.comment)),
    status: oneOf(SATISFACTION_STATUSES, params.get(SATISFACTION_PARAM.status)),
    stage: oneOf(STAGES, params.get(SATISFACTION_PARAM.stage)),
    condition: oneOf(CONDITIONS, params.get(SATISFACTION_PARAM.condition)),
  };
}

/** Escribe los filtros en la URL sin tocar lo demás (la vista, el orden). */
export function writeFilters(previous: URLSearchParams, filters: SatisfactionFilters): URLSearchParams {
  const next = new URLSearchParams(previous);
  const single: [string, string | null][] = [
    [SATISFACTION_PARAM.from, filters.from],
    [SATISFACTION_PARAM.to, filters.to],
    [SATISFACTION_PARAM.rating, filters.rating === null ? null : String(filters.rating)],
    [SATISFACTION_PARAM.barber, filters.barber],
    [SATISFACTION_PARAM.theme, filters.theme],
    [SATISFACTION_PARAM.sentiment, filters.sentiment],
    [SATISFACTION_PARAM.channel, filters.channel],
    [SATISFACTION_PARAM.google, filters.google ? "1" : null],
    [SATISFACTION_PARAM.comment, filters.comment],
    [SATISFACTION_PARAM.status, filters.status],
    [SATISFACTION_PARAM.stage, filters.stage],
    [SATISFACTION_PARAM.condition, filters.condition],
  ];
  for (const [key, value] of single) {
    if (value === null) next.delete(key);
    else next.set(key, value);
  }
  next.delete(SATISFACTION_PARAM.service);
  for (const service of filters.services) next.append(SATISFACTION_PARAM.service, service);
  return next;
}

export const hasFilters = (filters: SatisfactionFilters): boolean =>
  filters.from !== null || filters.to !== null || filters.rating !== null || filters.comment !== null || filters.status !== null || panelFilterCount(filters) > 0;

/** En qué va: vencida si es mala, sin contactar y pasó el plazo de la configuración. */
export function statusOf(item: SatisfactionResponse, respondHours: number, now: Date): SatisfactionStatus {
  if (!item.recovery) return "none";
  return isOverdue(item, respondHours, now) ? "overdue" : item.recovery.status;
}

/** `AAAA-MM-DD` del día en hora local. */
export const dayKeyOf = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function matchesFilters(item: SatisfactionResponse, filters: SatisfactionFilters, respondHours = Infinity, now = new Date()): boolean {
  const day = dayKeyOf(new Date(item.answeredAt));
  if (filters.from !== null && day < filters.from) return false;
  if (filters.to !== null && day > filters.to) return false;
  if (filters.rating !== null && item.rating !== filters.rating) return false;
  if (filters.barber !== null && (item.barberId ?? "") !== filters.barber) return false;
  if (filters.services.length > 0 && !filters.services.includes(item.service)) return false;
  if (filters.theme !== null && !item.themes.some((theme) => theme.id === filters.theme)) return false;
  if (filters.sentiment !== null && sentimentOf(item) !== filters.sentiment) return false;
  if (filters.channel !== null && item.channel !== filters.channel) return false;
  if (filters.google && !item.publicReview) return false;
  if (filters.comment !== null && (item.comment.trim() !== "") !== (filters.comment === "with")) return false;
  if (filters.status !== null && statusOf(item, respondHours, now) !== filters.status) return false;
  if (filters.stage !== null && item.client?.stage !== filters.stage) return false;
  if (filters.condition !== null && item.client?.condition !== filters.condition) return false;
  return true;
}

/* --- Orden --- */

export const SATISFACTION_SORT_KEYS = ["client", "date", "rating", "nps", "comment", "status"] as const;
export type SatisfactionSortKey = (typeof SATISFACTION_SORT_KEYS)[number];
export interface SatisfactionSort {
  key: SatisfactionSortKey;
  dir: "asc" | "desc";
}
/** El nombre de la A a la Z; lo demás, de más a menos (lo más nuevo, más estrellas, lo más urgente primero). */
const ASC_FIRST: ReadonlySet<SatisfactionSortKey> = new Set(["client"]);
const natural = (key: SatisfactionSortKey): SatisfactionSort["dir"] => (ASC_FIRST.has(key) ? "asc" : "desc");

/** Sin orden en la URL, de las peores a las mejores: menos estrellas primero y, entre iguales, la que menos recomienda. */
export const DEFAULT_SORT: SatisfactionSort = { key: "rating", dir: "asc" };

export function parseSort(params: URLSearchParams): SatisfactionSort {
  const key = oneOf(SATISFACTION_SORT_KEYS, params.get(SATISFACTION_PARAM.sort));
  if (key === null) return DEFAULT_SORT;
  const dir = params.get(SATISFACTION_PARAM.dir);
  return { key, dir: dir === "asc" || dir === "desc" ? dir : natural(key) };
}

/** El clic en una columna: la primera vez, su dirección natural; en la misma, la invierte. */
export function nextSort(current: SatisfactionSort | null, key: SatisfactionSortKey): SatisfactionSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: natural(key) };
}

/** De más urgente a menos: vencida, sin contactar, contactada, resuelta y, al final, las que no piden nada. */
const STATUS_URGENCY: Readonly<Record<SatisfactionStatus, number>> = { overdue: 4, open: 3, contacted: 2, resolved: 1, none: 0 };

function sortValue(item: SatisfactionResponse, key: SatisfactionSortKey, respondHours: number, now: Date): string | number | null {
  switch (key) {
    case "client":
      return item.clientName;
    case "date":
      return Date.parse(item.answeredAt);
    case "rating":
      return item.rating;
    case "nps":
      return item.nps;
    case "comment":
      return item.comment.trim() === "" ? null : item.comment.trim().length;
    case "status":
      return STATUS_URGENCY[statusOf(item, respondHours, now)];
  }
}

/**
 * Lo que no tiene valor (sin recomendación, sin comentario) queda al final se ordene hacia donde se ordene. Por
 * estrellas, el empate lo decide la recomendación en el mismo sentido (así «de peor a mejor» pone primero al que
 * puso 2 estrellas y 0 de 10); cualquier otro empate, por la más nueva.
 */
export function sortResponses(items: readonly SatisfactionResponse[], sort: SatisfactionSort = DEFAULT_SORT, respondHours: number, now: Date): SatisfactionResponse[] {
  const newest = (a: SatisfactionResponse, b: SatisfactionResponse) => Date.parse(b.answeredAt) - Date.parse(a.answeredAt);
  const sign = sort.dir === "asc" ? 1 : -1;
  const compare = (key: SatisfactionSortKey, a: SatisfactionResponse, b: SatisfactionResponse): number => {
    const left = sortValue(a, key, respondHours, now);
    const right = sortValue(b, key, respondHours, now);
    if (left === null || right === null) return left === right ? 0 : left === null ? 1 : -1;
    const order = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "es");
    return order * sign;
  };
  return [...items].sort((a, b) => compare(sort.key, a, b) || (sort.key === "rating" ? compare("nps", a, b) : 0) || newest(a, b));
}

/** Lo malo que menciona, si menciona algo: con eso se arma la disculpa del borrador. */
export const mainComplaintOf = (item: SatisfactionResponse): SatisfactionTheme | null => item.themes.find((theme) => theme.tone === "bad")?.id ?? null;
