import * as React from "react";
import { format, isBefore, isSameDay, startOfDay } from "date-fns";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { isApiError } from "@/lib/api";
import { atMinutes, formatClockRange, isWorkingAt, minutesOfDay } from "@/components/scheduling";
import { appointmentInputSchema, type Appointment, type Barber, type CalendarDay, type Client, type RepeatRule, type SeriesPreview, type SeriesPreviewInput, type Service } from "../types";
import { PAST_BOOKING_GRACE_HOURS, attendeeName, durationLabel, earliestBooking, findBarber, findClient, guestToRepeat, notOfferedBy, placementProblem, placementReason, servicesMinutes, toLocalIso, workingHoursOn, type ModelContext } from "../calendarModel";
import { suggestSlots, type SlotSuggestion } from "../slotSuggestions";
import { resourceConflict, resourceReason, type AgendaResource } from "../resourceModel";
import { useCreateAppointment, useCreateAppointmentGroup, useSeriesPreview } from "../queries";
import { barberPrice } from "./barberPrice";
import { blankPerson, heldAppointments, missingOf, personInput, personPrice, rejectedIndex, servicesOf, type CreatePerson, type MissingField } from "./createGroup";
import { toastError } from "@/lib/query";

/**
 * El motor de «Crear cita», el mismo para todas las propuestas: lo que se ha
 * elegido (cliente, servicios, barbero, hora, sin cita previa, repetición y
 * nota), lo que se deriva (duración, precio, huecos sugeridos, un recurso
 * completo) y el alta con sus comprobaciones. Cada propuesta solo decide cómo
 * se pregunta; la regla de qué cabe y qué no vive aquí.
 */

export interface CreateAppointmentInitial {
  barberId?: string;
  start?: Date;
  clientId?: string;
  /** Para uno de sus invitados. */
  guestId?: string | null;
  serviceId?: string;
  /** Varios servicios ya elegidos (una propuesta aceptada trae de vuelta lo que había). */
  serviceIds?: string[];
  walkIn?: boolean;
  notes?: string;
  /** Viene de la lista de espera: al agendarla, deja de esperar. */
  waitlistId?: string;
  /** Las demás personas que ya se habían armado. */
  others?: readonly CreatePerson[];
}

/** Dónde va a quedar la cita que se arma: la agenda la marca y se va a ese día. */
export interface CreatePreview {
  barberId: string;
  start: Date;
  end: Date;
  clientId?: string;
  guestId?: string | null;
  serviceIds: readonly string[];
}

/** Lo que el panel sabe de la cita a medias: viaja con cada sugerencia para poder retomarla. */
export interface CreateAppointmentDraft {
  clientId?: string;
  guestId?: string | null;
  serviceIds: string[];
  walkIn: boolean;
  notes: string;
  /** Las demás personas que se agendan a la vez. */
  others: readonly CreatePerson[];
}

export interface CreateDraftOptions {
  open: boolean;
  ctx: ModelContext;
  initial: CreateAppointmentInitial | null;
  now?: Date;
  viewDate?: Date;
  day?: CalendarDay;
  onSuggestions?: (suggestions: readonly SlotSuggestion[], draft: CreateAppointmentDraft) => void;
  /** El hueco elegido, mientras se arma la cita (`null` sin barbero u hora, y al cerrar). */
  onPreview?: (preview: CreatePreview | null) => void;
  /** Se miró otro día en el panel: la agenda se va a ese día. */
  onShowDay?: (day: Date) => void;
  enforceRules?: boolean;
  resources?: readonly AgendaResource[];
  /** De ella salen el horario y las citas con que se revisa una que se repite. */
  branchId: string;
  /** `charge`: se pidió ir directo a cobrarla. */
  onCreated: (appointment: Appointment, options: { charge: boolean }) => void;
  onClose: () => void;
}

export interface CreateDraft {
  ctx: ModelContext;
  now: Date;
  /** El día desde el que se ofrecen horas: el de la hora elegida, el que se ve en la agenda o hoy. */
  firstDay: Date;
  clientId: string;
  /** El invitado al que se atiende; `null`, el propio cliente. */
  guestId: string | null;
  serviceIds: readonly string[];
  barberId: string;
  start: Date | null;
  walkIn: boolean;
  repeat: RepeatRule;
  /** El último día en que se repite. */
  repeatUntil: Date | null;
  /** Qué fechas quedan y cuáles se omiten; `null` si no se repite o falta un dato. */
  series: SeriesPreview | null;
  seriesChecking: boolean;
  notes: string;
  errors: Readonly<Record<string, string>>;
  client: Client | undefined;
  barber: Barber | undefined;
  services: readonly Service[];
  durationMin: number;
  price: number;
  /** Los barberos que hacen todo lo elegido: con ellos se buscan las horas. */
  ableBarbers: readonly Barber[];
  /** El barbero que agenda en su columna: viene fijo y no se cambia. */
  fixedBarberId: string | null;
  suggestions: readonly SlotSuggestion[];
  resourceWarning: string | null;
  enforceRules: boolean;
  pending: boolean;
  /** Se eligió o escribió algo que no venía puesto: cerrar lo perdería. */
  dirty: boolean;
  /** Lo que falta para poder agendar, en orden: lo primero es lo que se pregunta. */
  missing: readonly MissingField[];
  /** Las demás personas que se agendan a la vez, sin la que se está armando. */
  others: readonly CreatePerson[];
  /** Sus horas, como citas que ya ocupan la agenda. */
  held: readonly Appointment[];
  /** Lo que suman todas, con la que se está armando. */
  groupPrice: number;
  /** Guarda esta persona en el grupo y empieza otra en blanco. Devuelve si se pudo. */
  addPerson: () => boolean;
  /** Abre otra persona del grupo para cambiarla; la que se armaba queda en la lista. Devuelve lo que le falta. */
  editOther: (index: number) => readonly MissingField[];
  removeOther: (index: number) => void;
  /** Quita la que se está armando y abre la anterior. */
  removeCurrent: () => void;
  isSlotDisabled: (date: Date) => boolean;
  /** Se está mirando otro día en el panel: que la agenda lo enseñe. */
  showDay: (day: Date) => void;
  setClientId: (id: string) => void;
  setGuestId: (id: string | null) => void;
  setServiceIds: (ids: readonly string[]) => void;
  toggleService: (id: string) => void;
  /** Devuelve si hubo que quitar algún servicio porque ese barbero no lo hace. */
  setBarberId: (id: string) => boolean;
  setStart: (start: Date | null) => void;
  /** Barbero y hora a la vez (un hueco sugerido, una hora con su barbero). */
  place: (barberId: string, start: Date) => void;
  setWalkIn: (walkIn: boolean) => void;
  setRepeat: (repeat: RepeatRule) => void;
  setRepeatUntil: (day: Date | null) => void;
  setNotes: (notes: string) => void;
  /** Rellena de una vez lo que vino escrito («corte para Marcela mañana a las 4»). */
  apply: (initial: CreateAppointmentInitial) => void;
  submit: (options?: { charge?: boolean }) => void;
}

export type { CreatePerson, MissingField };

const EMPTY_SUGGESTIONS: readonly SlotSuggestion[] = [];
const EMPTY_RESOURCES: readonly AgendaResource[] = [];
const EMPTY_PEOPLE: readonly CreatePerson[] = [];
const EMPTY_DRAFT: CreateAppointmentDraft = { serviceIds: [], walkIn: false, notes: "", others: EMPTY_PEOPLE };

const initialServices = (initial: CreateAppointmentInitial | null): string[] => initial?.serviceIds ?? (initial?.serviceId ? [initial.serviceId] : []);

export function useCreateDraft({ open, ctx, initial, now, viewDate, day: agendaDay, onSuggestions, onPreview, onShowDay, enforceRules = true, resources = EMPTY_RESOURCES, branchId, onCreated, onClose }: CreateDraftOptions): CreateDraft {
  const t = useAppT();
  const create = useCreateAppointment();
  const createGroup = useCreateAppointmentGroup();
  const fixedBarberId = ctx.access?.ownBarberId ?? null;
  const [clientId, setClientId] = React.useState(initial?.clientId ?? "");
  // Un invitado que ya no está (se borró) no se arrastra: la cita queda para el cliente.
  const [guestId, setGuestId] = React.useState<string | null>(() => guestToRepeat(findClient(ctx.catalog, initial?.clientId ?? ""), { guestId: initial?.guestId }));
  const [serviceIds, setServiceIdsState] = React.useState<string[]>(() => initialServices(initial));
  const [barberId, setBarberIdState] = React.useState(fixedBarberId ?? initial?.barberId ?? "");
  const [start, setStartState] = React.useState<Date | null>(initial?.start ?? null);
  const [walkIn, setWalkIn] = React.useState(initial?.walkIn ?? false);
  const [repeat, setRepeat] = React.useState<RepeatRule>("none");
  const [repeatUntil, setRepeatUntil] = React.useState<Date | null>(null);
  const [notes, setNotes] = React.useState(initial?.notes ?? "");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [others, setOthers] = React.useState<readonly CreatePerson[]>(initial?.others ?? EMPTY_PEOPLE);

  const nowDate = React.useMemo(() => now ?? new Date(), [now]);
  const barber = findBarber(ctx.catalog, barberId || null);
  const client = ctx.catalog.clients.find((item) => item.id === clientId);
  const services = React.useMemo(() => servicesOf(ctx.catalog, serviceIds), [ctx.catalog, serviceIds]);
  const current: CreatePerson = { clientId, guestId, serviceIds, barberId, start, walkIn, repeat, repeatUntil, notes };
  // La hora de las demás personas ya no está libre para esta, aunque aún no se haya guardado.
  const held = React.useMemo(() => heldAppointments(others, ctx.catalog, branchId), [others, ctx.catalog, branchId]);
  const day = React.useMemo(() => (agendaDay && held.length > 0 ? { ...agendaDay, appointments: [...agendaDay.appointments, ...held] } : agendaDay), [agendaDay, held]);
  const durationMin = services.length > 0 ? servicesMinutes(services) : 30;
  const ableBarbers = React.useMemo(() => ctx.catalog.barbers.filter((item) => notOfferedBy(item, serviceIds).length === 0), [ctx.catalog.barbers, serviceIds]);
  const clearError = (...keys: string[]) => setErrors((current) => (keys.some((key) => current[key]) ? { ...current, ...Object.fromEntries(keys.map((key) => [key, ""])) } : current));

  const suggestions = React.useMemo(() => {
    if (!open || !day || !viewDate || services.length === 0) return EMPTY_SUGGESTIONS;
    return suggestSlots({
      day,
      barbers: ableBarbers,
      date: viewDate,
      durationMin,
      preferredBarberId: barberId || null,
      wantedMinute: start && isSameDay(start, viewDate) ? minutesOfDay(start) : null,
      now: nowDate,
      // No se propone un hueco que choca con un recurso especial ya completo.
      isTaken: resources.length > 0 ? (slotBarberId, minute) => resourceConflict(resources, day.appointments, ctx.catalog, { id: "", serviceIds, barberId: slotBarberId, durationMin, start: toLocalIso(atMinutes(viewDate, minute)), status: "scheduled" }) !== null : undefined,
    });
  }, [open, day, viewDate, services.length, ctx.catalog, ableBarbers, durationMin, barberId, start, nowDate, resources, serviceIds]);

  // La agenda pinta los huecos que el panel propone; al cerrar, se borran.
  const draft = React.useMemo<CreateAppointmentDraft>(() => ({ clientId: clientId || undefined, guestId, serviceIds, walkIn, notes, others }), [clientId, guestId, serviceIds, walkIn, notes, others]);
  React.useEffect(() => {
    onSuggestions?.(suggestions, draft);
  }, [onSuggestions, suggestions, draft]);
  React.useEffect(() => () => onSuggestions?.(EMPTY_SUGGESTIONS, EMPTY_DRAFT), [onSuggestions]);

  // El hueco elegido se marca en la agenda (y la agenda se va a ese día) mientras el panel está abierto.
  const startTime = start?.getTime() ?? null;
  React.useEffect(() => {
    if (!open || startTime === null || !barberId) return onPreview?.(null);
    onPreview?.({ barberId, start: new Date(startTime), end: new Date(startTime + durationMin * 60_000), clientId: clientId || undefined, guestId, serviceIds });
  }, [open, onPreview, barberId, startTime, durationMin, clientId, guestId, serviceIds]);
  React.useEffect(() => () => onPreview?.(null), [onPreview]);

  // Un recurso especial completo a esa hora (solo se sabe del día que se ve en la agenda).
  const resourceWarning = React.useMemo(() => {
    if (!barberId || !start || !day || !viewDate || !isSameDay(start, viewDate) || serviceIds.length === 0) return null;
    const candidate = { id: "", serviceIds, barberId, durationMin, start: toLocalIso(start), status: "scheduled" as const };
    return resourceReason(resourceConflict(resources, day.appointments, ctx.catalog, candidate), ctx);
  }, [barberId, start, day, viewDate, serviceIds, durationMin, resources, ctx]);

  const isSlotDisabled = React.useCallback(
    (date: Date) => {
      if (isBefore(date, earliestBooking(nowDate))) return true;
      if (!barber) return false;
      // Sin reglas se puede agendar fuera de la jornada: solo se apaga el pasado.
      return enforceRules && !isWorkingAt(workingHoursOn(barber, date), minutesOfDay(date));
    },
    [barber, enforceRules, nowDate]
  );

  const missing = missingOf(current);

  // Una que se repite se revisa antes de guardarla: qué fechas quedan y cuáles se omiten.
  const seriesInput = React.useMemo<SeriesPreviewInput | null>(
    () => (open && repeat !== "none" && repeatUntil && barberId && serviceIds.length > 0 && startTime !== null && !isBefore(repeatUntil, startOfDay(new Date(startTime))) ? { barberId, serviceIds, start: toLocalIso(new Date(startTime)), repeat, repeatUntil: format(repeatUntil, "yyyy-MM-dd") } : null),
    [open, repeat, repeatUntil, barberId, serviceIds, startTime]
  );
  const series = useSeriesPreview(branchId, seriesInput);
  // Si la revisión falla se puede agendar igual: el servidor omite las que no caben.
  const seriesData = seriesInput ? (series.data ?? null) : null;

  const dirty =
    clientId !== (initial?.clientId ?? "") ||
    guestId !== (initial?.guestId ?? null) ||
    serviceIds.join() !== initialServices(initial).join() ||
    barberId !== (fixedBarberId ?? initial?.barberId ?? "") ||
    startTime !== (initial?.start?.getTime() ?? null) ||
    walkIn !== (initial?.walkIn ?? false) ||
    repeat !== "none" ||
    others.length > 0 ||
    notes !== (initial?.notes ?? "");

  /**
   * Barbero y servicios que no combinan: se quita lo que no se acaba de tocar y se dice por qué. Un barbero que agenda en
   * su columna no se quita: en su caso sale el servicio.
   */
  const settle = (nextBarberId: string, nextServiceIds: readonly string[], touched: "barber" | "services"): { barberId: string; serviceIds: string[]; dropped: boolean } => {
    const next = findBarber(ctx.catalog, nextBarberId || null);
    const unable = notOfferedBy(next, nextServiceIds);
    if (!next || unable.length === 0) return { barberId: nextBarberId, serviceIds: [...nextServiceIds], dropped: false };
    const dropsBarber = touched === "services" && !fixedBarberId;
    const names = unable.map((id) => ctx.catalog.services.find((item) => item.id === id)?.name ?? "").join(" + ");
    toast.warning(t("calendar.createV.notOffered", { name: next.name.split(" ")[0], service: names }), { id: "create-not-offered", description: t(dropsBarber ? "calendar.createV.pickOtherBarber" : "calendar.createV.pickOtherService") });
    return dropsBarber ? { barberId: "", serviceIds: [...nextServiceIds], dropped: true } : { barberId: nextBarberId, serviceIds: nextServiceIds.filter((id) => !unable.includes(id)), dropped: true };
  };
  const setServiceIds = (ids: readonly string[]) => {
    const settled = settle(barberId, ids, "services");
    setServiceIdsState(settled.serviceIds);
    setBarberIdState(settled.barberId);
    clearError("serviceIds");
  };
  const toggleService = (id: string) => setServiceIds(serviceIds.includes(id) ? serviceIds.filter((item) => item !== id) : [...serviceIds, id]);
  // Cada barbero tiene su precio: si al cambiar de barbero cambia el total, se dice.
  const noticePrice = (nextBarberId: string) => {
    const next = findBarber(ctx.catalog, nextBarberId);
    if (!barber || !next || services.length === 0) return;
    const [from, to] = [barberPrice(barber, services), barberPrice(next, services)];
    if (from !== to) toast.info(t("calendar.createV.priceChanged", { from: ctx.formatMoney(from), to: ctx.formatMoney(to), name: next.name.split(" ")[0] }), { id: "create-price" });
  };
  const setBarberId = (id: string) => {
    if (fixedBarberId) return false;
    const settled = settle(id, serviceIds, "barber");
    if (settled.dropped) setServiceIdsState(settled.serviceIds);
    else noticePrice(id);
    setBarberIdState(id);
    clearError("barberId", "start");
    return settled.dropped;
  };
  const setStart = (value: Date | null) => {
    setStartState(value);
    clearError("start");
  };
  const place = (nextBarberId: string, value: Date) => {
    setBarberId(nextBarberId);
    setStartState(value);
    clearError("barberId", "start");
  };
  const apply = (next: CreateAppointmentInitial) => {
    if (next.clientId && next.clientId !== clientId) {
      setClientId(next.clientId);
      setGuestId(null);
    }
    const written = initialServices(next);
    const nextBarberId = fixedBarberId ?? next.barberId ?? barberId;
    const settled = settle(nextBarberId, written.length > 0 ? written : serviceIds, next.barberId ? "barber" : "services");
    setServiceIdsState(settled.serviceIds);
    setBarberIdState(settled.barberId);
    if (next.start) setStartState(next.start);
    setErrors({});
  };

  /** La hora elegida no sirve (ya pasó, pisa a alguien o cae fuera de horario): lo marca en su campo. */
  const startRejected = (): boolean => {
    const reason = (() => {
      if (!start) return null;
      if (isBefore(start, earliestBooking(nowDate))) return t("calendar.create.tooOld", { count: PAST_BOOKING_GRACE_HOURS });
      // Que no pise a nadie ni caiga fuera de horario, si se ve ese día en la agenda.
      if (!enforceRules || !barber || !day || !viewDate || !isSameDay(start, viewDate)) return null;
      const from = minutesOfDay(start);
      return placementReason(placementProblem(day, barber, viewDate, from, from + durationMin), ctx, barber) ?? resourceWarning;
    })();
    if (reason) setErrors((before) => ({ ...before, start: reason }));
    return reason !== null;
  };

  /* ------------------------------------------------ varias personas de una vez */

  const load = (person: CreatePerson) => {
    setClientId(person.clientId);
    setGuestId(person.guestId);
    setServiceIdsState(person.serviceIds);
    setBarberIdState(person.barberId);
    setStartState(person.start);
    setWalkIn(person.walkIn);
    setRepeat(person.repeat);
    setRepeatUntil(person.repeatUntil);
    setNotes(person.notes);
    setErrors({});
  };
  const addPerson = (): boolean => {
    if (missing.length > 0 || startRejected()) return false;
    setOthers([...others, current]);
    load(blankPerson(fixedBarberId ?? ""));
    return true;
  };
  const editOther = (index: number): readonly MissingField[] => {
    const person = others[index];
    setOthers([...others.filter((_, position) => position !== index), current]);
    load(person);
    return missingOf(person);
  };
  const removeOther = (index: number) => setOthers(others.filter((_, position) => position !== index));
  const removeCurrent = () => {
    const previous = others.at(-1);
    if (!previous) return;
    setOthers(others.slice(0, -1));
    load(previous);
  };

  const onRejected = (error: unknown) => {
    const index = isApiError(error) ? rejectedIndex(error.details) : null;
    // Si la que no cabe es otra del grupo, se abre para cambiarla.
    if (index !== null && index < others.length) editOther(index);
    if (isApiError(error) && error.fieldErrors) {
      setErrors(Object.fromEntries(Object.entries(error.fieldErrors).map(([key, messages]) => [key, messages[0]])));
    }
    toastError(error);
  };

  const submit = ({ charge = false }: { charge?: boolean } = {}) => {
    if (startRejected()) return;
    const options = { force: !enforceRules, waiting: initial };
    const parsed = appointmentInputSchema.safeParse(personInput(current, options));
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    if (others.length > 0) {
      createGroup.mutate([...others.map((person) => personInput(person, options)), parsed.data], {
        onSuccess: ({ items }) => {
          toast.success(t("calendar.createV.group.created", { count: items.length }), { description: t("calendar.createV.group.createdHint") });
          onClose();
          onCreated(items[0], { charge });
        },
        onError: onRejected,
      });
      return;
    }
    create.mutate(parsed.data, {
      onSuccess: (appointment) => {
        const created = attendeeName(ctx.catalog, appointment);
        // El servidor manda: si la duración no quedó como se veía, se avisa.
        if (appointment.durationMin !== durationMin) toast.info(t("calendar.createV.durationChanged", { from: durationLabel(durationMin), to: durationLabel(appointment.durationMin) }));
        toast.success(seriesData ? t("calendar.createV.seriesCreated", { count: seriesData.creates }) : t("calendar.create.created"), {
          description: t("calendar.create.createdHint", { client: created ?? "", barber: barber?.name ?? "", time: start ? formatClockRange(start, new Date(start.getTime() + appointment.durationMin * 60_000), ctx.intl) : "" }),
        });
        onClose();
        onCreated(appointment, { charge });
      },
      onError: onRejected,
    });
  };

  return {
    ctx,
    now: nowDate,
    firstDay: startOfDay(start ?? (viewDate && !isBefore(startOfDay(viewDate), startOfDay(nowDate)) ? viewDate : nowDate)),
    clientId,
    guestId,
    serviceIds,
    barberId,
    start,
    walkIn,
    repeat,
    repeatUntil,
    series: seriesData,
    seriesChecking: seriesInput !== null && series.isFetching && !series.data,
    notes,
    errors,
    client,
    barber,
    services,
    durationMin,
    price: barberPrice(barber, services),
    ableBarbers,
    fixedBarberId,
    suggestions,
    resourceWarning,
    enforceRules,
    pending: create.isPending || createGroup.isPending,
    dirty,
    missing,
    others,
    held,
    groupPrice: [...others, current].reduce((sum, person) => sum + personPrice(ctx.catalog, person), 0),
    addPerson,
    editOther,
    removeOther,
    removeCurrent,
    isSlotDisabled,
    showDay: (value) => onShowDay?.(value),
    setClientId: (id) => {
      setClientId(id);
      // Los invitados son de cada cliente: al cambiarlo, la cita vuelve a ser para él.
      if (id !== clientId) setGuestId(null);
      clearError("clientId");
    },
    setGuestId,
    setServiceIds,
    toggleService,
    setBarberId,
    setStart,
    place,
    setWalkIn,
    setRepeat: (value) => {
      setRepeat(value);
      if (value === "none") setRepeatUntil(null);
    },
    setRepeatUntil,
    setNotes,
    apply,
    submit,
  };
}
