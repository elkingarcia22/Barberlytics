import type { ConditionDatum, ConditionGroup, ConditionTypes } from "@/lib/conditions";
import { matchesConditions } from "@/lib/conditions";
import type { BookRow } from "./types";

/**
 * Los datos de un cliente por los que se puede poner una condición, sin JSX: los usan la lista, la audiencia de una
 * campaña y el servidor, así el número que se ve es el que recibe.
 */

const DAY_MS = 86_400_000;

/** El valor de «cómo llegó» para quien no lo dijo. */
export const UNKNOWN_SOURCE = "unknown";

export const BOOK_CONDITION_TYPES = {
  stage: "select",
  condition: "select",
  visits: "number",
  sinceVisit: "number",
  rhythm: "number",
  misses: "number",
  ltv: "number",
  next: "select",
  relationship: "select",
  barber: "select",
  branch: "select",
  tags: "select",
  source: "select",
  restriction: "select",
  name: "text",
  email: "text",
} as const satisfies ConditionTypes;
export type BookConditionId = keyof typeof BOOK_CONDITION_TYPES;

/** El barbero de un cliente para filtrar: el que se ganó la relación o, si no hay, el que prefiere. */
export const barberOf = (row: BookRow): string | null => row.state.relationship.barberId ?? row.preferredBarberId;

/** Días enteros desde su última visita; `null` si nunca vino. */
const daysSince = (iso: string | null, now: Date): number | null => (iso === null ? null : Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS)));

const READERS: Readonly<Record<BookConditionId, (row: BookRow, now: Date) => ConditionDatum>> = {
  stage: (row) => row.state.stage,
  condition: (row) => row.state.condition?.kind,
  visits: (row) => row.state.completedVisits,
  sinceVisit: (row, now) => daysSince(row.state.lastVisitAt, now),
  rhythm: (row) => row.state.rhythmDays,
  misses: (row) => row.state.cancellations + row.state.noShows,
  ltv: (row) => row.ltv,
  next: (row) => (row.state.nextAppointment ? "yes" : "no"),
  relationship: (row) => row.state.relationship.kind,
  barber: barberOf,
  branch: (row) => row.branchId,
  tags: (row) => row.tags,
  source: (row) => row.source ?? UNKNOWN_SOURCE,
  restriction: (row) => row.restrictions,
  name: (row) => row.name,
  email: (row) => row.email,
};

export const matchesBookConditions = (row: BookRow, conditions: ConditionGroup | null, now = new Date()): boolean =>
  matchesConditions(conditions, (field) => (Object.hasOwn(READERS, field) ? READERS[field as BookConditionId](row, now) : null));
