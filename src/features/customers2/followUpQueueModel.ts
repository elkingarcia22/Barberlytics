import type { AppMessageKey } from "@/app/i18n/types";
import { crossesOn, type EscalationRules } from "@/features/customers/engine";
import { QUEUE_REASONS, STAGES, type TodayReason } from "./bookModel";
import type { BookStage } from "./types";
import type { QueueItem, QueueTask } from "./followUpTypes";

/**
 * Lo que la tanda de Seguimiento hace con sus filas, sin JSX: los filtros de cada columna, los del panel y la
 * fecha de la última visita viven en la URL (se comparten y sobreviven a recargar), y el orden también.
 */

const DAY_MS = 86_400_000;

/** «Recepción» en el filtro de Responsable: la fila sin barbero. */
export const DESK = "desk";

/** Lo que pide cada fila, de lo más urgente a lo que espera aprobación: quien ya dijo que sí va primero. */
export const QUEUE_TASKS = ["reschedule", "callBack", "call", "write"] as const satisfies readonly QueueTask[];
export const TASK_KEYS: Readonly<Record<QueueTask, AppMessageKey>> = {
  reschedule: "book.fu.task.reschedule",
  callBack: "book.fu.task.callBack",
  call: "book.fu.task.call",
  write: "book.fu.task.write",
};

/** Cuánto hace que debía volver, en tramos que se leen de un vistazo. */
export const DUE_BUCKETS = ["week", "twoWeeks", "month", "older", "none"] as const;
export type DueBucket = (typeof DUE_BUCKETS)[number];
export const DUE_KEYS: Readonly<Record<DueBucket, AppMessageKey>> = {
  week: "book.fu.due.week",
  twoWeeks: "book.fu.due.twoWeeks",
  month: "book.fu.due.month",
  older: "book.fu.due.older",
  none: "book.fu.due.none",
};

/** Lo que deja por visita frente al resto de la tanda: por tercios, para no fijar cifras en una moneda. */
export const TICKET_TIERS = ["high", "mid", "low"] as const;
export type TicketTier = (typeof TICKET_TIERS)[number];
export const TICKET_KEYS: Readonly<Record<TicketTier, AppMessageKey>> = { high: "book.fu.ticket.high", mid: "book.fu.ticket.mid", low: "book.fu.ticket.low" };

export const RHYTHMS = ["weekly", "biweekly", "monthly", "longer", "none"] as const;
export type RhythmBucket = (typeof RHYTHMS)[number];
export const RHYTHM_KEYS: Readonly<Record<RhythmBucket, AppMessageKey>> = {
  weekly: "book.fu.rhythm.weekly",
  biweekly: "book.fu.rhythm.biweekly",
  monthly: "book.fu.rhythm.monthly",
  longer: "book.fu.rhythm.longer",
  none: "book.rhythm.none",
};

export const VISIT_BUCKETS = ["one", "few", "many"] as const;
export type VisitBucket = (typeof VISIT_BUCKETS)[number];
export const VISIT_KEYS: Readonly<Record<VisitBucket, AppMessageKey>> = { one: "book.fu.visits.one", few: "book.fu.visits.few", many: "book.fu.visits.many" };

export const CONSENTS = ["yes", "no"] as const;
export type ConsentFilter = (typeof CONSENTS)[number];

export interface QueueFilters {
  reason: TodayReason | null;
  stage: BookStage | null;
  assignee: string | null;
  task: QueueTask | null;
  due: DueBucket | null;
  ticket: TicketTier | null;
  /** Última visita desde / hasta, como día local `AAAA-MM-DD`. */
  lastFrom: string | null;
  lastTo: string | null;
  branch: string | null;
  rhythm: RhythmBucket | null;
  visits: VisitBucket | null;
  consent: ConsentFilter | null;
  offer: "yes" | null;
  tried: "yes" | null;
  /** Hoy cruzaron un umbral (les toca, tarde, se está yendo o perdido): la lista del día de Gilbert. */
  crossed: "yes" | null;
  /** Tienen una queja sin resolver (Fidelización › Satisfacción): se les llama primero por ella. */
  complaint: "yes" | null;
}

export const NO_QUEUE_FILTERS: QueueFilters = {
  reason: null,
  stage: null,
  assignee: null,
  task: null,
  due: null,
  ticket: null,
  lastFrom: null,
  lastTo: null,
  branch: null,
  rhythm: null,
  visits: null,
  consent: null,
  offer: null,
  tried: null,
  crossed: null,
  complaint: null,
};

/** El nombre de cada filtro en la URL. `motivo` es el de siempre: lo comparten la franja y la columna. */
export const QUEUE_PARAM: Readonly<Record<keyof QueueFilters, string>> = {
  reason: "motivo",
  stage: "etapa",
  assignee: "responsable",
  task: "tarea",
  due: "debia",
  ticket: "valor",
  lastFrom: "desde",
  lastTo: "hasta",
  branch: "sede",
  rhythm: "ritmo",
  visits: "visitas",
  consent: "promos",
  offer: "hueco",
  tried: "intentado",
  crossed: "cruzaron",
  complaint: "queja",
};

/** Los del panel «Filtros» (los de columna se quitan en su encabezado; la fecha, en su campo). */
export const QUEUE_PANEL_KEYS = ["crossed", "complaint", "branch", "rhythm", "visits", "consent", "offer", "tried"] as const satisfies readonly (keyof QueueFilters)[];

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const oneOf = <T extends string>(options: readonly T[], value: string | null): T | null => (value !== null && (options as readonly string[]).includes(value) ? (value as T) : null);
const day = (value: string | null): string | null => (value !== null && DAY_RE.test(value) ? value : null);
const text = (value: string | null): string | null => (value ? value : null);

export function parseQueueFilters(params: URLSearchParams): QueueFilters {
  const get = (key: keyof QueueFilters) => params.get(QUEUE_PARAM[key]);
  return {
    reason: oneOf(QUEUE_REASONS, get("reason")),
    stage: oneOf(STAGES, get("stage")),
    assignee: text(get("assignee")),
    task: oneOf(QUEUE_TASKS, get("task")),
    due: oneOf(DUE_BUCKETS, get("due")),
    ticket: oneOf(TICKET_TIERS, get("ticket")),
    lastFrom: day(get("lastFrom")),
    lastTo: day(get("lastTo")),
    branch: text(get("branch")),
    rhythm: oneOf(RHYTHMS, get("rhythm")),
    visits: oneOf(VISIT_BUCKETS, get("visits")),
    consent: oneOf(CONSENTS, get("consent")),
    offer: get("offer") === "yes" ? "yes" : null,
    tried: get("tried") === "yes" ? "yes" : null,
    crossed: get("crossed") === "yes" ? "yes" : null,
    complaint: get("complaint") === "yes" ? "yes" : null,
  };
}

export const assigneeOf = (item: QueueItem): string => item.assignee.barberId ?? DESK;

export function dueBucketOf(item: QueueItem, now: Date = new Date()): DueBucket {
  if (item.expectedAt === null) return "none";
  const days = Math.floor((now.getTime() - new Date(item.expectedAt).getTime()) / DAY_MS);
  if (days <= 7) return "week";
  if (days <= 14) return "twoWeeks";
  if (days <= 31) return "month";
  return "older";
}

export function rhythmBucketOf(item: QueueItem): RhythmBucket {
  const days = item.rhythmDays;
  if (days === null) return "none";
  if (days <= 10) return "weekly";
  if (days <= 21) return "biweekly";
  if (days <= 45) return "monthly";
  return "longer";
}

export function visitBucketOf(item: QueueItem): VisitBucket {
  if (item.completedVisits <= 1) return "one";
  return item.completedVisits <= 4 ? "few" : "many";
}

/** Los dos cortes que parten en tercios lo que deja por visita la tanda entera. */
export interface TicketCuts {
  low: number;
  high: number;
}

export function ticketCutsOf(items: readonly QueueItem[]): TicketCuts | null {
  const values = items.map((item) => item.ticket).filter((value): value is number => value !== null).sort((a, b) => a - b);
  if (values.length === 0) return null;
  const at = (share: number) => values[Math.min(values.length - 1, Math.floor(values.length * share))];
  return { low: at(1 / 3), high: at(2 / 3) };
}

export function ticketTierOf(item: QueueItem, cuts: TicketCuts | null): TicketTier | null {
  if (item.ticket === null || cuts === null) return null;
  if (item.ticket >= cuts.high) return "high";
  return item.ticket >= cuts.low ? "mid" : "low";
}

/** El día local de la última visita, para compararlo con el rango elegido sin líos de zona horaria. */
function localDayOf(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export interface QueueContext {
  now?: Date;
  cuts: TicketCuts | null;
  /** La escalada de la barbería, para «Cruzaron hoy». */
  escalation?: EscalationRules;
}

export function matchesQueue(item: QueueItem, filters: QueueFilters, { now = new Date(), cuts, escalation }: QueueContext): boolean {
  if (filters.reason !== null && item.reason !== filters.reason) return false;
  if (filters.stage !== null && item.stage !== filters.stage) return false;
  if (filters.assignee !== null && assigneeOf(item) !== filters.assignee) return false;
  if (filters.task !== null && item.task !== filters.task) return false;
  if (filters.due !== null && dueBucketOf(item, now) !== filters.due) return false;
  if (filters.ticket !== null && ticketTierOf(item, cuts) !== filters.ticket) return false;
  if (filters.lastFrom !== null || filters.lastTo !== null) {
    if (item.lastVisitAt === null) return false;
    const last = localDayOf(item.lastVisitAt);
    if (filters.lastFrom !== null && last < filters.lastFrom) return false;
    if (filters.lastTo !== null && last > filters.lastTo) return false;
  }
  if (filters.branch !== null && item.branchId !== filters.branch) return false;
  if (filters.rhythm !== null && rhythmBucketOf(item) !== filters.rhythm) return false;
  if (filters.visits !== null && visitBucketOf(item) !== filters.visits) return false;
  if (filters.consent !== null && item.consent !== (filters.consent === "yes")) return false;
  if (filters.offer !== null && item.offer === null) return false;
  if (filters.tried !== null && item.attempts === 0) return false;
  if (filters.crossed !== null && !crossedToday(item, now, escalation)) return false;
  if (filters.complaint !== null && item.complaint === null) return false;
  return true;
}

/** Si hoy cruzó un umbral, contando días enteros desde su última visita con los umbrales del motor. */
export function crossedToday(item: Pick<QueueItem, "lastVisitAt" | "rhythmDays">, now: Date = new Date(), escalation?: EscalationRules): boolean {
  if (item.lastVisitAt === null) return false;
  return crossesOn((now.getTime() - new Date(item.lastVisitAt).getTime()) / DAY_MS, item.rhythmDays, escalation);
}

export const hasQueueFilters = (filters: QueueFilters): boolean => Object.values(filters).some((value) => value !== null);

/** Cuántos filtros del panel hay puestos, para el número del botón. */
export const panelFilterCount = (filters: QueueFilters): number => QUEUE_PANEL_KEYS.filter((key) => filters[key] !== null).length;

/** Cuántas filas tienen cada valor, para el recuento al lado de cada opción de una columna. */
export function countBy<T extends string>(items: readonly QueueItem[], valueOf: (item: QueueItem) => T | null): Map<T, number> {
  const counts = new Map<T, number>();
  for (const item of items) {
    const value = valueOf(item);
    if (value !== null) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

/* --- Orden --- */

export const QUEUE_SORT_KEYS = ["client", "reason", "assignee", "task", "due", "ticket"] as const;
export type QueueSortKey = (typeof QUEUE_SORT_KEYS)[number];
export interface QueueSort {
  key: QueueSortKey;
  dir: "asc" | "desc";
}
export const QUEUE_SORT_PARAM = "orden";
export const QUEUE_DIR_PARAM = "dir";
/** Las que se leen de la A a la Z o de la más vieja a la más nueva; lo que deja, de más a menos. */
const DESC_FIRST: ReadonlySet<QueueSortKey> = new Set(["ticket"]);
const natural = (key: QueueSortKey): QueueSort["dir"] => (DESC_FIRST.has(key) ? "desc" : "asc");

export function parseQueueSort(params: URLSearchParams): QueueSort | null {
  const key = oneOf(QUEUE_SORT_KEYS, params.get(QUEUE_SORT_PARAM));
  if (key === null) return null;
  const dir = params.get(QUEUE_DIR_PARAM);
  return { key, dir: dir === "asc" || dir === "desc" ? dir : natural(key) };
}

/** El clic en una columna: la primera vez, su dirección natural; en la misma, la invierte. */
export function nextQueueSort(current: QueueSort | null, key: QueueSortKey): QueueSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: natural(key) };
}

function sortValue(item: QueueItem, key: QueueSortKey, assigneeName: (item: QueueItem) => string): string | number | null {
  switch (key) {
    case "client":
      return item.name;
    case "reason":
      return QUEUE_REASONS.indexOf(item.reason);
    case "assignee":
      return assigneeName(item);
    case "task":
      return QUEUE_TASKS.indexOf(item.task);
    case "due":
      return item.expectedAt === null ? null : new Date(item.expectedAt).getTime();
    case "ticket":
      return item.ticket;
  }
}

/**
 * Sin fecha o sin valor queda siempre al final, se ordene hacia donde se ordene. Sin orden elegido, lo más urgente
 * arriba (agendar, volver a llamar, llamar) y dentro de cada tarea el orden del servidor.
 */
export function sortQueue(items: readonly QueueItem[], sort: QueueSort | null, assigneeName: (item: QueueItem) => string): readonly QueueItem[] {
  if (sort === null) return [...items].sort((a, b) => QUEUE_TASKS.indexOf(a.task) - QUEUE_TASKS.indexOf(b.task));
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const left = sortValue(a, sort.key, assigneeName);
    const right = sortValue(b, sort.key, assigneeName);
    if (left === null || right === null) return left === right ? a.name.localeCompare(b.name, "es") : left === null ? 1 : -1;
    const order = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "es");
    return order * sign || a.name.localeCompare(b.name, "es");
  });
}
