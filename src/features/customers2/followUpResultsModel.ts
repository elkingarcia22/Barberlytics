import type { AppMessageKey } from "@/app/i18n/types";
import { QUEUE_REASONS } from "./bookModel";
import { DESK } from "./followUpQueueModel";
import type { CallOutcome, CaseStatus, FollowUpReasonId, ResultCase } from "./followUpTypes";

/**
 * Lo que «Resultados» hace con sus casos, sin JSX (docs/SEGUIMIENTO_REDISENO.md): el estado que se ve (con los
 * apartados aparte), los filtros y el orden en la URL, y las cifras de arriba.
 */

const DAY_MS = 86_400_000;

/** El estado como se lee en pantalla: el apartado para medir es su propio grupo, no «esperando». */
export type ShownStatus = CaseStatus | "heldOut";
export const SHOWN_STATUSES: readonly ShownStatus[] = ["waiting", "returned", "notReturned", "heldOut"];
export const STATUS_KEYS: Readonly<Record<ShownStatus, AppMessageKey>> = {
  waiting: "book.res.status.waiting",
  returned: "book.res.status.returned",
  notReturned: "book.res.status.notReturned",
  heldOut: "book.res.status.heldOutOne",
};
/** Los chips cuentan grupos: «Apartados 2». */
export const STATUS_CHIP_KEYS: Readonly<Record<ShownStatus, AppMessageKey>> = { ...STATUS_KEYS, heldOut: "book.res.status.heldOut" };
export const STATUS_VARIANT = { waiting: "info", returned: "positive", notReturned: "negative", heldOut: "outline" } as const satisfies Readonly<Record<ShownStatus, string>>;

export const shownStatusOf = (item: Pick<ResultCase, "heldOut" | "status">): ShownStatus => (item.heldOut ? "heldOut" : item.status);

/** Lo que contestó al mensaje (en la llamada se dice distinto: «Agendó», «No contestó»). */
export const REPLIES: readonly CallOutcome[] = ["booked", "later", "notYet", "declined", "noAnswer"];
export const REPLY_KEYS: Readonly<Record<CallOutcome, AppMessageKey>> = { booked: "book.fu.reply.booked", later: "book.fu.reply.later", notYet: "book.fu.reply.notYet", declined: "book.fu.reply.declined", noAnswer: "book.fu.reply.noAnswer" };

/** Suma una sugerencia a la nota de una respuesta sin repetirla: «Está de viaje. Prefiere la tarde». */
export function withSuggestion(note: string, suggestion: string): string {
  const current = note.trim();
  if (current.toLowerCase().includes(suggestion.toLowerCase())) return note;
  return current === "" ? suggestion : `${current.replace(/[.\s]+$/, "")}. ${suggestion}`;
}

export const RESULT_CHANNELS = ["message", "call"] as const;
export type ResultChannel = (typeof RESULT_CHANNELS)[number];

export interface ResultsFilters {
  status: ShownStatus | null;
  reason: FollowUpReasonId | null;
  assignee: string | null;
  response: CallOutcome | "none" | null;
  /** Por dónde se le buscó: mensaje o llamada. */
  channel: ResultChannel | null;
  /** Día del contacto desde / hasta, `AAAA-MM-DD` local. */
  from: string | null;
  to: string | null;
}

export const RESULTS_PARAM: Readonly<Record<keyof ResultsFilters, string>> = { status: "estado", reason: "rmotivo", assignee: "rresponsable", response: "respuesta", channel: "rcanal", from: "rdesde", to: "rhasta" };

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const oneOf = <T extends string>(options: readonly T[], value: string | null): T | null => (value !== null && (options as readonly string[]).includes(value) ? (value as T) : null);
const day = (value: string | null): string | null => (value !== null && DAY_RE.test(value) ? value : null);

export function parseResultsFilters(params: URLSearchParams): ResultsFilters {
  const get = (key: keyof ResultsFilters) => params.get(RESULTS_PARAM[key]);
  return {
    status: oneOf(SHOWN_STATUSES, get("status")),
    reason: oneOf(QUEUE_REASONS, get("reason")),
    assignee: get("assignee") || null,
    response: oneOf<CallOutcome | "none">([...REPLIES, "none"], get("response")),
    channel: oneOf(RESULT_CHANNELS, get("channel")),
    from: day(get("from")),
    to: day(get("to")),
  };
}

export const resultAssigneeOf = (item: Pick<ResultCase, "assignee">): string => item.assignee.barberId ?? DESK;

function localDayOf(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Todos los filtros menos el de estado: los chips de estado cuentan sobre esto. */
export function matchesResultExceptStatus(item: ResultCase, filters: ResultsFilters): boolean {
  if (filters.reason !== null && item.reason !== filters.reason) return false;
  if (filters.assignee !== null && resultAssigneeOf(item) !== filters.assignee) return false;
  if (filters.response !== null && (filters.response === "none" ? item.response !== null : item.response !== filters.response)) return false;
  if (filters.channel !== null && item.channel !== filters.channel) return false;
  const contacted = localDayOf(item.startedAt);
  if (filters.from !== null && contacted < filters.from) return false;
  if (filters.to !== null && contacted > filters.to) return false;
  return true;
}

export const matchesResult = (item: ResultCase, filters: ResultsFilters): boolean => matchesResultExceptStatus(item, filters) && (filters.status === null || shownStatusOf(item) === filters.status);

export const hasResultsFilters = (filters: ResultsFilters): boolean => Object.values(filters).some((value) => value !== null);

export interface ResultsSummary {
  /** Contactados (sin los apartados). */
  contacted: number;
  returned: number;
  heldOut: number;
  heldOutReturned: number;
  /** `null` si quien mira no ve dinero. */
  revenue: number | null;
}

/** Las cifras de arriba: de los contactados, cuántos volvieron, frente a los apartados; y lo que dejaron. */
export function summaryOf(cases: readonly ResultCase[]): ResultsSummary {
  const contacted = cases.filter((item) => !item.heldOut);
  const heldOut = cases.filter((item) => item.heldOut);
  const sees = cases.some((item) => item.revenue !== null);
  return {
    contacted: contacted.length,
    returned: contacted.filter((item) => item.status === "returned").length,
    heldOut: heldOut.length,
    heldOutReturned: heldOut.filter((item) => item.status === "returned").length,
    revenue: sees ? contacted.reduce((sum, item) => sum + (item.revenue ?? 0), 0) : null,
  };
}

/** En qué día de su ventana va un caso que espera: «Día 6 de 14». */
export function windowDayOf(item: Pick<ResultCase, "startedAt" | "windowEndsAt">, now: Date = new Date()): { day: number; total: number } {
  const start = new Date(item.startedAt).getTime();
  const total = Math.round((new Date(item.windowEndsAt).getTime() - start) / DAY_MS);
  return { day: Math.min(total, Math.max(1, Math.floor((now.getTime() - start) / DAY_MS) + 1)), total };
}

/* --- Orden --- */

export const RESULTS_SORT_KEYS = ["client", "contact", "status", "revenue"] as const;
export type ResultsSortKey = (typeof RESULTS_SORT_KEYS)[number];
export interface ResultsSort {
  key: ResultsSortKey;
  dir: "asc" | "desc";
}
export const RESULTS_SORT_PARAM = "rorden";
export const RESULTS_DIR_PARAM = "rdir";
const natural = (key: ResultsSortKey): ResultsSort["dir"] => (key === "contact" || key === "revenue" ? "desc" : "asc");

export function parseResultsSort(params: URLSearchParams): ResultsSort | null {
  const key = oneOf(RESULTS_SORT_KEYS, params.get(RESULTS_SORT_PARAM));
  if (key === null) return null;
  const dir = params.get(RESULTS_DIR_PARAM);
  return { key, dir: dir === "asc" || dir === "desc" ? dir : natural(key) };
}

export function nextResultsSort(current: ResultsSort | null, key: ResultsSortKey): ResultsSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: natural(key) };
}

function sortValue(item: ResultCase, key: ResultsSortKey): string | number | null {
  switch (key) {
    case "client":
      return item.name;
    case "contact":
      return new Date(item.startedAt).getTime();
    case "status":
      return SHOWN_STATUSES.indexOf(shownStatusOf(item));
    case "revenue":
      return item.revenue;
  }
}

/** Sin orden elegido, lo más reciente primero (como llegan). Sin valor, al final. */
export function sortResults(items: readonly ResultCase[], sort: ResultsSort | null): readonly ResultCase[] {
  if (sort === null) return items;
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const left = sortValue(a, sort.key);
    const right = sortValue(b, sort.key);
    if (left === null || right === null) return left === right ? a.name.localeCompare(b.name, "es") : left === null ? 1 : -1;
    const order = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "es");
    return order * sign || a.name.localeCompare(b.name, "es");
  });
}

/* --- El caso de un cliente, para su panel --- */

/** En qué punto está un cliente: en «Por hacer» (o pausado), en un estado de «Resultados», descartado o en nada. */
export type CaseMode = "todo" | "paused" | "discarded" | ShownStatus | "none";

/**
 * Lo que manda es «Por hacer»: si volvió a la cola tras un «No volvió», está por hacer otra vez. Si no, el caso
 * más reciente. Descartado gana a todo menos a la cola (descartar lo saca de ella).
 */
export function caseModeOf(input: { item: { pausedUntil: string | null } | null; latest: Pick<ResultCase, "heldOut" | "status"> | null; discarded: boolean }): CaseMode {
  if (input.item) return input.item.pausedUntil ? "paused" : "todo";
  if (input.discarded) return "discarded";
  return input.latest ? shownStatusOf(input.latest) : "none";
}
