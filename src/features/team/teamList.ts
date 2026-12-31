import type { TeamMember as TeamHomeMember, TeamRoleId } from "./teamHome";
import { attendsChair, type Level, type TeamMember } from "./types";

/**
 * La lista de Equipo sin pantalla: qué se le suma a cada fila desde su ficha (nivel, celular, cuenta),
 * cómo se filtra por nivel y cómo se ordena.
 */

/** Los barberos que todavía no tienen nivel, como una opción más del filtro. */
export const NO_LEVEL = "none";

export interface TeamListRow extends TeamHomeMember {
  phone: string;
  /** El nivel de quien atiende, `NO_LEVEL` si no le han puesto uno y `null` en quien no atiende. */
  level: string | null;
  /** La cuenta donde se le paga, enmascarada («•••• 8901»); `null` en quien no alquila su silla. */
  account: string | null;
}

/** Suma a cada persona lo que solo está en su ficha. Sin ficha todavía, la fila sale con lo que hay. */
export function teamListRows(rows: readonly TeamHomeMember[], members: readonly TeamMember[]): readonly TeamListRow[] {
  const byId = new Map(members.map((member) => [member.id, member] as const));
  return rows.map((row) => {
    const member = byId.get(row.id);
    return {
      ...row,
      phone: member?.phone ?? "",
      level: member && attendsChair(member) ? (member.levelId ?? NO_LEVEL) : null,
      account: row.role === "barbero-renta" ? (member?.payments?.accountNumber ?? "") : null,
    };
  });
}

/** Cuántas personas hay en cada nivel, para decirlo junto a cada opción del filtro. */
export function countByLevel(rows: readonly TeamListRow[]): ReadonlyMap<string, number> {
  return rows.reduce((counts, row) => (row.level === null ? counts : new Map(counts).set(row.level, (counts.get(row.level) ?? 0) + 1)), new Map<string, number>());
}

export type TeamSortKey = "person" | "role" | "level" | "branch" | "email" | "phone" | "chair" | "agenda" | "services" | "revenue" | "payout" | "status" | "lastActive";
export interface TeamSort {
  key: TeamSortKey;
  dir: "asc" | "desc";
}

/** Las cifras empiezan por la más alta; los textos, por la A. */
const DESC_FIRST: ReadonlySet<TeamSortKey> = new Set(["agenda", "services", "revenue", "payout", "lastActive"]);

/** El clic en una columna: la primera vez, su dirección natural; en la misma, la invierte. */
export function nextTeamSort(current: TeamSort | null, key: TeamSortKey): TeamSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: DESC_FIRST.has(key) ? "desc" : "asc" };
}

const STATUS_ORDER: Readonly<Record<TeamHomeMember["status"], number>> = { active: 0, invited: 1, inactive: 2 };
const ROLE_ORDER: Readonly<Record<TeamRoleId, number>> = { owner: 0, admin: 1, recepcion: 2, "barbero-comision": 3, "barbero-renta": 4 };

export interface TeamSortContext {
  levels: readonly Level[];
  branchName: (id: string) => string;
}

/** El valor por el que ordena cada columna; `null` (no aplica o no hay dato) queda siempre al final. */
function sortValue(row: TeamListRow, key: TeamSortKey, { levels, branchName }: TeamSortContext): string | number | null {
  switch (key) {
    case "person":
      return row.name;
    case "role":
      return ROLE_ORDER[row.role];
    case "level": {
      const index = levels.findIndex((level) => level.id === row.level);
      return index < 0 ? null : index;
    }
    case "branch":
      return branchName(row.branchId);
    case "email":
      return row.email || null;
    case "phone":
      return row.phone || null;
    case "chair":
      return row.chair;
    case "agenda":
      return row.occupancy;
    case "services":
      return row.services;
    case "revenue":
      return row.revenue;
    case "payout":
      return row.payout;
    case "status":
      return STATUS_ORDER[row.status];
    case "lastActive":
      return row.lastActiveOffset;
  }
}

/** Sin mayúsculas ni tildes: «Álvaro» va junto a «alberto». */
const compareText = (a: string, b: string): number => a.localeCompare(b, "es", { sensitivity: "base", numeric: true });

/** Sin columna elegida: activos primero, luego invitados e inactivos, y por nombre dentro de cada grupo. */
export function sortTeam(rows: readonly TeamListRow[], sort: TeamSort | null, context: TeamSortContext): readonly TeamListRow[] {
  const { key, dir } = sort ?? { key: "status", dir: "asc" };
  const sign = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = sortValue(a, key, context);
    const right = sortValue(b, key, context);
    if (left === null || right === null) return left === right ? compareText(a.name, b.name) : left === null ? 1 : -1;
    const order = typeof left === "number" && typeof right === "number" ? left - right : compareText(String(left), String(right));
    return order * sign || compareText(a.name, b.name);
  });
}
