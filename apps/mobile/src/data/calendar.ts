import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { z } from "zod";

import { calendarAccess, scopeDay } from "@/features/calendar/calendarAccess";
import {
  appointmentSchema,
  calendarDaySchema,
  catalogSchema,
  timeBlockSchema,
  type Appointment,
  type AppointmentInput,
  type AppointmentPatch,
  type BlockInput,
  type CalendarCatalog,
  type CalendarDay,
  type CheckoutInput,
  type TimeBlock,
} from "@/features/calendar/types";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";

/**
 * La agenda en la app, con el contrato de la web (`docs/API_CONTRACT.md`, «Calendario»). Las claves llevan de quién son
 * los datos y la sucursal: cambiar de rol o de sucursal no enseña la agenda de otra.
 */
const keys = {
  all: (scope: string) => ["calendar", scope] as const,
  catalog: (scope: string, branch: string) => ["calendar", scope, branch, "catalog"] as const,
  days: (scope: string, branch: string) => ["calendar", scope, branch, "day"] as const,
  day: (scope: string, branch: string, date: string) => ["calendar", scope, branch, "day", date] as const,
  moved: (scope: string, id: string) => ["calendar", scope, "moved", id] as const,
};

export const dayKey = (date: Date): string => format(date, "yyyy-MM-dd");

function useCalendarScope() {
  const { status, scopeKey, branch, access } = useSession();
  return { scopeKey, branchId: branch?.id ?? "", enabled: status === "authenticated" && Boolean(branch), access };
}

/** Barberos, clientes, servicios y productos de la sucursal. */
export function useCalendarCatalog() {
  const { scopeKey, branchId, enabled } = useCalendarScope();
  return useQuery({
    queryKey: keys.catalog(scopeKey, branchId),
    enabled,
    queryFn: ({ signal }) => api.get<CalendarCatalog>("/calendar/catalog", { query: { branchId }, schema: catalogSchema, signal }),
  });
}

/** Las citas y los bloqueos de un día («2026-12-22»). Al barbero, solo los suyos. */
export function useCalendarDay(date: string) {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useQuery({
    queryKey: keys.day(scopeKey, branchId, date),
    enabled,
    queryFn: ({ signal }) => api.get<CalendarDay>("/calendar/day", { query: { branchId, date }, schema: calendarDaySchema, signal }),
    // El servidor ya recorta al barbero; «Ver como» no cambia la sesión, así que ahí se recorta en la app.
    select: (day) => scopeDay(day, ownBarberId),
  });
}

/** La última versión de una cita que se cambió en esta sesión: dice a qué día se fue. */
export function useMovedAppointment(id: string): Appointment | undefined {
  const { scopeKey } = useSession();
  const { data } = useQuery<Appointment>({ queryKey: keys.moved(scopeKey, id), enabled: false, queryFn: () => Promise.reject(new Error("Solo se lee de la caché")) });
  return data;
}

/** Una cita cambia la agenda, la ficha del cliente y la caja: las tres se piden de nuevo. */
export function useRefreshCalendar() {
  const queryClient = useQueryClient();
  const { scopeKey, branch } = useSession();
  return (appointment?: Appointment) => {
    if (appointment) {
      queryClient.setQueryData(keys.moved(scopeKey, appointment.id), appointment);
      // En su día se ve ya, sin esperar a pedirlo otra vez.
      queryClient.setQueriesData<CalendarDay>({ queryKey: keys.days(scopeKey, branch?.id ?? "") }, (day) => day && placeInDay(day, appointment));
    }
    void queryClient.invalidateQueries({ queryKey: keys.days(scopeKey, branch?.id ?? "") });
    void queryClient.invalidateQueries({ queryKey: ["customers", scopeKey] });
    void queryClient.invalidateQueries({ queryKey: ["register", scopeKey] });
  };
}

/** El día con esa cita puesta al día: entra si es de hoy, sale si se fue a otro. */
export function placeInDay(day: CalendarDay, appointment: Appointment): CalendarDay {
  const others = day.appointments.filter((item) => item.id !== appointment.id);
  const isHere = appointment.start.slice(0, 10) === day.date;
  if (!isHere && others.length === day.appointments.length) return day;
  return { ...day, appointments: isHere ? [...others, appointment] : others };
}

export function useCreateAppointment() {
  const refresh = useRefreshCalendar();
  const { branch } = useSession();
  return useMutation({
    mutationFn: (input: AppointmentInput) => api.post<Appointment>("/appointments", { ...input, branchId: branch?.id }, { schema: appointmentSchema, idempotent: true }),
    onSuccess: refresh,
  });
}

export function useUpdateAppointment() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: AppointmentPatch }) => api.patch<Appointment>(`/appointments/${encodeURIComponent(id)}`, patch, { schema: appointmentSchema }),
    onSuccess: refresh,
  });
}

export function useCheckout() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CheckoutInput }) => api.post<Appointment>(`/appointments/${encodeURIComponent(id)}/checkout`, input, { schema: appointmentSchema, idempotent: true }),
    onSuccess: refresh,
  });
}

export function useCreateBlock() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: (input: BlockInput) => api.post<TimeBlock>("/blocks", input, { schema: timeBlockSchema }),
    onSuccess: () => refresh(),
  });
}

export function useRemoveBlock() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/blocks/${encodeURIComponent(id)}`),
    onSuccess: () => refresh(),
  });
}

/** De Configuración, lo que la caja necesita. El contrato entero está en `settingsTypes` de la web. */
const tipsSchema = z.object({ options: z.array(z.object({ id: z.string(), type: z.enum(["percent", "amount"]), value: z.number() })) });
const cardFeeSchema = z.object({ enabled: z.boolean(), name: z.string(), rate: z.number(), type: z.enum(["percent", "amount"]) });
export type CardFee = z.infer<typeof cardFeeSchema>;

/** Las propinas que se ofrecen y el recargo por pagar con tarjeta. */
export function useCheckoutSettings() {
  const { scopeKey, enabled } = useCalendarScope();
  const tips = useQuery({
    queryKey: ["settings", scopeKey, "tips"],
    enabled,
    queryFn: ({ signal }) => api.get<z.infer<typeof tipsSchema>>("/settings/tips", { schema: tipsSchema, signal }),
  });
  const cardFee = useQuery({
    queryKey: ["settings", scopeKey, "cardFee"],
    enabled,
    queryFn: ({ signal }) => api.get<CardFee>("/settings/cardFee", { schema: cardFeeSchema, signal }),
  });
  return { tips, cardFee };
}
