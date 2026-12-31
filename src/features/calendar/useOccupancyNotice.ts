import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { toast } from "sonner";
import type { CalendarDay } from "./types";

const STORAGE_KEY = "thema.calendar.occupancyNotice.v1";
/** Las últimas fechas avisadas; las viejas se olvidan. */
const KEEP = 60;

function seenDays(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function markSeen(key: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...seenDays(), key].slice(-KEEP)));
  } catch {
    // Sin almacenamiento (modo privado) el aviso vuelve a salir al recargar: molesta, no rompe.
  }
}

/**
 * El día pasó el tope de ocupación de «precio por alta demanda»: se dice una sola vez por fecha y
 * sucursal, y solo de hoy en adelante. Lo decide el servidor (`day.occupancy.high`).
 */
export function useOccupancyNotice(branchId: string, day: CalendarDay | undefined, todayKey: string, enabled: boolean): void {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const occupancy = day?.occupancy;
  const date = day?.date;
  React.useEffect(() => {
    if (!enabled || !occupancy?.high || !date || date < todayKey) return;
    const key = `${branchId}:${date}`;
    if (seenDays().includes(key)) return;
    markSeen(key);
    const percent = (value: number) => formatNumber(Math.round(value * 100));
    toast.info(t("calendar.occupancy.title", { percent: percent(occupancy.level) }), { description: t("calendar.occupancy.hint", { percent: percent(occupancy.threshold) }) });
  }, [branchId, date, enabled, formatNumber, occupancy, t, todayKey]);
}
