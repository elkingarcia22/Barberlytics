import { rhythmOf } from "@/features/customers/engine";
import { DEFAULT_ESCALATION, thresholdsOf, type EscalationRules } from "@/features/customers/engine";
import type { JourneyEvent } from "./journey";
import { broughtByOf, type Touch } from "./touches";
import type { BookVisit } from "./types";

/**
 * El historial explorable del Recorrido (versión «Explorador»): cada visita con lo que pasó en su recorrido —cuánto
 * tardó en volver contra su ritmo de entonces y qué hitos ocurrieron con ella— y, aparte, cómo le va con cada barbero.
 * Todo es puro: la pantalla solo filtra y pinta.
 */

const DAY_MS = 86_400_000;
const time = (iso: string) => new Date(iso).getTime();
const daysBetween = (from: string, to: string) => Math.round((time(to) - time(from)) / DAY_MS);

/** Los hitos que se cuelgan de una visita; los demás (canceló, no vino, hoy, cita) ya son la visita o no son de una. */
const VISIT_MILESTONES: ReadonlySet<JourneyEvent["kind"]> = new Set(["firstVisit", "stage", "rhythm", "earned", "released", "slipped", "lost", "cameBack"]);

/** Cómo le fue a la vuelta contra el ritmo que tenía entonces. */
export type GapTone = "onTime" | "long" | "absence" | "unknown";

export interface HistoryEntry {
  visit: BookVisit;
  /** Su número entre las visitas cobradas (1 = la primera); `null` si no la cobró. */
  number: number | null;
  /** Días desde la visita cobrada anterior; `null` en la primera o si no la cobró. */
  gapDays: number | null;
  /** El ritmo que se conocía justo antes de esta visita. */
  rhythmThen: number | null;
  gapTone: GapTone;
  /** Días entre que reservó y la cita (0: sin cita o el mismo día). */
  leadDays: number;
  /** Los hitos que pasaron entre la visita cobrada anterior y esta. */
  milestones: JourneyEvent[];
  /** El toque que la trajo (seguimiento, momento o campaña): la reservó dentro de su ventana. */
  broughtBy: Touch | null;
}

function toneOf(gap: number | null, rhythm: number | null, rules: EscalationRules): GapTone {
  if (gap === null || rhythm === null) return "unknown";
  const { slippingAt, lostAt } = thresholdsOf(rhythm, rules);
  if (gap >= lostAt) return "absence";
  if (slippingAt !== null && gap >= slippingAt) return "long";
  return "onTime";
}

/** Las visitas de la más nueva a la más vieja, cada una con su lugar en el recorrido. */
/** `touches`: lo que se le hizo; con ellos cada visita dice qué la trajo. */
export function historyOf(visits: readonly BookVisit[], events: readonly JourneyEvent[], rules: EscalationRules = DEFAULT_ESCALATION, touches: readonly Touch[] = []): HistoryEntry[] {
  const brought = broughtByOf(visits, touches);
  const sorted = [...visits].sort((a, b) => time(a.start) - time(b.start));
  const milestones = events.filter((event) => VISIT_MILESTONES.has(event.kind));
  const done: BookVisit[] = [];
  const entries = sorted.map((visit): HistoryEntry => {
    const leadDays = Math.max(0, daysBetween(visit.bookedAt, visit.start));
    const broughtBy = brought.get(visit.id) ?? null;
    if (visit.status !== "completed") return { visit, number: null, gapDays: null, rhythmThen: null, gapTone: "unknown", leadDays, milestones: [], broughtBy };
    const previous = done[done.length - 1];
    const rhythmThen = rhythmOf(done);
    const gapDays = previous ? daysBetween(previous.start, visit.start) : null;
    const own = milestones.filter((event) => time(event.at) <= time(visit.start) && (!previous || time(event.at) > time(previous.start)));
    done.push(visit);
    return { visit, number: done.length, gapDays, rhythmThen, gapTone: toneOf(gapDays, rhythmThen, rules), leadDays, milestones: own, broughtBy };
  });
  return entries.reverse();
}

export type HistoryStatus = BookVisit["status"];

export interface HistoryFilters {
  query: string;
  statuses: readonly HistoryStatus[];
  barberId: string | null;
  /** Desde y hasta qué día (`YYYY-MM-DD`, en la hora local), ambos incluidos; `null` = sin límite. */
  from: string | null;
  to: string | null;
  /** Solo las visitas con algún hito. */
  milestonesOnly: boolean;
  /** Solo las que trajo un seguimiento, un momento o una campaña. */
  broughtOnly?: boolean;
}

/** De a cuántas visitas se ve el historial: diez, para que no empuje todo lo demás hacia abajo. */
export const HISTORY_PAGE = 10;

export const EMPTY_HISTORY_FILTERS: HistoryFilters = { query: "", statuses: [], barberId: null, from: null, to: null, milestonesOnly: false };

/** El día local de una fecha, `YYYY-MM-DD`: así «desde el 3» incluye la cita de las 9 p. m. del 3 en cualquier zona. */
export function localDay(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

/** Filtra el historial; la búsqueda mira el servicio y el barbero (por nombre, sin tildes). */
export function filterHistory(entries: readonly HistoryEntry[], filters: HistoryFilters, nameOf: (id: string | null) => string | null): HistoryEntry[] {
  const query = normalize(filters.query.trim());
  return entries.filter(({ visit, milestones, broughtBy }) => {
    if (filters.statuses.length > 0 && !filters.statuses.includes(visit.status)) return false;
    if (filters.barberId && visit.barberId !== filters.barberId) return false;
    if (filters.from && localDay(visit.start) < filters.from) return false;
    if (filters.to && localDay(visit.start) > filters.to) return false;
    if (filters.milestonesOnly && milestones.length === 0) return false;
    if (filters.broughtOnly && !broughtBy) return false;
    if (!query) return true;
    return normalize(`${visit.service} ${nameOf(visit.barberId) ?? ""}`).includes(query);
  });
}

/** Agrupa por mes (`2026-11`) conservando el orden. */
export function groupByMonth(entries: readonly HistoryEntry[]): { month: string; entries: HistoryEntry[] }[] {
  const groups: { month: string; entries: HistoryEntry[] }[] = [];
  for (const entry of entries) {
    const month = entry.visit.start.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.entries.push(entry);
    else groups.push({ month, entries: [entry] });
  }
  return groups;
}

/** Cómo le va con un barbero: cuántas veces, cuántas lo pidió, desde cuándo, qué se hace y si le falla. */
export interface BarberStats {
  barberId: string;
  completed: number;
  /** Parte de sus visitas cobradas (0–1). */
  share: number;
  /** Visitas en que lo pidió por nombre y él lo atendió. */
  requested: number;
  /** Veces que lo pidió pero lo atendió otro. */
  covered: number;
  cancelled: number;
  noShow: number;
  firstAt: string | null;
  lastAt: string | null;
  spent: number;
  /** Servicios con él, del más pedido al menos. */
  services: { service: string; count: number }[];
  /** Si es el barbero de su visita cobrada más reciente. */
  isCurrent: boolean;
}

export function barberStatsOf(visits: readonly BookVisit[]): BarberStats[] {
  const completed = visits.filter((visit) => visit.status === "completed").sort((a, b) => time(a.start) - time(b.start));
  const currentId = completed[completed.length - 1]?.barberId ?? null;
  const ids = new Set(visits.flatMap((visit) => [visit.barberId, visit.requestedBarberId]).filter((id): id is string => Boolean(id)));
  const stats = [...ids].map((barberId): BarberStats => {
    const mine = completed.filter((visit) => visit.barberId === barberId);
    const services = new Map<string, number>();
    for (const visit of mine) services.set(visit.service, (services.get(visit.service) ?? 0) + 1);
    const isRequested = (visit: BookVisit) => visit.preference === "requested" && visit.requestedBarberId === barberId;
    return {
      barberId,
      completed: mine.length,
      share: completed.length === 0 ? 0 : mine.length / completed.length,
      requested: mine.filter((visit) => isRequested(visit)).length,
      covered: completed.filter((visit) => isRequested(visit) && visit.barberId !== barberId).length,
      cancelled: visits.filter((visit) => visit.status === "cancelled" && visit.barberId === barberId).length,
      noShow: visits.filter((visit) => visit.status === "noShow" && visit.barberId === barberId).length,
      firstAt: mine[0]?.start ?? null,
      lastAt: mine[mine.length - 1]?.start ?? null,
      spent: mine.reduce((sum, visit) => sum + visit.total, 0),
      services: [...services.entries()].map(([service, count]) => ({ service, count })).sort((a, b) => b.count - a.count),
      isCurrent: barberId === currentId,
    };
  });
  return stats.filter((stat) => stat.completed + stat.covered + stat.cancelled + stat.noShow > 0).sort((a, b) => b.completed - a.completed || (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));
}
