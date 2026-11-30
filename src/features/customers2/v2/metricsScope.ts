import * as React from "react";
import { useBranches } from "@/features/branches";
import type { BookDetail, BookVisit } from "../types";
import type { VisitFilters } from "../visitStats";

/** ¿Hay algo filtrado (periodo, barbero, sede o servicios)? Sin nada, la pestaña mira toda su historia tal cual. */
export const isScoped = (filters: VisitFilters): boolean => Boolean(filters.range.from || filters.range.to || filters.barberId || filters.branchId || filters.services.length > 0);

/**
 * La ficha vista solo con las visitas filtradas: sus cifras de siempre (lo que lleva, cuántas vino, canceló o faltó)
 * pasan a contar solo esas, para que cada tarjeta de Métricas diga lo mismo que el filtro.
 */
export function scopeDetail(detail: BookDetail, visits: readonly BookVisit[], now: Date): BookDetail {
  const past = visits.filter((visit) => new Date(visit.start) <= now);
  const completed = past.filter((visit) => visit.status === "completed");
  const count = (status: BookVisit["status"]) => past.filter((visit) => visit.status === status).length;
  const ltv = Math.round(completed.reduce((sum, visit) => sum + visit.total, 0) * 100) / 100;
  return {
    ...detail,
    visits: [...visits],
    item: { ...detail.item, ltv, state: { ...detail.item.state, completedVisits: completed.length, cancellations: count("cancelled"), noShows: count("noShow") } },
  };
}

/** Las sedes donde ha ido, con su nombre, en el orden de la barbería. */
export function useVisitBranches(visits: readonly BookVisit[]): { value: string; label: string }[] {
  const branches = useBranches();
  return React.useMemo(() => {
    const ids = new Set(visits.map((visit) => visit.branchId).filter((id): id is string => Boolean(id)));
    return branches.filter((branch) => ids.has(branch.id)).map((branch) => ({ value: branch.id, label: branch.name }));
  }, [branches, visits]);
}
