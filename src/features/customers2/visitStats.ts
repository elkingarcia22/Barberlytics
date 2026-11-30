import type { BookVisit } from "./types";

/**
 * Las cifras de la pestaña «Visitas» de la ficha: lo que dicen sus visitas cobradas en conjunto —cuánto deja, cuándo
 * viene, qué pide, cómo reserva y cómo paga— dentro de un periodo y, si se quiere, de un barbero o unos servicios.
 * El historial visita a visita vive en Recorrido; aquí solo agregados. Todo es puro: la pantalla filtra y pinta.
 */

/**
 * El periodo de la pestaña: un rango de fechas con sus dos extremos opcionales. Sin `from` arranca en su primera visita;
 * sin `to` llega hasta hoy (y deja entrar lo agendado a futuro).
 */
export interface VisitPeriod {
  from: Date | null;
  to: Date | null;
}

/** Toda su historia, sin cortes. */
export const ALL_TIME: VisitPeriod = { from: null, to: null };

/** Cuántos meses mira la pestaña al abrirse (el mes en curso cuenta). */
const DEFAULT_MONTHS = 12;

/** Los últimos doce meses, del primer día del mes de hace once hasta hoy. */
export function defaultPeriod(now: Date): VisitPeriod {
  return { from: new Date(now.getFullYear(), now.getMonth() - DEFAULT_MONTHS + 1, 1), to: null };
}

export interface VisitFilters {
  range: VisitPeriod;
  barberId: string | null;
  /** La sede donde fue la visita; `null`, todas. */
  branchId: string | null;
  services: readonly string[];
}

export function defaultVisitFilters(now: Date): VisitFilters {
  return { range: defaultPeriod(now), barberId: null, branchId: null, services: [] };
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const endOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

/** ¿La fecha cae dentro del periodo (los dos extremos cuentan el día entero)? */
export function inPeriod(date: Date, period: VisitPeriod): boolean {
  if (period.from && date < startOfDay(period.from)) return false;
  if (period.to && date > endOfDay(period.to)) return false;
  return true;
}

/**
 * Las visitas de cualquier estado que caen en el periodo (desde su inicio; las agendadas a futuro entran), con el
 * barbero y los servicios elegidos: lo que ven el historial y los barberos.
 */
export function scopeVisits(visits: readonly BookVisit[], filters: VisitFilters): BookVisit[] {
  return visits.filter((visit) => {
    if (!inPeriod(new Date(visit.start), filters.range)) return false;
    if (filters.barberId && visit.barberId !== filters.barberId) return false;
    if (filters.branchId && visit.branchId !== filters.branchId) return false;
    if (filters.services.length > 0 && !filters.services.includes(visit.service)) return false;
    return true;
  });
}

/** Las visitas cobradas (ya pasadas) del periodo, con el barbero y los servicios elegidos: lo que suman las cifras. */
export function filterVisits(visits: readonly BookVisit[], filters: VisitFilters, now: Date): BookVisit[] {
  return scopeVisits(visits, filters).filter((visit) => visit.status === "completed" && new Date(visit.start) <= now);
}

const monthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** Mes a mes del periodo (sin meses vacíos al principio con «todo»): cuántas visitas y cuánto dejó. */
export function monthlyOf(visits: readonly BookVisit[], range: VisitPeriod, now: Date): { month: string; visits: number; total: number }[] {
  const earliest = visits.reduce<Date | null>((min, visit) => {
    const start = new Date(visit.start);
    return !min || start < min ? start : min;
  }, null);
  const end = range.to && range.to < now ? range.to : now;
  const from = range.from ? new Date(range.from.getFullYear(), range.from.getMonth(), 1) : (earliest ? new Date(earliest.getFullYear(), earliest.getMonth(), 1) : new Date(now.getFullYear(), now.getMonth(), 1));
  const months: { month: string; visits: number; total: number }[] = [];
  for (let cursor = new Date(from); cursor <= end; cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)) {
    months.push({ month: monthKey(cursor), visits: 0, total: 0 });
  }
  const byMonth = new Map(months.map((row) => [row.month, row]));
  for (const visit of visits) {
    const row = byMonth.get(monthKey(new Date(visit.start)));
    if (!row) continue;
    row.visits += 1;
    row.total += visit.total;
  }
  return months;
}

/** Las franjas del día para «Cuándo viene». */
export const DAY_SLOTS = ["morning", "noon", "afternoon", "evening"] as const;
export type DaySlot = (typeof DAY_SLOTS)[number];

export function slotOf(hour: number): DaySlot {
  if (hour < 11) return "morning";
  if (hour < 14) return "noon";
  if (hour < 17) return "afternoon";
  return "evening";
}

/** Lunes primero: 0 = lunes … 6 = domingo. */
export const weekdayOf = (date: Date): number => (date.getDay() + 6) % 7;

/** Cuántas visitas por día de la semana y franja: la grilla del mapa de calor. */
export function weekGridOf(visits: readonly BookVisit[]): { weekday: number; slot: DaySlot; count: number }[] {
  const cells = new Map<string, number>();
  for (const visit of visits) {
    const start = new Date(visit.start);
    const key = `${weekdayOf(start)}-${slotOf(start.getHours())}`;
    cells.set(key, (cells.get(key) ?? 0) + 1);
  }
  return Array.from({ length: 7 }, (_, weekday) => DAY_SLOTS.map((slot) => ({ weekday, slot, count: cells.get(`${weekday}-${slot}`) ?? 0 }))).flat();
}

/** El día y la franja en que más viene, o `null` sin visitas. */
export function favoriteSlotOf(visits: readonly BookVisit[]): { weekday: number; slot: DaySlot; count: number } | null {
  const best = weekGridOf(visits).reduce<{ weekday: number; slot: DaySlot; count: number } | null>((top, cell) => (cell.count > (top?.count ?? 0) ? cell : top), null);
  return best && best.count > 0 ? best : null;
}

/** Lo de un servicio: cuántas veces, qué parte, cuánto dejó, el ticket, la última vez y con quién. */
export interface ServiceStats {
  service: string;
  count: number;
  share: number;
  total: number;
  avgTicket: number;
  lastAt: string;
  barbers: { barberId: string; count: number }[];
}

export function serviceStatsOf(visits: readonly BookVisit[]): ServiceStats[] {
  const groups = new Map<string, BookVisit[]>();
  for (const visit of visits) groups.set(visit.service, [...(groups.get(visit.service) ?? []), visit]);
  return [...groups.entries()]
    .map(([service, list]) => {
      const total = list.reduce((sum, visit) => sum + visit.total, 0);
      const barbers = new Map<string, number>();
      for (const visit of list) if (visit.barberId) barbers.set(visit.barberId, (barbers.get(visit.barberId) ?? 0) + 1);
      return {
        service,
        count: list.length,
        share: visits.length === 0 ? 0 : list.length / visits.length,
        total,
        avgTicket: list.length === 0 ? 0 : Math.round(total / list.length),
        lastAt: list.reduce((last, visit) => (visit.start > last ? visit.start : last), list[0].start),
        barbers: [...barbers.entries()].map(([barberId, count]) => ({ barberId, count })).sort((a, b) => b.count - a.count),
      };
    })
    .sort((a, b) => b.count - a.count || b.total - a.total);
}

/** Las cifras de arriba: cuántas visitas, cuánto dejó, el ticket (con su mínimo y máximo) y qué parte reservó en línea. */
export interface VisitTotals {
  visits: number;
  total: number;
  avgTicket: number | null;
  minTicket: number | null;
  maxTicket: number | null;
  /** Lo que deja en promedio por mes del periodo. */
  perMonth: number;
  onlineShare: number;
}

export function totalsOf(visits: readonly BookVisit[], months: number): VisitTotals {
  const total = visits.reduce((sum, visit) => sum + visit.total, 0);
  const tickets = visits.map((visit) => visit.total);
  return {
    visits: visits.length,
    total,
    avgTicket: visits.length === 0 ? null : Math.round(total / visits.length),
    minTicket: tickets.length === 0 ? null : Math.min(...tickets),
    maxTicket: tickets.length === 0 ? null : Math.max(...tickets),
    perMonth: months === 0 ? 0 : Math.round(total / months),
    onlineShare: visits.length === 0 ? 0 : Math.round((visits.filter((visit) => visit.source === "online").length / visits.length) * 100),
  };
}

/** Cuántas visitas por valor de una clave (cómo reservó, cómo pagó), sin las vacías. */
export function countBy<K extends string>(visits: readonly BookVisit[], keyOf: (visit: BookVisit) => K | null): { id: K; count: number }[] {
  const counts = new Map<K, number>();
  for (const visit of visits) {
    const key = keyOf(visit);
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count);
}
