import * as React from "react";
import type { BookDetail } from "../types";

const DAY_MS = 86_400_000;
/** Cuántas visitas recientes dibuja la línea de antelación. */
const LEAD_POINTS = 12;

/** La línea de antelación: con cuántos días reservó cada una de sus últimas visitas (sin las de sin cita). */
export function useLeadSeries(detail: BookDetail, now: Date): { label: string; value: number }[] {
  return React.useMemo(
    () =>
      detail.visits
        .filter((visit) => visit.status === "completed" && new Date(visit.start) <= now && !visit.walkIn)
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(-LEAD_POINTS)
        .map((visit) => ({ label: visit.start, value: Math.max(0, Math.round((new Date(visit.start).getTime() - new Date(visit.bookedAt).getTime()) / DAY_MS)) })),
    [detail.visits, now]
  );
}
