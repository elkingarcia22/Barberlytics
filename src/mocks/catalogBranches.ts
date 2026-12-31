import { db } from "./db";
import { sessionOf } from "./session";

/**
 * En qué sucursales queda activo un servicio o producto al guardarlo. El dueño decide en todas; los
 * demás, solo en las de su ficha de equipo: tocar otra se rechaza en vez de ignorarse, y las que no
 * se tocan quedan como estaban.
 */
export type ChangedBranches = { ok: true; ids: string[] } | { ok: false; message: string };

function managedBranchIds(request: Request): string[] {
  const session = sessionOf(request);
  if (!session) return [];
  if (session.teamRole === "owner") return db.settings.lists.branches.map((branch) => branch.id);
  return db.team.members.find((member) => member.id === session.memberId)?.branchIds ?? [];
}

export function changedBranches(request: Request, current: readonly string[], requested: unknown): ChangedBranches {
  if (!Array.isArray(requested)) return { ok: true, ids: [...current] };
  const next = [...new Set(requested.filter((id): id is string => typeof id === "string"))];
  const changed = [...next.filter((id) => !current.includes(id)), ...current.filter((id) => !next.includes(id))];
  const managed = new Set(managedBranchIds(request));
  if (changed.some((id) => !managed.has(id))) return { ok: false, message: "Solo puedes cambiar las sucursales que manejas." };
  return { ok: true, ids: next };
}
