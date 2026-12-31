import { useBranchId } from "@/features/team/teamUtils";
import { alignPrices } from "./checkoutMath";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { agendaLive, keepStale, waitlistLive } from "./agendaLive";
import { calendarApi } from "./api";
import type {
  Appointment,
  AppointmentInput,
  AppointmentPatch,
  BlockInput,
  BlockOccurrence,
  CalendarCatalog,
  CalendarDay,
  Client,
  CheckoutInput,
  SplitBillInput,
  ClientRestriction,
  ConductInput,
  NoteInput,
  SaleInput,
  SeriesPreviewInput,
  WaitlistInput,
} from "./types";

/**
 * Claves jerárquicas: invalidar `days()` refresca cualquier día abierto sin
 * tocar el catálogo, y `month()` se recalcula cuando cambia una cita.
 */
export const calendarKeys = {
  all: ["calendar"] as const,
  catalog: (branchId: string) => [...calendarKeys.all, "catalog", branchId] as const,
  days: () => [...calendarKeys.all, "day"] as const,
  day: (branchId: string, date: string) => [...calendarKeys.days(), branchId, date] as const,
  months: () => [...calendarKeys.all, "month"] as const,
  month: (branchId: string, month: string, barberId: string | null) => [...calendarKeys.months(), branchId, month, barberId] as const,
  ranges: () => [...calendarKeys.all, "range"] as const,
  range: (branchId: string, from: string, to: string) => [...calendarKeys.ranges(), branchId, from, to] as const,
  waitlist: (branchId: string, date: string | null) => [...calendarKeys.all, "waitlist", branchId, date] as const,
  blocks: (branchId: string) => [...calendarKeys.all, "blocks", branchId] as const,
  rhythm: (branchId: string) => [...calendarKeys.all, "rhythm", branchId] as const,
  series: (branchId: string, input: SeriesPreviewInput | null) => [...calendarKeys.all, "series", branchId, input] as const,
};

export function useCatalogQuery(branchId: string) {
  return useQuery({
    queryKey: calendarKeys.catalog(branchId),
    queryFn: ({ signal }) => calendarApi.catalog(branchId, signal),
    staleTime: 5 * 60_000,
  });
}

export function useDayQuery(branchId: string, date: string) {
  return keepStale(useQuery({
    ...agendaLive,
    queryKey: calendarKeys.day(branchId, date),
    queryFn: ({ signal }) => calendarApi.day(branchId, date, signal),
    // Al cambiar de día se conserva el anterior en pantalla mientras llega el nuevo.
    placeholderData: keepPreviousData,
  }));
}

/** Las citas de un rango, para el buscador: solo se piden cuando se abre. */
export function useRangeQuery(branchId: string, from: string, to: string, enabled: boolean) {
  return useQuery({
    queryKey: calendarKeys.range(branchId, from, to),
    queryFn: ({ signal }) => calendarApi.range(branchId, from, to, signal),
    enabled,
    staleTime: 30_000,
  });
}

export function useMonthQuery(branchId: string, month: string, barberId: string | null, enabled = true) {
  return keepStale(useQuery({
    ...agendaLive,
    queryKey: calendarKeys.month(branchId, month, barberId),
    queryFn: ({ signal }) => calendarApi.month(branchId, month, barberId, signal),
    placeholderData: keepPreviousData,
    enabled,
  }));
}

/** El ritmo de la barbería por día de la semana: cambia poco, se pide una vez. */
export function useRhythmQuery(branchId: string) {
  return useQuery({
    queryKey: calendarKeys.rhythm(branchId),
    queryFn: ({ signal }) => calendarApi.rhythm(branchId, signal),
    staleTime: 30 * 60_000,
  });
}

export function useWaitlistQuery(branchId: string, date: string | null, enabled = true) {
  return keepStale(useQuery({
    ...agendaLive,
    ...waitlistLive,
    queryKey: calendarKeys.waitlist(branchId, date),
    queryFn: ({ signal }) => calendarApi.waitlist(branchId, date, signal),
    enabled,
  }));
}

/** Tras cualquier cambio de una cita, los días, los meses y las búsquedas abiertos se vuelven a pedir. */
function useInvalidateAgenda() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: calendarKeys.days() });
    void queryClient.invalidateQueries({ queryKey: calendarKeys.months() });
    void queryClient.invalidateQueries({ queryKey: calendarKeys.ranges() });
    void queryClient.invalidateQueries({ queryKey: [...calendarKeys.all, "blocks"] });
    // Quien pasa de esperar a tener cita (o al revés) cambia las dos listas.
    void queryClient.invalidateQueries({ queryKey: [...calendarKeys.all, "waitlist"] });
  };
}

/** Bloquear al cliente o pedirle pago en línea: cambia su ficha, así que se refrescan el catálogo y Clientes. */
export function useRestrictClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clientId, patch }: { clientId: string; patch: ClientRestriction }) => calendarApi.restrictClient(clientId, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...calendarKeys.all, "catalog"] });
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}

/** Devolver o borrar una venta: cambia la cita y las cuentas de Transacciones. */
function useInvalidateSale() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateAgenda();
  return () => {
    invalidate();
    void queryClient.invalidateQueries({ queryKey: ["transactions"] });
  };
}

export function useRefundAppointment() {
  const invalidate = useInvalidateSale();
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: Parameters<typeof calendarApi.refund>[1] }) => calendarApi.refund(id, input), onSuccess: invalidate });
}

export function useVoidPayment() {
  const invalidate = useInvalidateSale();
  return useMutation({ mutationFn: ({ id, reason }: { id: string; reason: string }) => calendarApi.voidPayment(id, reason), onSuccess: invalidate });
}

/** Revisa una cita que se repite antes de guardarla; sin datos completos (`null`) no pregunta. */
export function useSeriesPreview(branchId: string, input: SeriesPreviewInput | null) {
  return useQuery({
    queryKey: calendarKeys.series(branchId, input),
    queryFn: ({ signal }) => calendarApi.previewSeries(input!, branchId, signal),
    enabled: input !== null,
    staleTime: 0,
  });
}

export function useCreateAppointment() {
  const invalidate = useInvalidateAgenda();
  // La cita va a la sede de la cabecera (no a la primera del barbero, que puede trabajar en varias).
  const branchId = useBranchId();
  return useMutation({
    mutationFn: (input: AppointmentInput) => calendarApi.createAppointment(input, branchId),
    onSuccess: invalidate,
  });
}

/** Agenda a varias personas de una vez: si una no cabe, no se guarda ninguna. */
export function useCreateAppointmentGroup() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateAgenda();
  const branchId = useBranchId();
  return useMutation({
    mutationFn: (appointments: AppointmentInput[]) => calendarApi.createAppointmentGroup(appointments, branchId),
    onSuccess: ({ items }) => {
      // Entran ya en su día: «Agendar y cobrar» abre la caja enseguida y tiene que encontrarlas juntas.
      for (const item of items) {
        queryClient.setQueryData<CalendarDay>(calendarKeys.day(item.branchId, item.start.slice(0, 10)), (day) => (day ? { ...day, appointments: [...day.appointments, item] } : day));
      }
      invalidate();
    },
  });
}

/** Cambia una cita con la respuesta optimista: la tarjeta se mueve al instante y vuelve si el servidor dice que no. */
export function useUpdateAppointment() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateAgenda();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: AppointmentPatch }) => calendarApi.updateAppointment(id, patch),
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: calendarKeys.days() });
      const previous = queryClient.getQueriesData<CalendarDay>({ queryKey: calendarKeys.days() });
      queryClient.setQueriesData<CalendarDay>({ queryKey: calendarKeys.days() }, (day) =>
        day ? { ...day, appointments: day.appointments.map((item) => (item.id === id ? applyPatch(item, patch) : item)) } : day
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      for (const [key, data] of context?.previous ?? []) queryClient.setQueryData(key, data);
    },
    onSettled: (_data, _error, { patch }) => {
      invalidate();
      // Devolver (o no) lo pagado por adelantado cambia también las cuentas.
      if (patch.prepaid) void queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

function applyPatch(item: Appointment, patch: AppointmentPatch): Appointment {
  // Lo pagado por adelantado lo resuelve el servidor: cuánto y a dónde vuelve.
  const { notes, confirmation, ...changes } = patch;
  const rest: Omit<AppointmentPatch, "notes" | "confirmation"> = { ...changes };
  delete rest.prepaid;
  // Cambian los servicios: cada precio acordado sigue al suyo, igual que en el servidor.
  const prices = patch.serviceIds && !patch.servicePrices ? { servicePrices: alignPrices(item.serviceIds, item.servicePrices, patch.serviceIds) } : {};
  // La confirmación que marca recepción se ve al instante; la fecha la pone el servidor.
  const confirmed = confirmation === undefined ? {} : { confirmation: confirmation === "confirmed" ? { status: "confirmed" as const, at: new Date().toISOString(), via: "reception" as const } : null };
  // Otro cliente: el invitado era del anterior. El nombre del nuevo lo trae la respuesta.
  const guest = patch.clientId !== undefined || patch.guestId !== undefined ? { guestId: patch.guestId ?? null, guestName: null } : {};
  return { ...item, ...rest, ...prices, ...confirmed, ...guest, ...(notes !== undefined ? { notes } : {}) };
}

export function useCheckoutAppointment() {
  const invalidate = useInvalidateAgenda();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CheckoutInput }) => calendarApi.checkout(id, input),
    onSuccess: invalidate,
  });
}

/** Separar la cuenta de una cita en dos (o pasar un servicio a otro barbero). */
export function useSplitBill() {
  const invalidate = useInvalidateAgenda();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SplitBillInput }) => calendarApi.splitBill(id, input),
    onSuccess: invalidate,
  });
}

/** Cobrar una visita de varias citas en una sola operación: si una no cuadra, no se cobra ninguna. */
export function useCheckoutVisit() {
  const invalidate = useInvalidateAgenda();
  return useMutation({
    mutationFn: (items: { id: string; input: CheckoutInput }[]) => calendarApi.checkoutVisit(items),
    onSuccess: invalidate,
  });
}

/**
 * Las notas son del cliente y se ven en la cita y en su ficha: cualquier cambio
 * refresca las dos (la agenda y el módulo de clientes).
 */
function useRefreshClientNotes() {
  const queryClient = useQueryClient();
  return (client: Client) => {
    // La respuesta ya trae las notas al día: se escriben donde se ven para que el cambio
    // aparezca al instante, y después se recarga por si algo más cambió en el servidor.
    queryClient.setQueriesData<CalendarCatalog>({ queryKey: [...calendarKeys.all, "catalog"] }, (old) =>
      old ? { ...old, clients: old.clients.map((item) => (item.id === client.id ? { ...item, notes: client.notes, conduct: client.conduct } : item)) } : old
    );
    queryClient.setQueriesData<{ notes: Client["notes"]; conduct?: Client["conduct"] }>({ queryKey: ["customers", "detail", client.id] }, (old) => (old ? { ...old, notes: client.notes, conduct: client.conduct } : old));
    void queryClient.invalidateQueries({ queryKey: calendarKeys.all });
    void queryClient.invalidateQueries({ queryKey: ["customers"] });
  };
}

export function useAddClientNote() {
  const refresh = useRefreshClientNotes();
  return useMutation({
    mutationFn: ({ clientId, input }: { clientId: string; input: NoteInput }) => calendarApi.addClientNote(clientId, input),
    onSuccess: refresh,
  });
}

export function useUpdateClientNote() {
  const refresh = useRefreshClientNotes();
  return useMutation({
    mutationFn: ({ clientId, noteId, input }: { clientId: string; noteId: string; input: Partial<NoteInput> }) => calendarApi.updateClientNote(clientId, noteId, input),
    onSuccess: refresh,
  });
}

export function useRemoveClientNote() {
  const refresh = useRefreshClientNotes();
  return useMutation({
    mutationFn: ({ clientId, noteId }: { clientId: string; noteId: string }) => calendarApi.removeClientNote(clientId, noteId),
    onSuccess: refresh,
  });
}

/** Reportar la actitud del cliente: se guarda en su ficha y se ve en sus próximas citas. */
export function useReportConduct() {
  const refresh = useRefreshClientNotes();
  return useMutation({
    mutationFn: ({ clientId, input }: { clientId: string; input: ConductInput }) => calendarApi.reportConduct(clientId, input),
    onSuccess: refresh,
  });
}

export function useRemoveConduct() {
  const refresh = useRefreshClientNotes();
  return useMutation({
    mutationFn: ({ clientId, reportId }: { clientId: string; reportId: string }) => calendarApi.removeConduct(clientId, reportId),
    onSuccess: refresh,
  });
}

export function useUpdateBlock() {
  const invalidate = useInvalidateAgenda();
  return useMutation({ mutationFn: ({ id, input, occurrence }: { id: string; input: BlockInput; occurrence?: BlockOccurrence }) => calendarApi.updateBlock(id, input, occurrence), onSuccess: invalidate });
}

export function useCreateBlock() {
  const invalidate = useInvalidateAgenda();
  return useMutation({ mutationFn: (input: BlockInput) => calendarApi.createBlock(input), onSuccess: invalidate });
}

/** Todos los bloqueos de la sucursal: solo se piden con la lista de ausencias abierta. */
export function useBlocksQuery(branchId: string, enabled: boolean) {
  return useQuery({ queryKey: calendarKeys.blocks(branchId), queryFn: ({ signal }) => calendarApi.blocks(branchId, signal), enabled });
}

export function useApproveBlock() {
  const invalidate = useInvalidateAgenda();
  return useMutation({ mutationFn: (id: string) => calendarApi.approveBlock(id), onSuccess: invalidate });
}

export function useRemoveBlock() {
  const invalidate = useInvalidateAgenda();
  return useMutation({ mutationFn: ({ id, occurrence }: { id: string; occurrence?: BlockOccurrence }) => calendarApi.removeBlock(id, occurrence), onSuccess: invalidate });
}

export function useAddToWaitlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: WaitlistInput) => calendarApi.addToWaitlist(input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: [...calendarKeys.all, "waitlist"] }),
  });
}

export function useReturnToWaitlist() {
  const invalidate = useInvalidateAgenda();
  return useMutation({ mutationFn: (appointmentId: string) => calendarApi.returnToWaitlist(appointmentId), onSuccess: invalidate });
}

export function useRemoveFromWaitlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => calendarApi.removeFromWaitlist(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: [...calendarKeys.all, "waitlist"] }),
  });
}

export function useCreateSale() {
  return useMutation({ mutationFn: (input: SaleInput) => calendarApi.createSale(input) });
}
