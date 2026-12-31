import { addDays, format, parseISO } from "date-fns";
import type { Absence, AbsenceKind } from "@/features/team/workforce";
import type { TimeBlock } from "../types";
import { ABSENCE_BLOCK_PREFIX } from "./timeOffModel";

/**
 * La lista de «Ausencias y bloqueos» sin interfaz: junta las dos cosas en un
 * mismo tipo de fila, por fecha, y la filtra por estado, tipo, barbero, cuándo
 * y si hay citas que mover.
 */

export type TimeOffKindFilter = AbsenceKind | "block";
export type TimeOffStatusTab = "pending" | "approved" | "all";
export type TimeOffWhen = "week" | "month" | "later";
export type TimeOffBooked = "with" | "without";

export interface TimeOffFilters {
  kind: TimeOffKindFilter | null;
  barberId: string | null;
  when: TimeOffWhen | null;
  booked: TimeOffBooked | null;
}

export const NO_FILTERS: TimeOffFilters = { kind: null, barberId: null, when: null, booked: null };
export const TIME_OFF_FILTER_KINDS: readonly TimeOffKindFilter[] = ["vacation", "sick", "personal", "block"];

interface RowBase {
  id: string;
  barberId: string;
  kind: TimeOffKindFilter;
  status: "pending" | "approved";
  startDate: string;
  endDate: string;
}
export type TimeOffRow = (RowBase & { type: "absence"; absence: Absence }) | (RowBase & { type: "block"; block: TimeBlock });

const WEEK_DAYS = 7;
const MONTH_DAYS = 30;

/** Lo que sigue vigente (ni rechazado ni pasado), lo más próximo primero. El bloqueo que deja una ausencia aprobada no se repite. */
export function timeOffRows(absences: readonly Absence[], blocks: readonly TimeBlock[], today: string): TimeOffRow[] {
  const rows: TimeOffRow[] = [
    ...absences.flatMap((absence): TimeOffRow[] => (absence.status === "rejected" ? [] : [{ type: "absence", id: absence.id, barberId: absence.memberId, kind: absence.kind, status: absence.status, startDate: absence.startDate, endDate: absence.endDate, absence }])),
    ...blocks
      .filter((block) => !block.id.startsWith(ABSENCE_BLOCK_PREFIX))
      .map((block): TimeOffRow => ({ type: "block", id: block.id, barberId: block.barberId, kind: "block", status: block.status === "pending" ? "pending" : "approved", startDate: block.startDate, endDate: block.endDate, block })),
  ];
  return rows.filter((row) => row.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
}

function matchesWhen(row: RowBase, when: TimeOffWhen, today: string): boolean {
  const lastDay = (days: number) => format(addDays(parseISO(today), days - 1), "yyyy-MM-dd");
  if (when === "later") return row.startDate > lastDay(MONTH_DAYS);
  return row.startDate <= lastDay(when === "week" ? WEEK_DAYS : MONTH_DAYS);
}

/** Un bloqueo no dice qué citas pisa: al filtrar por citas solo quedan las ausencias, en vez de darlo por libre. */
const matchesBooked = (row: TimeOffRow, booked: TimeOffBooked): boolean => row.type === "absence" && row.absence.affected.length > 0 === (booked === "with");

export function filterTimeOff(rows: readonly TimeOffRow[], filters: TimeOffFilters, today: string): TimeOffRow[] {
  return rows.filter(
    (row) =>
      (!filters.kind || row.kind === filters.kind) &&
      (!filters.barberId || row.barberId === filters.barberId) &&
      (!filters.when || matchesWhen(row, filters.when, today)) &&
      (!filters.booked || matchesBooked(row, filters.booked))
  );
}

export const countFilters = (filters: TimeOffFilters): number => Object.values(filters).filter((value) => value !== null).length;
