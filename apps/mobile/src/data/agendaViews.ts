import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { calendarAccess, scopeDay, waitlistInScope } from "@/features/calendar/calendarAccess";
import {
  calendarDaySchema,
  calendarMonthSchema,
  calendarRangeSchema,
  dayRhythmSchema,
  timeBlockSchema,
  waitlistEntrySchema,
  waitlistSchema,
  type CalendarDay,
  type CalendarMonth,
  type CalendarRange,
  type DayRhythm,
  type TimeBlock,
  type WaitlistEntry,
  type WaitlistInput,
} from "@/features/calendar/types";
import { absenceSchema, type Absence, type AbsenceInput } from "@/features/team/absenceTypes";

import { api } from "./api";
import { useBranchQueries, useBranchQuery } from "./branchQuery";
import { calendarKeys, useCalendarScope, useRefreshCalendar } from "./calendar";

/**
 * Lo que piden las demás vistas de la agenda: semana, mes, búsqueda, lista de espera, ausencias y bloqueos. El mismo
 * contrato que la web. Con alcance propio (un barbero, o «Ver como» uno) todo se recorta a lo suyo.
 */
const HALF_HOUR = 30 * 60_000;
const HALF_MINUTE = 30_000;

/** Varios días a la vez, cada uno con su caché: la semana y la vista Día leen los mismos. */
export function useCalendarDays(dates: readonly string[]) {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useBranchQueries(useQueries({
    queries: dates.map((date) => ({
      queryKey: calendarKeys.day(scopeKey, branchId, date),
      enabled,
      queryFn: ({ signal }: { signal: AbortSignal }) => api.get<CalendarDay>("/calendar/day", { query: { branchId, date }, schema: calendarDaySchema, signal }),
      select: (day: CalendarDay) => scopeDay(day, ownBarberId),
    })),
  }));
}

/** Cuánto está reservado cada día del mes («2026-12»), de un barbero o de todo el equipo. */
export function useCalendarMonth(month: string, barberId: string | null) {
  const { scopeKey, branchId, enabled } = useCalendarScope();
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.month(scopeKey, branchId, month, barberId),
    enabled,
    queryFn: ({ signal }) => api.get<CalendarMonth>("/calendar/month", { query: { branchId, month, ...(barberId ? { barberId } : {}) }, schema: calendarMonthSchema, signal }),
  }));
}

/** Cuántas citas suele tener cada día de la semana. Sale de semanas de historia: no se pide a cada rato. */
export function useDayRhythm() {
  const { scopeKey, branchId, enabled } = useCalendarScope();
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.rhythm(scopeKey, branchId),
    enabled,
    staleTime: HALF_HOUR,
    queryFn: ({ signal }) => api.get<DayRhythm>("/calendar/rhythm", { query: { branchId }, schema: dayRhythmSchema, signal }),
  }));
}

/** Las citas entre dos fechas, para buscar. */
export function useCalendarRange(from: string, to: string) {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.range(scopeKey, branchId, from, to),
    enabled,
    staleTime: HALF_MINUTE,
    queryFn: ({ signal }) => api.get<CalendarRange>("/calendar/appointments", { query: { branchId, from, to }, schema: calendarRangeSchema, signal }),
    select: ({ items }) => (ownBarberId ? items.filter((item) => item.barberId === ownBarberId) : items),
  }));
}

const blockListSchema = z.object({ items: z.array(timeBlockSchema) });

/** Todos los bloqueos de la sucursal, también los que faltan por aprobar. */
export function useCalendarBlocks() {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.blocks(scopeKey, branchId),
    enabled,
    queryFn: ({ signal }) => api.get<{ items: TimeBlock[] }>("/calendar/blocks", { query: { branchId }, schema: blockListSchema, signal }),
    select: ({ items }) => (ownBarberId ? items.filter((block) => block.barberId === ownBarberId) : items),
  }));
}

export function useApproveBlock() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: (id: string) => api.post<TimeBlock>(`/blocks/${encodeURIComponent(id)}/approve`, {}, { schema: timeBlockSchema }),
    onSuccess: () => refresh(),
  });
}

/** Quién espera un hueco. El barbero ve a quien lo pidió y a quien le sirve cualquiera. */
export function useWaitlist() {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.waitlist(scopeKey, branchId),
    enabled,
    queryFn: ({ signal }) => api.get<{ items: WaitlistEntry[] }>("/waitlist", { query: { branchId }, schema: waitlistSchema, signal }),
    select: ({ items }) => items.filter((entry) => waitlistInScope(entry, ownBarberId)),
  }));
}

function useRefreshWaitlist() {
  const queryClient = useQueryClient();
  const { scopeKey, branchId } = useCalendarScope();
  return () => void queryClient.invalidateQueries({ queryKey: calendarKeys.waitlist(scopeKey, branchId) });
}

export function useAddToWaitlist() {
  const refresh = useRefreshWaitlist();
  const { branchId } = useCalendarScope();
  return useMutation({
    mutationFn: (input: Omit<WaitlistInput, "branchId">) => api.post<WaitlistEntry>("/waitlist", { ...input, branchId }, { schema: waitlistEntrySchema }),
    onSuccess: refresh,
  });
}

export function useRemoveFromWaitlist() {
  const refresh = useRefreshWaitlist();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/waitlist/${encodeURIComponent(id)}`),
    onSuccess: refresh,
  });
}

/** La cita se cancela y la persona vuelve a esperar, en una sola operación. */
export function useReturnToWaitlist() {
  const refresh = useRefreshWaitlist();
  const refreshCalendar = useRefreshCalendar();
  return useMutation({
    mutationFn: (appointmentId: string) => api.post<WaitlistEntry>(`/appointments/${encodeURIComponent(appointmentId)}/waitlist`, {}, { schema: waitlistEntrySchema, idempotent: true }),
    onSuccess: () => {
      refresh();
      refreshCalendar();
    },
  });
}

const absenceListSchema = z.object({ items: z.array(absenceSchema) });

/** Vacaciones, incapacidades y permisos del equipo. El barbero ve los suyos. */
export function useAbsences(isNeeded = true) {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.absences(scopeKey, branchId),
    enabled: enabled && isNeeded,
    queryFn: ({ signal }) => api.get<{ items: Absence[] }>("/team/absences", { query: { branchId }, schema: absenceListSchema, signal }),
    select: ({ items }) => (ownBarberId ? items.filter((item) => item.memberId === ownBarberId) : items),
  }));
}

export function useRequestAbsence() {
  const refresh = useRefreshCalendar();
  const { branchId } = useCalendarScope();
  return useMutation({
    mutationFn: (input: Omit<AbsenceInput, "branchId">) => api.post<Absence>("/team/absences", { ...input, branchId }, { schema: absenceSchema }),
    onSuccess: () => refresh(),
  });
}

/** Aprobar bloquea su agenda esos días: por eso se refresca entera. */
export function useDecideAbsence() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: ({ id, decision, reason }: { id: string; decision: "approve" | "reject"; reason?: string }) =>
      api.post<Absence>(`/team/absences/${encodeURIComponent(id)}/${decision}`, { reason }, { schema: absenceSchema }),
    onSuccess: () => refresh(),
  });
}
