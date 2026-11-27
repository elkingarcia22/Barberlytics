import * as React from "react";
import type { BookDetail } from "../types";
import { ALL_TIME, monthlyOf } from "../visitStats";

const DAY_MS = 86_400_000;
/** Cuántas visitas recientes dibuja la línea de antelación. */
const LEAD_POINTS = 12;

/** Las dos líneas de las cifras de toda la vida: cómo creció lo que lleva (o sus visitas) y la antelación de sus reservas. */
export function useSummarySeries(detail: BookDetail, now: Date, showMoney: boolean): { growth: { label: string; value: number }[]; lead: { label: string; value: number }[] } {
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  // Cómo fue creciendo: lo acumulado mes a mes desde su primera visita.
  const growth = React.useMemo(
    () =>
      monthlyOf(completed, ALL_TIME, now).reduce<{ label: string; value: number }[]>((points, row) => {
        const before = points[points.length - 1]?.value ?? 0;
        return [...points, { label: row.month, value: before + (showMoney ? row.total : row.visits) }];
      }, []),
    [completed, now, showMoney]
  );
  // Con cuántos días de antelación reservó cada una de sus últimas visitas (sin las de sin cita).
  const lead = React.useMemo(
    () =>
      completed
        .filter((visit) => !visit.walkIn)
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(-LEAD_POINTS)
        .map((visit) => ({ label: visit.start, value: Math.max(0, Math.round((new Date(visit.start).getTime() - new Date(visit.bookedAt).getTime()) / DAY_MS)) })),
    [completed]
  );
  return { growth, lead };
}

