import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { z } from "zod";

import { calendarAccess, scopeDay } from "@/features/calendar/calendarAccess";
import type { AgendaResource } from "@/features/calendar/resourceModel";
import {
  appointmentSchema,
  calendarDaySchema,
  catalogSchema,
  timeBlockSchema,
  type Appointment,
  type AppointmentInput,
  type AppointmentPatch,
  type BlockInput,
  type BlockOccurrence,
  type CalendarCatalog,
  type CalendarDay,
  type CheckoutInput,
  type TimeBlock,
} from "@/features/calendar/types";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/**
 * La agenda en la app, con el contrato de la web (`docs/API_CONTRACT.md`, «Calendario»). Las claves llevan de quién son
 * los datos y la sucursal: cambiar de rol o de sucursal no enseña la agenda de otra.
 */
export const calendarKeys = {
  all: (scope: string) => ["calendar", scope] as const,
  branch: (scope: string, branch: string) => ["calendar", scope, branch] as const,
  catalog: (scope: string, branch: string) => ["calendar", scope, branch, "catalog"] as const,
  days: (scope: string, branch: string) => ["calendar", scope, branch, "day"] as const,
  day: (scope: string, branch: string, date: string) => ["calendar", scope, branch, "day", date] as const,
  month: (scope: string, branch: string, month: string, barberId: string | null) => ["calendar", scope, branch, "month", month, barberId] as const,
  range: (scope: string, branch: string, from: string, to: string) => ["calendar", scope, branch, "range", from, to] as const,
  rhythm: (scope: string, branch: string) => ["calendar", scope, branch, "rhythm"] as const,
  blocks: (scope: string, branch: string) => ["calendar", scope, branch, "blocks"] as const,
  waitlist: (scope: string, branch: string) => ["calendar", scope, branch, "waitlist"] as const,
  absences: (scope: string, branch: string) => ["calendar", scope, branch, "absences"] as const,
  moved: (scope: string, id: string) => ["calendar", scope, "moved", id] as const,
};

export const dayKey = (date: Date): string => format(date, "yyyy-MM-dd");

export function useCalendarScope() {
  const { status, scopeKey, branch, access } = useSession();
  return { scopeKey, branchId: branch?.id ?? "", enabled: status === "authenticated" && Boolean(branch), access };
}

/** Barberos, clientes, servicios y productos de la sucursal. */
export function useCalendarCatalog() {
  const { scopeKey, branchId, enabled } = useCalendarScope();
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.catalog(scopeKey, branchId),
    enabled,
    queryFn: ({ signal }) => api.get<CalendarCatalog>("/calendar/catalog", { query: { branchId }, schema: catalogSchema, signal }),
  }));
}

/** De Servicios, lo que la agenda necesita de un recurso especial. El contrato entero está en `services/types` de la web. */
const resourcesSchema = z.object({ items: z.array(z.object({ id: z.string(), name: z.string(), units: z.number(), serviceIds: z.array(z.string()) })) });
const RESOURCES_STALE = 5 * 60_000;

/** Los recursos especiales del local (el vaporizador, un sillón de lavado): limitan las horas aunque el barbero esté libre. */
export function useAgendaResources() {
  const { scopeKey, enabled } = useCalendarScope();
  return useBranchQuery(useQuery({
    queryKey: ["services", scopeKey, "resources"],
    enabled,
    staleTime: RESOURCES_STALE,
    queryFn: ({ signal }) => api.get<{ items: AgendaResource[] }>("/service-resources", { schema: resourcesSchema, signal }),
    select: ({ items }) => items,
  }));
}

/** Las citas y los bloqueos de un día («2026-12-22»). Al barbero, solo los suyos. */
export function useCalendarDay(date: string) {
  const { scopeKey, branchId, enabled, access } = useCalendarScope();
  const { ownBarberId } = calendarAccess(access);
  return useBranchQuery(useQuery({
    queryKey: calendarKeys.day(scopeKey, branchId, date),
    enabled,
    queryFn: ({ signal }) => api.get<CalendarDay>("/calendar/day", { query: { branchId, date }, schema: calendarDaySchema, signal }),
    // El servidor ya recorta al barbero; «Ver como» no cambia la sesión, así que ahí se recorta en la app.
    select: (day) => scopeDay(day, ownBarberId),
  }));
}

/** La última versión de una cita que se cambió en esta sesión: dice a qué día se fue. */
export function useMovedAppointment(id: string): Appointment | undefined {
  const { scopeKey } = useSession();
  const { data } = useQuery<Appointment>({ queryKey: calendarKeys.moved(scopeKey, id), enabled: false, queryFn: () => Promise.reject(new Error("Solo se lee de la caché")) });
  return data;
}

/** Lo que no cambia al mover una cita. */
const SETTLED: ReadonlySet<string> = new Set(["catalog", "rhythm", "waitlist"]);

/** Una cita cambia la agenda, la ficha del cliente y la caja: las tres se piden de nuevo. */
export function useRefreshCalendar() {
  const queryClient = useQueryClient();
  const { scopeKey, branch } = useSession();
  return (appointment?: Appointment) => {
    if (appointment) {
      queryClient.setQueryData(calendarKeys.moved(scopeKey, appointment.id), appointment);
      // En su día se ve ya, sin esperar a pedirlo otra vez.
      queryClient.setQueriesData<CalendarDay>({ queryKey: calendarKeys.days(scopeKey, branch?.id ?? "") }, (day) => day && placeInDay(day, appointment));
    }
    // El día, el mes, la búsqueda, las ausencias y los bloqueos cuentan las mismas citas. El catálogo y el ritmo, no.
    void queryClient.invalidateQueries({ queryKey: calendarKeys.branch(scopeKey, branch?.id ?? ""), predicate: ({ queryKey }) => !SETTLED.has(String(queryKey[3])) });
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

export function useUpdateBlock() {
  const refresh = useRefreshCalendar();
  return useMutation({
    /** De una serie, `occurrence` dice si el cambio es de un solo día o de ese y los que siguen. */
    mutationFn: ({ id, input, occurrence }: { id: string; input: BlockInput; occurrence?: BlockOccurrence }) => api.patch<TimeBlock>(`/blocks/${encodeURIComponent(id)}`, { ...input, ...occurrence }, { schema: timeBlockSchema }),
    onSuccess: () => refresh(),
  });
}

export function useRemoveBlock() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: ({ id, occurrence }: { id: string; occurrence?: BlockOccurrence }) => api.delete<void>(`/blocks/${encodeURIComponent(id)}`, { query: { scope: occurrence?.scope, on: occurrence?.on } }),
    onSuccess: () => refresh(),
  });
}

/** De Configuración, lo que la caja necesita. El contrato entero está en `settingsTypes` de la web. */
const tipKindSchema = z.enum(["percent", "amount"]);
const tipsSchema = z.object({
  options: z.array(z.object({ id: z.string(), type: tipKindSchema, value: z.number() })),
  defaultId: z.string().nullable().default(null),
  checkout: z.enum(["percent", "amount", "both", "unset"]).default("unset"),
  firstTab: tipKindSchema.nullable().default(null),
});
const cardFeeSchema = z.object({ enabled: z.boolean(), name: z.string(), rate: z.number(), type: z.enum(["percent", "amount"]) });
export type CardFee = z.infer<typeof cardFeeSchema>;

/** Las propinas y el recargo de la sucursal de la cita: cada una puede tener los suyos. */
export function useCheckoutSettings(branchId: string) {
  const { scopeKey, enabled } = useCalendarScope();
  const tips = useBranchQuery(useQuery({
    queryKey: ["settings", scopeKey, "tips", branchId],
    enabled,
    queryFn: ({ signal }) => api.get<z.infer<typeof tipsSchema>>(`/settings/tips?branchId=${encodeURIComponent(branchId)}`, { schema: tipsSchema, signal }),
  }));
  const cardFee = useBranchQuery(useQuery({
    queryKey: ["settings", scopeKey, "cardFee", branchId],
    enabled,
    queryFn: ({ signal }) => api.get<CardFee>(`/settings/cardFee?branchId=${encodeURIComponent(branchId)}`, { schema: cardFeeSchema, signal }),
  }));
  return { tips, cardFee };
}
