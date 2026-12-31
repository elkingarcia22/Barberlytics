import * as React from "react";
import type { Company } from "@/components/app-shell";
import { useAccess } from "@/features/access";
import { useBranches } from "@/features/branches";
import { useMemberQuery } from "@/features/team/queries";

/**
 * Las sucursales que maneja quien mira: todas para el dueño y, para los demás, las de su ficha de
 * equipo. Mientras su ficha responde no se supone nada: lista vacía.
 */
export function useManagedBranches(): readonly Company[] {
  const { role, member } = useAccess();
  const branches = useBranches();
  const isOwner = role === "owner";
  const own = useMemberQuery(isOwner ? null : (member?.id ?? null)).data?.branchIds;
  return React.useMemo(() => (isOwner ? branches : branches.filter((branch) => own?.includes(branch.id))), [branches, isOwner, own]);
}
