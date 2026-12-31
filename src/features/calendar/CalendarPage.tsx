import * as React from "react";
import { addDays, differenceInMinutes, eachDayOfInterval, format, isSameDay, parseISO } from "date-fns";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { isApiError } from "@/lib/api";
import { QueryBoundary, toastError } from "@/lib/query";
import { ShellHeaderSlot, ShellRailSlot } from "@/components/app-shell";
import { Breadcrumbs } from "@/components/navigation";
import { usePageHeaderExtras } from "@/components/utility";
import { Text } from "@/components/typography";
import { ConfirmDialog } from "@/components/overlays";
import { DataListActionRail, ScreenHeaderActions, useActionsPlacement } from "@/components/action-rail";
import { SkeletonList, LoadingRegion } from "@/components/feedback";
import { AgendaGridSkeleton } from "@/components/scheduling";
import type { ScheduleDrop, ScheduleDropIn, ScheduleEvent, ScheduleResourceAlert, ScheduleSlot } from "@/components/scheduling";
import { atMinutes, formatClock, formatClockRange, minutesOfDay, parseClock } from "@/components/scheduling";
import { useActiveBranchId, useBranchClock } from "@/features/branches";
import { canOpen, useAccess } from "@/features/access";
import { CalendarToolbar } from "./CalendarToolbar";
import { periodRange, stepDate } from "./calendarPeriod";
import { compactActions } from "./compact/compactActions";
import { CompactHeader } from "./compact/CompactHeader";
import { useDaySwipe } from "./compact/useDaySwipe";
import { usePanelTrail } from "./compact/usePanelTrail";
import { usePhone } from "./compact/usePhone";
import { useCompactViewport } from "@/lib/viewport";
import { cn } from "@/lib/utils";
import { CalendarDayView } from "./CalendarDayView";
import { CalendarAgendaView } from "./CalendarAgendaView";
import { barberMenuActions, type BarberMenuHandlers } from "./barberMenu";
import { useOccupancyNotice } from "./useOccupancyNotice";
import { CalendarMonthView } from "./CalendarMonthView";
import { AppointmentDrawer } from "./AppointmentDrawer";
import { heldAppointments } from "./createAppointment/createGroup";
import { CreateAppointmentDrawer, type CreateAppointmentDraft, type CreateAppointmentInitial, type CreatePreview } from "./CreateAppointmentDrawer";
import { CalendarSearch } from "./CalendarSearch";
import { BarberTodayEarnings } from "./BarberTodayEarnings";
import { CalendarFilters, type ClientTypeFilterOption, type ResourceFilterOption, type ServiceFilterOption } from "./CalendarFilters";
import { CalendarViewOptions } from "./CalendarViewOptions";
import { useCalendarCardPrefs } from "./calendarCardPrefs";
import { appointmentContextActions, blockContextActions } from "./calendarContextActions";
import type { AppointmentActionId } from "./appointmentPlaybook";
import { GapsDrawer } from "./GapsDrawer";
import { WorkHoursDrawer } from "./WorkHoursDrawer";
import { freeSlotEvents } from "./freeSlots";
import { periodLens } from "./periodLens";
import { pendingAbsenceEvents } from "./timeOff/pendingAbsences";
import type { WeekDay } from "./weekBarberModel";
import { dayPulse } from "./pulseModel";
import { CalendarAssistantDrawer } from "./CalendarAssistantDrawer";
import { dayBrief, type WaitlistMatch } from "./dayBrief";
import { CheckoutDrawer } from "./CheckoutDrawer";
import { CollectionsDrawer } from "./CollectionsDrawer";
import { WaitlistDrawer } from "./WaitlistDrawer";
import { WaitlistButton } from "./WaitlistButton";
import { fitsWindow, waitlistIdOf, waitsOn } from "./waitlistModel";
import { WalkInQueueDrawer } from "@/features/frontDesk/WalkInQueueDrawer";
import { QuickSaleDrawer } from "./QuickSaleDrawer";
import { WalkInSaleDrawer } from "./WalkInSaleDrawer";
import { ReflowBanner } from "./ReflowBanner";
import { calendarRailActions } from "./calendarRailActions";
import { calendarAccess, canEditBlock, canRemoveBlock, scopeCatalog, scopeDay, waitlistInScope } from "./calendarAccess";
import { clockLabel, useMoney } from "./calendarFormat";
import { useCalendarDensity } from "./calendarDensity";
import { useCalendarColumnWidths } from "./calendarColumnWidths";
import { useCalendarShortcuts } from "./useCalendarShortcuts";
import { ConnectionNotice } from "./ConnectionNotice";
import { useAgendaOffline } from "./useAgendaOffline";
import { BranchClockLabel } from "./BranchClockLabel";
import { useDayRollover } from "./useDayRollover";
import { useCalendarState, type TimeOffKind } from "./useCalendarState";
import { useBlocksQuery, useCatalogQuery, useCreateAppointment, useDayQuery, useRangeQuery, useRemoveBlock, useReturnToWaitlist, useRhythmQuery, useUpdateAppointment, useUpdateBlock, useWaitlistQuery } from "./queries";
import { Palmtree } from "@/icons/glyphs/Palmtree";
import { X } from "@/icons/glyphs/X";
import { Button } from "@/components/ui/button";
import { CalendarWeekView } from "./CalendarWeekView";
import { CalendarWeekBarberView } from "./CalendarWeekBarberView";
import { moveStart, reflowPlan, type ReflowPlan } from "./reflowModel";
import type { SlotSuggestion } from "./slotSuggestions";
import { BLOCK_CATEGORY_KEYS } from "./types";
import { pendingPrepaid } from "./checkoutMath";
import { prepaidHint } from "./appointmentPanel/prepaidHint";
import { TimeOffDrawer, type TimeOffFocus } from "./timeOff/TimeOffDrawer";
import { DayPanel } from "./dayPanel/DayPanel";
import { BlockOptionsDialog } from "./BlockOptionsDialog";
import { BlockScopeDialog } from "./BlockScopeDialog";
import { linkCandidates as candidatesFor, linkChanges, unlinkChanges, type LinkChange } from "./linkModel";
import { ABSENCE_BLOCK_PREFIX, blockAppliesOn, blockInputOf, isAbsenceBlock, isBlockSeries, previewSpanOn, seriesFrom, singleDayBlock, type TimeOffPreview } from "./timeOff/timeOffModel";
import { resourceConflict, resourceDay, resourceReason } from "./resourceModel";
import { useResourcesQuery } from "@/features/services/queries";
import { dayWeightOf } from "./dayWeight";
import { DayWeightBadge } from "./DayWeightBadge";
import { ABSENCE_KIND_KEYS, useAbsences } from "@/features/team/workforce";
import { attendeeName,
  appointmentEnd,
  appointmentStart,
  applyDayHours,
  blockClashes,
  appointmentClientType,
  CLIENT_TYPE_ORDER,
  visibleBarbers,
  teamOnDay,
  workingHoursOn,
  isActive,
  serviceCategories,
  serviceColor,
  clashingAppointments,
  findBarber,
  findClient,
  nextStep,
  parseLocal,
  placementProblem,
  placementReason,
  toEvent,
  toLocalIso,
  type AgendaFilters,
  type ModelContext,
  appointmentGroups,
  linkedOf,
  isUnpaid,
  isUnconfirmed,
  teamIds,
} from "./calendarModel";
import { CLIENT_TYPE_KEYS, STATUS_KEYS, type Appointment, type AppointmentPatch, type AppointmentStatus, type Barber, type BlockInput, type BlockOccurrence, type BlockScope, type CalendarDay, type PrepaidDecision, type TargetDay, type TeamFilter, type TimeBlock, type WaitlistEntry } from "./types";

/**
 * El calendario de la barbería: el día por barbero, la agenda como lista y
 * la ocupación del mes, con todo lo que se hace desde aquí —agendar, mover,
 * atender, cobrar, bloquear, vender— en drawers del sistema. La barra
 * flotante concentra las acciones de pantalla; cada cita abre su detalle.
 *
 * Lo que la agenda propone se ve antes de aplicarse: los huecos sugeridos
 * del alta, a dónde iría cada cita en un reacomodo y el hueco que deja una
 * cancelación se pintan sobre la rejilla y se aceptan o se descartan.
 * Cualquier cambio deja un «Deshacer» en el toast y el porqué en el historial.
 *
 * El estado que se comparte (día, vista, filtro, cita abierta) vive en la
 * URL; los paneles de trabajo (crear, cobrar, bloquear…) en memoria.
 */

type Panel =
  | { kind: "create"; initial: CreateAppointmentInitial | null }
  | { kind: "assistant" }
  | { kind: "checkout"; appointment: Appointment }
  | { kind: "blockOptions"; block: TimeBlock }
  | { kind: "collections" }
  | { kind: "waitlist" }
  | { kind: "quickSale" }
  | { kind: "walkInSale" }
  | { kind: "walkInQueue" }
  | { kind: "gaps" }
  | { kind: "workHours"; barberId: string | null }
  | { kind: "timeOff"; focus: TimeOffFocus }
  | { kind: "day"; date: Date }
  | { kind: "removeBlock"; block: TimeBlock }
  | { kind: "blockScope"; change: BlockChange }
  | { kind: "confirm"; action: "cancel" | "noShow"; appointment: Appointment };

/** Un cambio a un bloqueo que se repite, a la espera de saber si es solo ese día o también los que siguen. */
type BlockChange =
  | { intent: "edit" | "remove"; block: TimeBlock; on: string }
  | { intent: "move"; block: TimeBlock; on: string; hours: { startTime: string; endTime: string }; title: string };

/** Un plan de reacomodo en pantalla, y el cambio que lo provocó (alargar una cita) si lo hubo. */
interface PendingReflow {
  plan: ReflowPlan;
  anchorPatch: AppointmentPatch | null;
}

/** Un hueco que dejó una cancelación y a quién de la lista de espera le serviría. */
interface FreedSlot {
  id: string;
  dateKey: string;
  barberId: string;
  start: Date;
  end: Date;
  matches: WaitlistEntry[];
}

const EMPTY_CATALOG = { barbers: [], clients: [], services: [], products: [] };
const EMPTY_DRAFT: CreateAppointmentDraft = { serviceIds: [], walkIn: false, notes: "", others: [] };

const suggestionId = (suggestion: SlotSuggestion): string => `suggest-${suggestion.barber.id}-${suggestion.start.getTime()}`;
/** Las mismas sugerencias, aunque la lista sea otra: así no se repinta la agenda por nada. */
const sameSuggestions = (a: readonly SlotSuggestion[], b: readonly SlotSuggestion[]): boolean =>
  a.length === b.length && a.every((item, index) => suggestionId(item) === suggestionId(b[index]) && item.reasonKey === b[index].reasonKey);
const sameDraft = (a: CreateAppointmentDraft, b: CreateAppointmentDraft): boolean =>
  a.clientId === b.clientId && a.guestId === b.guestId && a.walkIn === b.walkIn && a.notes === b.notes && a.others === b.others && a.serviceIds.join() === b.serviceIds.join();
/** Al reacomodar por retraso, cuánto se supone que le queda a quien está en silla. */
const RUNNING_LATE_GRACE_MINUTES = 10;
/** «14:30» de una hora del día; la medianoche siguiente se guarda como el último minuto de su día. */
const clockOf = (value: Date, day: Date): string => (isSameDay(value, day) ? format(value, "HH:mm") : "23:59");
/** El rato libre más corto que se marca al ver solo los huecos. */

export interface CalendarPageProps {
  /** El «ahora» de la línea roja y de la agenda de hoy. Inyectable para las pruebas. */
  now?: Date;
}

export function CalendarPage({ now }: CalendarPageProps = {}) {
  const t = useAppT();
  const navigate = useNavigate();
  const { current, formatDate, weekStartsOn } = useLocale();
  const formatMoney = useMoney();
  // Lo que el rol deja ver y hacer aquí. Los barberos ven solo su columna y agendan con las
  // reglas de la casa; dueño, administrador y recepción pueden pisar citas y horarios.
  const access = useAccess();
  const can = React.useMemo(() => calendarAccess(access), [access]);
  const ownBarberId = can.ownBarberId;
  const enforceRules = !can.canForce;
  const createAppointment = useCreateAppointment();
  const returnToWaitlist = useReturnToWaitlist();
  /** La rejilla del día, para soltar en ella a quien espera. */
  const dropInRef = React.useRef<ScheduleDropIn>(null);
  const branchId = useActiveBranchId();
  // La hora de la sede, al minuto: la agenda se lee con ella aunque quien la abre esté en otra ciudad.
  const clock = useBranchClock(branchId, now);
  const nowDate = clock.now;
  const todayKey = format(nowDate, "yyyy-MM-dd");
  // «Hoy» con identidad estable: de él cuelgan la fecha, el catálogo del día y
  // todo lo que se memoriza con ellos. Uno nuevo en cada render los recalcula sin fin.
  const today = React.useMemo(() => parseISO(todayKey), [todayKey]);
  const state = useCalendarState(today);
  useDayRollover(`${branchId}:${clock.timeZone ?? ""}`, todayKey, state);
  const catalog = useCatalogQuery(branchId);
  const dayQuery = useDayQuery(branchId, state.dateKey);
  const offline = useAgendaOffline();
  const rhythm = useRhythmQuery(branchId);
  const waitlistQuery = useWaitlistQuery(branchId, null);
  // Con alcance propio, el día y la lista de espera llegan ya recortados a lo suyo: de ahí
  // salen la rejilla, el pulso, los contadores, la Agenda, los huecos y el asistente.
  const scopedDayData = React.useMemo(() => (dayQuery.data ? scopeDay(dayQuery.data, ownBarberId) : undefined), [dayQuery.data, ownBarberId]);
  const day = React.useMemo(() => ({ ...dayQuery, data: scopedDayData }) as typeof dayQuery, [dayQuery, scopedDayData]);
  const waitlistItems = React.useMemo(() => (waitlistQuery.data?.items ?? []).filter((entry) => waitlistInScope(entry, ownBarberId)), [waitlistQuery.data, ownBarberId]);
  // El filtro de equipo de la URL no aplica a un barbero: su columna y nada más.
  const pickedTeam = ownBarberId ?? state.team;
  const compact = useCompactViewport();
  const phone = usePhone();
  const update = useUpdateAppointment();
  const removeBlock = useRemoveBlock();
  const updateBlock = useUpdateBlock();
  const [searchParams] = useSearchParams();
  const [density, setDensity, slotHeight] = useCalendarDensity();
  const [columnWidths, setColumnWidth, resetColumnWidths] = useCalendarColumnWidths();
  const [cardPrefs, setCardPref, resetCardPrefs] = useCalendarCardPrefs();
  /* Llegar desde la ficha de un cliente («Crear cita») abre el alta con él ya elegido. */
  const [panel, setPanel] = React.useState<Panel | null>(() => {
    const clientId = searchParams.get("cliente");
    return clientId && can.canCreateAppointments ? { kind: "create", initial: { clientId } } : null;
  });
  /** Sube cuando el alta debe remontarse con otros datos (una propuesta aceptada). */
  const [createNonce, setCreateNonce] = React.useState(0);
  const [reflow, setReflow] = React.useState<PendingReflow | null>(null);
  const [suggestions, setSuggestions] = React.useState<readonly SlotSuggestion[]>([]);
  const [draft, setDraft] = React.useState<CreateAppointmentDraft>(EMPTY_DRAFT);
  // Dónde va a quedar la cita que se está creando: se marca en la agenda.
  const [createPreview, setCreatePreview] = React.useState<CreatePreview | null>(null);
  // Lo mismo con la ausencia o el bloqueo que se está agregando.
  const [timeOffPreview, setTimeOffPreview] = React.useState<TimeOffPreview | null>(null);
  const [freed, setFreed] = React.useState<FreedSlot[]>([]);
  /** Lo último que se movió, para la tecla Z. */
  const undoRef = React.useRef<(() => void) | null>(null);
  /** En el teléfono, lo que estaba abierto antes: «Atrás» y «Cancelar» vuelven ahí. */
  const trail = usePanelTrail<{ panel: Panel | null; appointmentId: string | null }>(compact);
  const remember = React.useCallback(() => {
    const isDialog = panel?.kind === "confirm" || panel?.kind === "removeBlock" || panel?.kind === "blockScope" || panel?.kind === "blockOptions";
    if ((panel && !isDialog) || (!panel && state.appointmentId)) trail.push({ panel, appointmentId: state.appointmentId });
  }, [panel, state.appointmentId, trail]);
  /**
   * En escritorio la lista de espera se queda al lado: al abrir una cita u otro panel cede el sitio
   * (nunca hay dos) y vuelve cuando ese se cierra.
   */
  const [keepsWaitlist, setKeepsWaitlist] = React.useState(false);
  const behind = (): Panel | null => (keepsWaitlist && !compact && panel?.kind !== "waitlist" ? { kind: "waitlist" } : null);
  const closePanel = () => {
    trail.clear();
    setPanel(behind());
  };
  /** Salir de una ventana sin terminar: a la de antes, si la había. */
  const back = () => {
    const last = trail.pop();
    setReceiptFor(null);
    if (panel?.kind === "waitlist") setKeepsWaitlist(false);
    setPanel(last?.panel ?? behind());
    if (last || !panel) state.openAppointment(last?.appointmentId ?? null);
  };
  /** La cita recién cobrada: su panel abre en el recibo. */
  const [receiptFor, setReceiptFor] = React.useState<string | null>(null);
  // Tocar un día en la Semana o el Mes no lleva a la rejilla: abre el panel del día al lado.
  const openDayPanel = React.useCallback(
    (date: Date) => {
      state.openAppointment(null);
      state.setDate(date);
      setPanel({ kind: "day", date });
    },
    [state]
  );
  const dayPanelDate = panel?.kind === "day" ? panel.date : null;

  // Un solo panel a la vez junto a la agenda: abrir una cita cierra lo que hubiera, y al revés.
  const openAppointment = React.useCallback(
    (appointment: Appointment) => {
      if (!can.canViewAppointments) return void toast.warning(t("calendar.permission.view"));
      trail.clear();
      setPanel(null);
      state.openAppointment(appointment.id);
    },
    [state, trail, can.canViewAppointments, t]
  );
  const openPanel = React.useCallback(
    (next: Panel) => {
      // A un alta se llega desde muchos sitios (un hueco, la espera, Clipper, el teclado): el permiso se mira aquí, una vez.
      if (next.kind === "create" && !can.canCreateAppointments) return void toast.warning(t("calendar.permission.create"));
      remember();
      state.openAppointment(null);
      setPanel(next);
    },
    [state, remember, can.canCreateAppointments, t]
  );
  // «Agendar» desde el buscador estando ya en el calendario: la ruta es la misma, así que se mira cada llegada.
  const { key: arrival } = useLocation();
  const seenArrival = React.useRef(arrival);
  React.useEffect(() => {
    if (arrival === seenArrival.current) return;
    const clientId = searchParams.get("cliente");
    const timer = window.setTimeout(() => {
      seenArrival.current = arrival;
      if (clientId && panel?.kind !== "create") openPanel({ kind: "create", initial: { clientId } });
    });
    return () => window.clearTimeout(timer);
  }, [arrival, searchParams, panel, openPanel]);
  /**
   * Antes de cobrar, un aviso (no un freno): si el mismo barbero tiene otra cita que ya sentó antes que
   * esta y sigue sin cobrar —se le pasó cobrarla—, se dice cuál y se puede ir a cobrar esa primero.
   * Las de su misma visita (enlazadas) no cuentan: se cobran juntas.
   */
  const [checkoutWarning, setCheckoutWarning] = React.useState<{ appointment: Appointment; open: readonly Appointment[] } | null>(null);
  const startCheckout = React.useCallback(
    (appointment: Appointment, { fromCreate = false }: { fromCreate?: boolean } = {}) => {
      const open = (day.data?.appointments ?? []).filter(
        (item) => item.id !== appointment.id && item.barberId === appointment.barberId && item.status === "seated" && appointmentStart(item) < appointmentStart(appointment) && !(appointment.linkId && item.linkId === appointment.linkId)
      );
      if (open.length > 0) {
        setCheckoutWarning({ appointment, open });
        return;
      }
      // Recién creada: el alta ya terminó, volver no la reabre.
      if (fromCreate) setPanel({ kind: "checkout", appointment });
      else openPanel({ kind: "checkout", appointment });
    },
    [day.data, openPanel]
  );
  const currentAppointment = React.useMemo(() => (can.canViewAppointments ? (day.data?.appointments.find((item) => item.id === state.appointmentId) ?? null) : null), [day.data, state.appointmentId, can.canViewAppointments]);
  // Al cobrar una cita enlazada, las otras sin cobrar de su grupo se ofrecen juntas.
  const checkoutAppointment = panel?.kind === "checkout" ? panel.appointment : null;
  const checkoutCompanions = React.useMemo(
    () => (checkoutAppointment && day.data ? linkedOf(day.data.appointments, checkoutAppointment).filter((item) => item.id !== checkoutAppointment.id && isUnpaid(item)) : []),
    [checkoutAppointment, day.data]
  );
  // Otras citas del día sin cobrar (ya en la barbería) que se pueden sumar al cobro: dos de la familia, un amigo que paga.
  const checkoutCandidates = React.useMemo(
    () =>
      checkoutAppointment && day.data
        ? day.data.appointments.filter((item) => item.id !== checkoutAppointment.id && (item.status === "arrived" || item.status === "seated") && !checkoutCompanions.some((companion) => companion.id === item.id))
        : [],
    [checkoutAppointment, checkoutCompanions, day.data]
  );
  // Si la cita está enlazada, el panel enseña todas las de su grupo.
  const currentLinked = React.useMemo(() => (currentAppointment && day.data ? linkedOf(day.data.appointments, currentAppointment) : []), [currentAppointment, day.data]);
  // «Ver en la agenda»: resalta las enlazadas y lleva la rejilla hasta la primera, que puede estar
  // fuera de la vista (la agenda abre en la mañana y el panel tapa la mitad).
  const showLinkedInAgenda = React.useCallback(() => {
    state.setShowLinked(true);
    const first = [...currentLinked].sort((a, b) => appointmentStart(a).getTime() - appointmentStart(b).getTime())[0];
    if (!first) return;
    const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Dos cuadros: el primero pinta el resaltado, el segundo ya tiene la tarjeta en su sitio.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-schedule-event="${CSS.escape(first.id)}"]`)?.scrollIntoView({ block: "center", inline: "nearest", behavior: reduced ? "auto" : "smooth" }))
    );
  }, [currentLinked, state]);
  // Con qué se puede enlazar: las demás citas vivas del día que no van ya con ella.
  const linkCandidates = React.useMemo(
    () => (currentAppointment && day.data ? candidatesFor(day.data.appointments, currentAppointment) : []),
    [currentAppointment, day.data]
  );

  const patch = React.useCallback(
    (appointment: Appointment, changes: AppointmentPatch, done?: (updated: Appointment) => void) => {
      if (!can.canEditAppointments) return void toast.warning(t("calendar.permission.edit"));
      update.mutate(
        { id: appointment.id, patch: changes },
        {
          onSuccess: (updated) => done?.(updated),
          onError: toastError,
        }
      );
    },
    [update, can.canEditAppointments, t]
  );

  /** Un cambio que se puede deshacer: el toast lo ofrece y la tecla Z lo recuerda. */
  const patchWithUndo = React.useCallback(
    (appointment: Appointment, changes: AppointmentPatch, revert: AppointmentPatch, title: string, description: string) => {
      patch(appointment, changes, (updated) => {
        const undo = () => {
          undoRef.current = null;
          patch(updated, revert, () => toast.success(t("calendar.undone")));
        };
        undoRef.current = undo;
        toast.success(title, { description, action: { label: t("calendar.undo"), onClick: undo } });
      });
    },
    [patch, t]
  );

  /** Cambia el enlace de varias citas de una vez; el aviso y la tecla Z lo deshacen. */
  const relink = React.useCallback(
    (changes: readonly LinkChange[], title: string, description: string) => {
      if (changes.length === 0) return;
      changes.forEach(({ item, linkId }) => patch(item, { linkId }));
      const undo = () => {
        undoRef.current = null;
        changes.forEach(({ item }) => patch(item, { linkId: item.linkId ?? null }));
        toast.success(t("calendar.undone"));
      };
      undoRef.current = undo;
      toast.success(title, { description, action: { label: t("calendar.undo"), onClick: undo } });
    },
    [patch, t]
  );

  /** Sacar una cita de su grupo. Si solo quedaba otra, esa también queda suelta. */
  const unlinkAppointment = React.useCallback(
    (appointment: Appointment) => {
      relink(unlinkChanges(day.data?.appointments ?? [], appointment), t("calendar.link.unlinked"), t("calendar.link.unlinkedHint"));
    },
    [day.data, relink, t]
  );

  /** Enlazar una cita con otra: si alguna ya tenía grupo, los dos grupos quedan en uno. */
  const linkAppointments = React.useCallback(
    (appointment: Appointment, target: Appointment) => {
      const { changes, count } = linkChanges(day.data?.appointments ?? [], appointment, target);
      relink(changes, t("calendar.link.linked"), t("calendar.link.linkedHint", { count }));
    },
    [day.data, relink, t]
  );

  const changeStatus = React.useCallback(
    (appointment: Appointment, status: AppointmentStatus) => {
      if (status === "paid") {
        startCheckout(appointment);
        return;
      }
      patch(appointment, { status }, (updated) => {
        const client = attendeeName(catalog.data ?? EMPTY_CATALOG, updated);
        toast.success(t("calendar.statusChanged"), {
          description: t("calendar.statusChangedHint", { client: client ?? "", status: t(STATUS_KEYS[updated.status]) }),
        });
      });
    },
    [catalog.data, startCheckout, patch, t]
  );

  // Las franjas del día (con las excepciones de la semana) pisan el horario
  // fijo del catálogo: así el calendario enseña lo que de verdad se trabaja.
  const dayCatalog = React.useMemo(
    () => (catalog.data ? scopeCatalog({ ...catalog.data, barbers: applyDayHours(catalog.data.barbers, state.date, day.data?.hours) }, ownBarberId) : null),
    [catalog.data, day.data?.hours, state.date, ownBarberId]
  );
  const ctx = React.useMemo<ModelContext | null>(
    () =>
      dayCatalog
        ? {
            t,
            intl: current.intl,
            formatMoney,
            catalog: dayCatalog,
            now: nowDate,
            colorBy: state.colorBy,
            card: cardPrefs,
            access: can,
            onNextStep: (appointment) => {
              const step = nextStep(appointment.status);
              if (step) changeStatus(appointment, step.status);
            },
          }
        : null,
    [dayCatalog, changeStatus, current.intl, formatMoney, nowDate, state.colorBy, cardPrefs, can, t]
  );

  const barbers = React.useMemo(() => dayCatalog?.barbers ?? [], [dayCatalog]);
  // A quién se puede elegir en la tira de la pantalla chica: los que trabajan ese día y quien ya se esté mirando.
  const stripBarbers = React.useMemo(() => {
    if (!isDayLike(state.view) || pickedTeam === "all") return barbers;
    const shown = new Set([...visibleBarbers(barbers, "working", state.date), ...visibleBarbers(barbers, pickedTeam, state.date)].map((barber) => barber.id));
    return barbers.filter((barber) => shown.has(barber.id));
  }, [barbers, state.view, state.date, pickedTeam]);
  const dayTeam = isDayLike(state.view) && day.data?.date === state.dateKey ? teamOnDay(barbers, pickedTeam, state.date, day.data.appointments) : pickedTeam;
  useOccupancyNotice(branchId, scopedDayData, todayKey, isDayLike(state.view) && scopedDayData?.date === state.dateKey);
  const team = dayTeam;
  const pulse = React.useMemo(() => (day.data && dayCatalog ? dayPulse(day.data.appointments, dayCatalog, nowDate) : null), [day.data, dayCatalog, nowDate]);
  const brief = React.useMemo(() => (day.data && dayCatalog ? dayBrief(day.data, dayCatalog, state.date, nowDate) : null), [day.data, dayCatalog, state.date, nowDate]);

  // La semana y el mes cuentan y filtran sobre todas sus citas, no sobre las del día elegido.
  const period = React.useMemo(() => periodRange(state.date, state.view, weekStartsOn), [state.date, state.view, weekStartsOn]);
  const range = useRangeQuery(branchId, period.from, period.to, !isDayLike(state.view));
  const listed = isDayLike(state.view) ? day.data?.appointments : range.data?.items;
  const filterPulse = React.useMemo(() => (dayCatalog ? dayPulse(listed ?? [], dayCatalog, nowDate) : null), [listed, dayCatalog, nowDate]);

  // Los servicios del catálogo con el color de sus tarjetas y cuántas citas vivas tienen hoy: filtro y leyenda a la vez.
  const serviceOptions = React.useMemo<ServiceFilterOption[]>(() => {
    if (!dayCatalog) return [];
    const active = (listed ?? []).filter(isActive);
    const order = serviceCategories(dayCatalog);
    return [...dayCatalog.services]
      .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name))
      .map((service) => ({ id: service.id, name: service.name, color: serviceColor(dayCatalog, service.id) ?? 1, count: active.filter((item) => item.serviceIds.includes(service.id)).length }));
  }, [dayCatalog, listed]);
  // Los recursos especiales: cuántas citas de hoy los ocupan y si alguna vez se piden más de los que hay.
  const resourcesQuery = useResourcesQuery();
  const resourceOptions = React.useMemo<ResourceFilterOption[]>(() => {
    if (!dayCatalog) return [];
    const appointments = listed ?? [];
    return (resourcesQuery.data?.items ?? []).map((resource) => {
      const usage = resourceDay(resource, appointments, dayCatalog);
      const names = resource.serviceIds.map((id) => dayCatalog.services.find((service) => service.id === id)?.name).filter(Boolean);
      return { id: resource.id, name: resource.name, serviceIds: resource.serviceIds, servicesLabel: names.join(", "), count: new Set(usage.uses.map((use) => use.appointment.id)).size, clashes: isDayLike(state.view) ? usage.clashes.length : 0 };
    });
  }, [dayCatalog, listed, state.view, resourcesQuery.data]);
  // Los tipos de cliente, en el orden de la escalera y con cuántas citas vivas tiene cada uno hoy.
  const clientTypeOptions = React.useMemo<ClientTypeFilterOption[]>(() => {
    if (!dayCatalog) return [];
    const active = (listed ?? []).filter(isActive);
    return CLIENT_TYPE_ORDER.map((type) => ({ id: type, label: t(CLIENT_TYPE_KEYS[type]), count: active.filter((item) => appointmentClientType(dayCatalog, item) === type).length }));
  }, [dayCatalog, listed, t]);
  const filters = React.useMemo<AgendaFilters>(
    () => ({ stages: state.focuses, serviceIds: state.serviceIds, clientTypes: state.clientTypes, unconfirmed: state.unconfirmedOnly }),
    [state.focuses, state.serviceIds, state.clientTypes, state.unconfirmedOnly]
  );
  const lens = React.useMemo(
    () => periodLens({ filters, now: nowDate, catalog: dayCatalog ?? EMPTY_CATALOG, appointments: listed ?? [], linkedOnly: state.showLinked, freeOnly: state.freeOnly, timeOffOnly: state.timeOffOnly.length > 0 }),
    [filters, nowDate, dayCatalog, listed, state.showLinked, state.freeOnly, state.timeOffOnly.length]
  );

  // Barra flotante o cabecera: lo decide la persona en «Personalización».
  const [actionsPlacement] = useActionsPlacement();
  const railOwnsActions = actionsPlacement === "rail";
  // El buscador de la fila de arriba, junto a la vista: cerrado es solo la lupa.
  const [searchOpen, setSearchOpen] = React.useState(false);
  // En pantalla chica, los filtros y los ajustes de la vista se abren en su hoja: se llega desde «Filtros».
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [viewOptionsOpen, setViewOptionsOpen] = React.useState(false);
  // Lo que el layout pone junto a las acciones de toda pantalla (el agente): sin PageHeader, lo pinta la barra.
  const headerExtras = usePageHeaderExtras();
  const isDayView = isDayLike(state.view);
  // Con un solo barbero a la vista, la semana es su agenda por horas, no la tabla de ocupación del equipo.
  const weekBarberIds = teamIds(team);
  const weekBarber = weekBarberIds.length === 1 ? (ctx?.catalog.barbers.find((barber) => barber.id === weekBarberIds[0]) ?? null) : null;

  // El horario de trabajo lo ven todos (el barbero, el suyo); quién lo cambia lo decide el drawer.
  const absences = useAbsences(branchId);
  const pendingBlocks = useBlocksQuery(branchId, can.canDecideTimeOff || !isDayView);
  const pendingTimeOff = React.useMemo(() => {
    if (!can.canDecideTimeOff) return 0;
    const today = format(nowDate, "yyyy-MM-dd");
    return (absences.data?.items ?? []).filter((item) => item.status === "pending" && item.endDate >= today).length + (pendingBlocks.data?.items ?? []).filter((block) => block.status === "pending" && block.endDate >= today).length;
  }, [absences.data, pendingBlocks.data, can.canDecideTimeOff, nowDate]);
  const filterCount = state.focuses.length + state.serviceIds.length + state.clientTypes.length + (state.unconfirmedOnly ? 1 : 0) + (state.freeOnly ? 1 : 0) + (state.showLinked ? 1 : 0) + state.timeOffOnly.length;
  const allActions = React.useMemo(
    () => [
      ...(compact
        ? compactActions({
            t,
            search: () => setSearchOpen(true),
            filters: { count: filterCount, open: () => setFiltersOpen(true) },
            viewOptions: () => setViewOptionsOpen(true),
            assistant: () => openPanel({ kind: "assistant" }),
            block: can.canCreateBlock ? () => openPanel({ kind: "timeOff", focus: { type: "add", kind: "block", barberId: teamIds(team).length === 1 ? team : null } }) : undefined,
          })
        : []),
      ...calendarRailActions(t, {
        create: can.canCreateAppointments ? () => openPanel({ kind: "create", initial: null }) : undefined,
        quickSale: () => openPanel({ kind: "quickSale" }),
        walkInSale: () => openPanel({ kind: "walkInSale" }),
        walkInQueue: () => openPanel({ kind: "walkInQueue" }),
        collections: () => openPanel({ kind: "collections" }),
        workHours: () => openPanel({ kind: "workHours", barberId: null }),
        waitlist: isDayView
          ? () => {
              setKeepsWaitlist(true);
              openPanel({ kind: "waitlist" });
            }
          : undefined,
        gaps: () => openPanel({ kind: "gaps" }),
        timeOff: () => openPanel({ kind: "timeOff", focus: null }),
      }, {
        // Los mismos de «Filtros», y valen en las cuatro vistas.
        unconfirmed: { active: state.unconfirmedOnly, toggle: () => state.setUnconfirmedOnly(!state.unconfirmedOnly) },
        freeOnly: { active: state.freeOnly, toggle: () => state.setFreeOnly(!state.freeOnly) },
        linked: { active: state.showLinked, toggle: () => state.setShowLinked(!state.showLinked) },
      }, compact ? pendingTimeOff : 0),
    ],
    [openPanel, t, state, compact, isDayView, filterCount, can.canCreateBlock, can.canCreateAppointments, team, pendingTimeOff]
  );
  // En pantalla chica todo va junto a la fecha, y a la barra le queda la principal.
  const railActions = React.useMemo(() => (compact ? allActions.filter((action) => action.primary) : allActions), [allActions, compact]);

  useCalendarShortcuts({
    create: () => openPanel({ kind: "create", initial: null }),
    today: () => state.setDate(nowDate),
    agenda: () => state.setView("agenda"),
    day: () => state.setView("day"),
    week: () => state.setView("week"),
    month: () => state.setView("month"),
    previous: () => state.setDate(addDays(state.date, -1)),
    next: () => state.setDate(addDays(state.date, 1)),
    undo: () => undoRef.current?.(),
    assistant: () => openPanel({ kind: "assistant" }),
    gaps: () => openPanel({ kind: "gaps" }),
  });

  // Tocar un bloqueo: si espera aprobación o es una ausencia, su revisión; si quien mira agenda sin
  // las reglas (todos menos el barbero de comisión), qué hacer con él; si no, quitarlo cuando puede.
  const openBlock = (block: TimeBlock) => {
    if (block.status === "pending") return openPanel({ kind: "timeOff", focus: { type: "block", id: block.id } });
    if (block.id.startsWith(ABSENCE_BLOCK_PREFIX)) return openPanel({ kind: "timeOff", focus: { type: "absence", id: block.id.slice(ABSENCE_BLOCK_PREFIX.length) } });
    if (canEditBlock(can, block)) return setPanel({ kind: "blockOptions", block });
    if (canRemoveBlock(can, block)) askRemoveBlock(block);
  };
  /** Quitar un bloqueo: uno que se repite pregunta primero qué días. `on` es el día que se tocó. */
  const askRemoveBlock = (block: TimeBlock, on = state.dateKey) => setPanel(isBlockSeries(block) ? { kind: "blockScope", change: { intent: "remove", block, on } } : { kind: "removeBlock", block });
  const editBlock = (block: TimeBlock, on = state.dateKey) =>
    isBlockSeries(block) ? setPanel({ kind: "blockScope", change: { intent: "edit", block, on } }) : openPanel({ kind: "timeOff", focus: { type: "add", kind: "block", barberId: block.barberId, block } });
  const onSlotClick = (slot: ScheduleSlot) => openPanel({ kind: "create", initial: { barberId: slot.resourceId, start: slot.start } });

  const blockChange = panel?.kind === "blockScope" ? panel.change : null;

  /* ------------------------------------------------------- mover y estirar */

  /** Si una tarjeta cabe donde se quiere soltar. Alargarla sobre citas que se pueden correr sí vale: se ofrece reacomodar. */
  // La cita como quedaría tras soltarla (otra hora, otro barbero u otra duración), contra los recursos especiales.
  const resources = resourcesQuery.data?.items;
  // Todo cambio se valida contra el día donde cae: el abierto en la agenda o, en la semana de un barbero, el día donde se suelta.
  const openDay = React.useMemo<TargetDay | null>(() => (day.data ? { data: day.data, date: state.date } : null), [day.data, state.date]);
  /** El barbero con el horario de ese día (sus excepciones de horario incluidas). */
  const barberOn = React.useCallback(
    (barberId: string, target: TargetDay): Barber | undefined => {
      const barber = ctx ? findBarber(ctx.catalog, barberId) : undefined;
      return barber ? applyDayHours([barber], target.date, target.data.hours)[0] : undefined;
    },
    [ctx]
  );

  const dropConflict = React.useCallback(
    (anchor: Appointment, drop: ScheduleDrop, target: TargetDay) => {
      if (!ctx || !resources?.length) return null;
      const moved = { ...anchor, start: toLocalIso(drop.start), barberId: drop.resourceId, durationMin: differenceInMinutes(drop.end, drop.start) };
      return resourceConflict(resources, target.data.appointments, ctx.catalog, moved);
    },
    [ctx, resources]
  );

  const validateDropOn = React.useCallback(
    (event: ScheduleEvent, drop: ScheduleDrop, target: TargetDay | null, anchor?: Appointment): string | null => {
      // Un barbero no pasa citas a la columna de otro, ni aunque la viera.
      if (ownBarberId && drop.resourceId !== ownBarberId) return t("calendar.clash.otherBarber");
      if (event.kind === "block") {
        const block = target?.data.blocks.find((item) => item.id === event.id.split("@")[0]) ?? day.data?.blocks.find((item) => item.id === event.id);
        if (drop.resourceId !== event.resourceId) return t("calendar.block.otherBarber", { name: (ctx && findBarber(ctx.catalog, event.resourceId)?.name.split(" ")[0]) ?? "" });
        return block && isBlockSeries(block) && !isSameDay(event.start, drop.start) ? t("calendar.block.seriesDay") : null;
      }
      if (!enforceRules || !ctx || !target) return null;
      const barber = barberOn(drop.resourceId, target);
      if (!barber) return null;
      const from = minutesOfDay(drop.start);
      const to = minutesOfDay(drop.end);
      const problem = placementProblem(target.data, barber, target.date, from, to, event.id);
      const original = anchor ?? target.data.appointments.find((item) => item.id === event.id);
      const isResize = drop.resourceId === event.resourceId && drop.start.getTime() === event.start.getTime();
      if (isResize && problem?.kind === "appointment") {
        const plan = original ? reflowPlan(target.data, barber, target.date, { ...original, durationMin: to - from }, to) : null;
        // Si todo lo que pisa se puede correr, el plan lo resuelve; si no, no cabe.
        if (plan && clashingAppointments(target.data.appointments, barber.id, target.date, from, to, event.id).every((item) => plan.moves.some((move) => move.appointment.id === item.id))) return null;
      }
      return placementReason(problem, ctx, barber) ?? (original ? resourceReason(dropConflict(original, drop, target), ctx) : null);
    },
    [barberOn, ctx, day.data, dropConflict, enforceRules, ownBarberId, t]
  );
  const validateDrop = React.useCallback((event: ScheduleEvent, drop: ScheduleDrop) => validateDropOn(event, drop, openDay), [validateDropOn, openDay]);

  /** Sin reglas el cambio entra igual, pero se avisa de sobre qué quedó. */
  const overlapNote = (appointment: Appointment, barberId: string, from: number, to: number, target: TargetDay): string | null => {
    if (enforceRules || !ctx) return null;
    const barber = barberOn(barberId, target);
    const drop: ScheduleDrop = { resourceId: barberId, start: atMinutes(target.date, from), end: atMinutes(target.date, to) };
    return barber ? (placementReason(placementProblem(target.data, barber, target.date, from, to, appointment.id), ctx, barber) ?? resourceReason(dropConflict(appointment, drop, target), ctx)) : null;
  };

  const saveBlockHours = (block: TimeBlock, input: BlockInput, title: string, occurrence?: BlockOccurrence) => {
    if (!ctx) return;
    const barber = findBarber(ctx.catalog, block.barberId);
    const clashes = day.data && (occurrence?.on ?? input.startDate) === state.dateKey ? blockClashes(day.data.appointments, block.barberId, parseClock(input.startTime), parseClock(input.endTime)) : 0;
    const hint = t("calendar.block.movedHint", { name: t(BLOCK_CATEGORY_KEYS[block.category]), barber: barber?.name.split(" ")[0] ?? "", time: `${clockLabel(input.startTime, ctx.intl)} – ${clockLabel(input.endTime, ctx.intl)}` });
    const description = clashes > 0 ? `${hint} ${t("calendar.block.clashNote", { count: clashes })}` : hint;
    updateBlock.mutate(
      { id: block.id, input, occurrence },
      {
        onSuccess: () => {
          closePanel();
          // Una serie partida en dos no se deshace con un solo cambio: se vuelve a editar.
          if (occurrence) {
            toast.success(title, { description });
            return;
          }
          const undo = () => {
            undoRef.current = null;
            updateBlock.mutate({ id: block.id, input: blockInputOf(block) }, { onSuccess: () => toast.success(t("calendar.undone")), onError: toastError });
          };
          undoRef.current = undo;
          toast.success(title, { description, action: { label: t("calendar.undo"), onClick: undo } });
        },
        onError: toastError,
      }
    );
  };

  /** Soltar un bloqueo en otra hora, o alargarlo por arriba o por abajo. */
  const onChangeBlock = (block: TimeBlock, event: ScheduleEvent, drop: ScheduleDrop) => {
    const on = format(event.start, "yyyy-MM-dd");
    const hours = { startTime: clockOf(drop.start, drop.start), endTime: clockOf(drop.end, drop.start) };
    const resized = differenceInMinutes(drop.end, drop.start) !== differenceInMinutes(event.end, event.start);
    const title = t(resized ? "calendar.block.resized" : "calendar.block.moved");
    if (isBlockSeries(block)) return setPanel({ kind: "blockScope", change: { intent: "move", block, on, hours, title } });
    const to = format(drop.start, "yyyy-MM-dd");
    saveBlockHours(block, { ...singleDayBlock(block, to), ...hours }, title);
  };

  /** Ya se sabe a qué días de la serie va el cambio. */
  const applyBlockScope = (change: BlockChange, scope: BlockScope) => {
    const { block, on } = change;
    const occurrence: BlockOccurrence = { scope, on };
    if (change.intent === "remove") {
      removeBlock.mutate(
        { id: block.id, occurrence },
        {
          onSuccess: () => {
            toast.success(t("calendar.block.removed"));
            closePanel();
          },
          onError: toastError,
        }
      );
      return;
    }
    const hours = change.intent === "move" ? change.hours : { startTime: block.startTime, endTime: block.endTime };
    const input = scope === "one" ? { ...singleDayBlock(block, on), ...hours } : seriesFrom(block, on, hours);
    if (change.intent === "move") return saveBlockHours(block, input, change.title, occurrence);
    openPanel({ kind: "timeOff", focus: { type: "add", kind: "block", barberId: block.barberId, block: { ...block, ...input }, occurrence } });
  };

  const onDropRejected = (_event: ScheduleEvent, _drop: ScheduleDrop, reason: string) => toast.error(t("calendar.clash.title"), { description: reason });

  const onMoveTo = (appointment: Appointment, drop: ScheduleDrop, target: TargetDay | null) => {
    if (!ctx) return;
    const barber = findBarber(ctx.catalog, drop.resourceId);
    const client = attendeeName(ctx.catalog, appointment);
    const note = target ? overlapNote(appointment, drop.resourceId, minutesOfDay(drop.start), minutesOfDay(drop.end), target) : null;
    // Si cambió de día, el aviso dice cuál: «jueves 23, 10:00 – 10:30».
    const range = formatClockRange(drop.start, drop.end, ctx.intl);
    const time = isSameDay(drop.start, appointmentStart(appointment)) ? range : `${formatDate(drop.start, { weekday: "long", day: "numeric" })}, ${range}`;
    const moved = t("calendar.movedHint", { client: client ?? "", barber: barber?.name ?? "", time });
    patchWithUndo(
      appointment,
      { start: toLocalIso(drop.start), barberId: drop.resourceId, force: !enforceRules },
      { start: appointment.start, barberId: appointment.barberId, force: true },
      t("calendar.moved"),
      note ? `${moved} ${note}.` : moved
    );
  };
  const onMove = (appointment: Appointment, drop: ScheduleDrop) => onMoveTo(appointment, drop, openDay);

  const onResizeOn = (appointment: Appointment, drop: ScheduleDrop, target: TargetDay | null) => {
    if (!ctx || !target) return;
    const minutes = differenceInMinutes(drop.end, drop.start);
    const barber = barberOn(appointment.barberId, target);
    const from = minutesOfDay(drop.start);
    // Desde el borde de arriba empieza a otra hora y termina a la misma: van juntas en un solo cambio.
    const fromTop = drop.start.getTime() !== appointmentStart(appointment).getTime();
    const start = fromTop ? { start: toLocalIso(drop.start) } : {};
    const client = attendeeName(ctx.catalog, appointment);
    // Si al alargarse pisa a quien viene después, se propone correr la cola en vez de rechazar.
    const pisa = barber ? clashingAppointments(target.data.appointments, barber.id, target.date, from, from + minutes, appointment.id) : [];
    // Quien agenda sin reglas alarga y ya; a quien las sigue se le propone correr la cola.
    const plan = !fromTop && enforceRules && barber && pisa.length > 0 ? reflowPlan(target.data, barber, target.date, { ...appointment, durationMin: minutes }, from + minutes) : null;
    if (plan) {
      // El aviso del reacomodo sale sobre el día que se reacomoda.
      if (!isSameDay(target.date, state.date)) state.setDate(target.date);
      setReflow({ plan, anchorPatch: { durationMin: minutes } });
      return;
    }
    const note = overlapNote(appointment, appointment.barberId, from, from + minutes, target);
    const resized = t("calendar.resizedHint", { client: client ?? "", minutes });
    patchWithUndo(appointment, { ...start, durationMin: minutes, force: !enforceRules }, { ...(fromTop && { start: appointment.start }), durationMin: appointment.durationMin, force: true }, t("calendar.resized"), note ? `${resized} ${note}.` : resized);
  };
  const onResize = (appointment: Appointment, drop: ScheduleDrop) => onResizeOn(appointment, drop, openDay);

  /* ------------------------------------------------------------ reacomodo */

  /** La cola de un barbero que va con retraso: lo que está en silla se alarga y empuja a los demás. */
  const barberHandlers: BarberMenuHandlers = {
    onViewBarber: can.canViewTeam ? (barber) => navigate(`/usuarios/miembros/${barber.id}`) : undefined,
    onEditBarber: can.canEditTeam ? (barber) => navigate(`/usuarios/miembros/${barber.id}?editar=1`) : undefined,
    onBlockBarber: can.canCreateBlock ? (barber) => openPanel({ kind: "timeOff", focus: { type: "add", kind: "block", barberId: barber.id } }) : undefined,
  };
  const planForBarber = (barber: Barber) => {
    if (!day.data) return;
    const seated = day.data.appointments
      .filter((item) => item.barberId === barber.id && item.status === "seated" && isSameDay(appointmentStart(item), state.date))
      .sort((a, b) => appointmentStart(b).getTime() - appointmentStart(a).getTime())[0];
    const anchor = seated ?? day.data.appointments.filter((item) => item.barberId === barber.id && item.status === "arrived").sort((a, b) => appointmentStart(a).getTime() - appointmentStart(b).getTime())[0];
    if (!anchor) {
      toast(t("calendar.reflow.nothing"));
      return;
    }
    const scheduledEnd = minutesOfDay(appointmentEnd(anchor));
    const nowMin = isSameDay(nowDate, state.date) ? minutesOfDay(nowDate) : null;
    // Quien ya está en silla termina, como pronto, en un rato; quien sigue esperando aún tiene todo su servicio por delante.
    const anchorEnd = nowMin === null ? scheduledEnd : anchor.status === "seated" ? Math.max(scheduledEnd, nowMin + RUNNING_LATE_GRACE_MINUTES) : Math.max(scheduledEnd, nowMin + anchor.durationMin);
    const plan = reflowPlan(day.data, barber, state.date, anchor, anchorEnd);
    if (!plan) {
      toast(t("calendar.reflow.nothing"));
      return;
    }
    setReflow({ plan, anchorPatch: null });
  };

  const applyReflow = async () => {
    if (!reflow || !ctx) return;
    const { plan, anchorPatch } = reflow;
    setReflow(null);
    const moved: { appointment: Appointment; previous: string }[] = [];
    try {
      // De la última a la primera: así ninguna pisa a la siguiente mientras se corren.
      for (const move of [...plan.moves].reverse()) {
        const updated = await update.mutateAsync({
          id: move.appointment.id,
          patch: { start: toLocalIso(moveStart(plan, move)), force: !enforceRules, reason: t("calendar.reflow.reason", { minutes: move.to - move.from }), actor: "assistant" },
        });
        moved.push({ appointment: updated, previous: move.appointment.start });
      }
      const anchorBefore = plan.anchor.durationMin;
      const anchorAfter = anchorPatch ? await update.mutateAsync({ id: plan.anchor.id, patch: anchorPatch }) : null;
      const undo = () => {
        undoRef.current = null;
        if (anchorAfter) patch(anchorAfter, { durationMin: anchorBefore, force: true });
        for (const item of [...moved].reverse()) patch(item.appointment, { start: item.previous, force: true });
        toast.success(t("calendar.undone"));
      };
      undoRef.current = undo;
      toast.success(t("calendar.reflow.applied"), { description: t("calendar.reflow.appliedHint", { count: moved.length }), action: { label: t("calendar.undo"), onClick: undo } });
    } catch (error) {
      toastError(error);
    }
  };

  /* -------------------------------------------- lo que se pinta encima */

  const reflowGhosts = React.useMemo<ScheduleEvent[]>(() => {
    if (!reflow || !ctx || !isSameDay(reflow.plan.date, state.date)) return [];
    const { plan, anchorPatch } = reflow;
    const badge = { label: t("calendar.reflow.badge"), tone: "primary" as const };
    const asGhost = (appointment: Appointment, start: Date, end: Date, note: string): ScheduleEvent => ({
      ...toEvent(appointment, ctx),
      id: `ghost-${appointment.id}`,
      start,
      end,
      ghost: true,
      badge,
      note,
      action: undefined,
      urgent: undefined,
      warning: undefined,
      markers: [],
      faded: false,
      locked: true,
    });
    const anchorStart = appointmentStart(plan.anchor);
    const anchor = anchorPatch?.durationMin ? [asGhost(plan.anchor, anchorStart, atMinutes(plan.date, plan.anchorEnd), t("calendar.resizedHint", { client: attendeeName(ctx.catalog, plan.anchor) ?? "", minutes: anchorPatch.durationMin }))] : [];
    return [
      ...anchor,
      ...plan.moves.map((move) => asGhost(move.appointment, moveStart(plan, move), atMinutes(plan.date, move.to + move.appointment.durationMin), t("calendar.reflow.reason", { minutes: move.to - move.from }))),
    ];
  }, [reflow, ctx, state.date, t]);

  const suggestionGhosts = React.useMemo<ScheduleEvent[]>(() => {
    if (!ctx || panel?.kind !== "create") return [];
    const client = draft.clientId ? findClient(ctx.catalog, draft.clientId) : undefined;
    // El hueco ya elegido no se repite como sugerencia: va marcado aparte.
    const chosen = (suggestion: SlotSuggestion) => createPreview !== null && createPreview.barberId === suggestion.barber.id && createPreview.start.getTime() === suggestion.start.getTime();
    return suggestions.filter((suggestion) => !chosen(suggestion)).map((suggestion) => ({
      id: suggestionId(suggestion),
      resourceId: suggestion.barber.id,
      start: suggestion.start,
      end: suggestion.end,
      kind: "appointment",
      title: client?.name ?? t("calendar.suggest.slot"),
      note: t(suggestion.reasonKey, suggestion.reasonParams),
      tone: "primary",
      badge: { label: t("calendar.suggest.badge"), tone: "primary" },
      ghost: true,
      locked: true,
    }));
  }, [ctx, draft.clientId, panel?.kind, suggestions, createPreview, t]);

  // Lo que se está creando, en su sitio: llena, con borde discontinuo y halo de marca. La cita en
  // «Crear cita»; la ausencia o el bloqueo en su panel (en cada día que le toca, a sus horas o su jornada).
  const previewGhosts = React.useMemo<ScheduleEvent[]>(() => {
    if (!ctx) return [];
    const badge = { label: t("calendar.createV.creating"), tone: "primary" as const };
    if (panel?.kind === "create") {
      // La que se está armando y, si van varias, las demás del grupo en su sitio.
      const held = heldAppointments(draft.others, ctx.catalog, branchId).map((item) => ({ ...item, start: appointmentStart(item), end: appointmentEnd(item), active: false }));
      const current = createPreview ? [{ ...createPreview, id: "create-preview", active: true }] : [];
      return [...current, ...held]
        .filter((item) => isSameDay(item.start, state.date))
        .map((item) => {
          const client = item.clientId ? findClient(ctx.catalog, item.clientId) : undefined;
          const services = item.serviceIds.map((id) => ctx.catalog.services.find((service) => service.id === id)?.name).filter(Boolean);
          return { id: item.id, resourceId: item.barberId, start: item.start, end: item.end, kind: "appointment", title: client?.guests?.find((guest) => guest.id === item.guestId)?.name ?? client?.name ?? t("calendar.createV.newAppointment"), note: services.join(" + ") || undefined, tone: "primary", badge, ghost: true, active: item.active, locked: true };
        });
    }
    if (panel?.kind === "timeOff" && timeOffPreview) {
      const barber = findBarber(ctx.catalog, timeOffPreview.barberId);
      const hours = day.data?.hours?.[timeOffPreview.barberId] ?? (barber ? workingHoursOn(barber, state.date) : []);
      const span = previewSpanOn(timeOffPreview, state.date, hours);
      if (!span) return [];
      return [{ id: "create-preview", resourceId: timeOffPreview.barberId, start: atMinutes(state.date, parseClock(span.start)), end: atMinutes(state.date, parseClock(span.end)), kind: "appointment", title: timeOffPreview.label, note: barber?.name, tone: "primary", badge, ghost: true, active: true, locked: true }];
    }
    return [];
  }, [ctx, panel?.kind, createPreview, draft.others, branchId, timeOffPreview, day.data, state.date, t]);

  // La agenda se desplaza hasta lo que se arma cada vez que cambia de sitio (barbero, día u hora).
  // Al saltar de día se espera a que llegue su agenda: la rejilla se repinta y perdería el desplazamiento.
  const dayLoaded = !dayQuery.isFetching && dayQuery.data ? state.dateKey : null;
  const spot = previewGhosts.find((event) => event.id === "create-preview");
  const previewSpot = spot && dayLoaded ? `${spot.resourceId}-${spot.start.getTime()}-${dayLoaded}` : null;
  React.useEffect(() => {
    if (!previewSpot) return;
    const frame = requestAnimationFrame(() => {
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      document.querySelector('[data-schedule-event="create-preview"]')?.scrollIntoView?.({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [previewSpot]);

  // Al cambiar el día de lo que se arma, la agenda se va a ese día (solo cuando cambia: se puede mirar otro).
  const previewDay = createPreview ? toLocalIso(createPreview.start).slice(0, 10) : timeOffPreview ? timeOffPreview.startDate : null;
  const followedDay = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!previewDay) {
      followedDay.current = null;
      return;
    }
    if (previewDay === followedDay.current) return;
    followedDay.current = previewDay;
    if (previewDay !== state.dateKey) state.setDate(parseLocal(`${previewDay}T00:00`));
  }, [previewDay, state]);

  // Lo mismo con el barbero: si el filtro de equipo lo deja fuera, la agenda pasa a él. Al cerrar el
  // panel vuelve el filtro de antes, salvo que alguien lo haya cambiado mientras tanto.
  const previewBarberId = panel?.kind === "create" || panel?.kind === "timeOff" ? (timeOffPreview ?? createPreview)?.barberId ?? null : null;
  const teamBeforePreview = React.useRef<{ team: TeamFilter; set: TeamFilter } | null>(null);
  React.useEffect(() => {
    if (!ctx || ownBarberId) return;
    if (!previewBarberId) {
      const saved = teamBeforePreview.current;
      teamBeforePreview.current = null;
      if (saved && state.team === saved.set) state.setTeam(saved.team);
      return;
    }
    if (visibleBarbers(ctx.catalog.barbers, state.team, state.date).some((barber) => barber.id === previewBarberId)) return;
    teamBeforePreview.current = { team: teamBeforePreview.current?.team ?? state.team, set: previewBarberId };
    state.setTeam(previewBarberId);
  }, [ctx, ownBarberId, previewBarberId, state]);

  // «Solo huecos disponibles»: los ratos libres de quien se ve, como bloques que se tocan para agendar.
  const freeGhosts = React.useMemo<ScheduleEvent[]>(() => {
    if (!ctx || !day.data || !state.freeOnly || state.view !== "day") return [];
    return freeSlotEvents({ day: day.data, catalog: ctx.catalog, barbers: visibleBarbers(ctx.catalog.barbers, team, state.date), date: state.date, now: nowDate }, t);
  }, [ctx, day.data, nowDate, state.date, state.freeOnly, team, state.view, t]);

  const linkGroups = React.useMemo(() => appointmentGroups(day.data?.appointments ?? []), [day.data]);
  const fadedIds = React.useMemo(
    () =>
      new Set([
        ...(reflow && isSameDay(reflow.plan.date, state.date) ? [...reflow.plan.moves.map((move) => move.appointment.id), ...(reflow.anchorPatch ? [reflow.plan.anchor.id] : [])] : []),
        // Mirando solo los huecos, todas las citas se apagan.
        ...(state.freeOnly ? (day.data?.appointments ?? []).map((item) => item.id) : []),
        // Mirando solo ausencias o bloqueos (o una sola, desde su revisión), también.
        ...(state.timeOffOnly.length > 0 || state.timeOffFocus ? (day.data?.appointments ?? []).map((item) => item.id) : []),
        // Mirando las enlazadas, las sueltas se apagan.
        ...(state.showLinked ? (day.data?.appointments ?? []).filter((item) => !linkGroups.has(item.id)).map((item) => item.id) : []),
      ]),
    [reflow, state.date, state.freeOnly, state.timeOffOnly.length, state.timeOffFocus, state.showLinked, day.data, linkGroups]
  );

  // Las ausencias que esperan aprobación se ven rayadas en la columna del barbero (tocarlas abre su revisión).
  const absenceGhosts = React.useMemo<ScheduleEvent[]>(
    () => (ctx && state.view === "day" ? pendingAbsenceEvents(absences.data?.items ?? [], ctx.catalog.barbers, state.date, t) : []),
    [absences.data, ctx, state.date, state.view, t]
  );

  // Ver solo ausencias y/o bloqueos, como «solo huecos»: lo no elegido deja de pintarse (sigue ocupando su hueco).
  // O una sola, puesta a la vista desde su revisión («Ver en el calendario»): queda ella y nada más.
  const timeOffOnly = state.timeOffOnly;
  const shown = state.timeOffFocus;
  const onlyAbsences = timeOffOnly.includes("absences");
  const onlyBlocks = timeOffOnly.includes("blocks");
  const visibleAbsenceGhosts = React.useMemo(
    () => (shown ? absenceGhosts.filter((event) => shown.type === "absence" && event.id === `absence-${shown.id}`) : onlyAbsences ? absenceGhosts : []),
    [absenceGhosts, shown, onlyAbsences]
  );
  const hideBlock = React.useCallback(
    (block: TimeBlock) => {
      if (shown) return !(shown.type === "block" ? block.id === shown.id : block.id === `blk_abs_${shown.id}`);
      return timeOffOnly.length > 0 && (isAbsenceBlock(block) ? !onlyAbsences : !onlyBlocks);
    },
    [shown, timeOffOnly.length, onlyAbsences, onlyBlocks]
  );
  // Puesta a la vista desde su revisión: la rejilla va hasta ella (puede quedar fuera, a la derecha o más abajo).
  const shownEventIds = shown ? (shown.type === "block" ? [shown.id] : [`absence-${shown.id}`, `blk_abs_${shown.id}`]) : [];
  const shownKey = shown ? `${shown.type}:${shown.id}:${state.dateKey}:${visibleAbsenceGhosts.length}:${day.data?.blocks.length ?? 0}` : "";
  React.useEffect(() => {
    if (!shownKey) return;
    const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const target = shownEventIds.map((id) => document.querySelector<HTMLElement>(`[data-schedule-event="${CSS.escape(id)}"]`)).find(Boolean);
        target?.scrollIntoView({ block: "center", inline: "center", behavior: reduced ? "auto" : "smooth" });
      })
    );
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- la clave ya dice qué cambió
  }, [shownKey]);
  /** Las ausencias y los bloqueos de un día, sin pedir ese día: para contarlos en la semana y el mes. */
  const timeOffOf = React.useCallback(
    (date: Date, barberIds: readonly string[], kinds: readonly TimeOffKind[]) => {
      const wanted = (barberId: string) => (barberIds.length === 0 ? !ownBarberId || barberId === ownBarberId : barberIds.includes(barberId));
      const blocks = (pendingBlocks.data?.items ?? []).filter((block) => wanted(block.barberId) && blockAppliesOn(block, date) && kinds.includes(isAbsenceBlock(block) ? "absences" : "blocks")).length;
      return blocks + (kinds.includes("absences") ? pendingAbsenceEvents(absences.data?.items ?? [], catalog.data?.barbers ?? [], date, t).filter((event) => wanted(event.resourceId)).length : 0);
    },
    [pendingBlocks.data, absences.data, catalog.data, ownBarberId, t]
  );
  const timeOffOn = React.useCallback((date: Date, barberIds: readonly string[]) => timeOffOf(date, barberIds, timeOffOnly), [timeOffOf, timeOffOnly]);
  const timeOffFilter = React.useMemo(() => {
    if (!isDayView) {
      const dates = eachDayOfInterval({ start: parseISO(period.from), end: parseISO(period.to) });
      const count = (kind: TimeOffKind) => dates.reduce((sum, date) => sum + timeOffOf(date, [], [kind]), 0);
      return { selected: timeOffOnly, counts: { absences: count("absences"), blocks: count("blocks") } };
    }
    const blocks = day.data?.blocks ?? [];
    return { selected: timeOffOnly, counts: { absences: blocks.filter(isAbsenceBlock).length + absenceGhosts.length, blocks: blocks.filter((block) => !isAbsenceBlock(block)).length } };
  }, [day.data, absenceGhosts.length, timeOffOnly, isDayView, period, timeOffOf]);
  // En la semana de una persona las citas se apagan igual que en el día, y los huecos y lo pendiente se pintan en su columna.
  const isWeekFaded = React.useCallback((appointment: Appointment) => lens.mode === "free" || lens.mode === "timeOff" || (lens.mode === "match" && !lens.matches(appointment)), [lens]);
  const weekExtras = React.useCallback(
    ({ date, data, barber }: WeekDay) => [
      ...(state.freeOnly && dayCatalog ? freeSlotEvents({ day: data, catalog: dayCatalog, barbers: [barber], date, now: nowDate }, t) : []),
      ...(onlyAbsences ? pendingAbsenceEvents(absences.data?.items ?? [], [barber], date, t) : []),
    ],
    [state.freeOnly, dayCatalog, nowDate, onlyAbsences, absences.data, t]
  );
  // Lo que falta aprobar (ausencias y bloqueos), para el aviso junto al buscador: solo a quien decide.
  const shownLabel = React.useMemo(() => {
    if (!shown || !ctx) return null;
    if (shown.type === "absence") {
      const absence = absences.data?.items.find((item) => item.id === shown.id);
      return absence ? t("calendar.timeOff.whose", { kind: t(ABSENCE_KIND_KEYS[absence.kind]), name: absence.memberName.split(" ")[0] }) : t("calendar.timeOff.title");
    }
    const block = [...(pendingBlocks.data?.items ?? []), ...(day.data?.blocks ?? [])].find((item) => item.id === shown.id);
    return block ? `${t(BLOCK_CATEGORY_KEYS[block.category])} · ${findBarber(ctx.catalog, block.barberId)?.name.split(" ")[0] ?? ""}` : t("calendar.timeOff.title");
  }, [shown, ctx, absences.data, pendingBlocks.data, day.data, t]);

  const extraEvents = React.useMemo(() => [...freeGhosts, ...reflowGhosts, ...suggestionGhosts, ...previewGhosts, ...visibleAbsenceGhosts], [freeGhosts, reflowGhosts, suggestionGhosts, previewGhosts, visibleAbsenceGhosts]);

  const onSuggestions = React.useCallback((next: readonly SlotSuggestion[], nextDraft: CreateAppointmentDraft) => {
    setSuggestions((current) => (sameSuggestions(current, next) ? current : next));
    setDraft((current) => (sameDraft(current, nextDraft) ? current : nextDraft));
  }, []);

  const acceptProposal = (event: ScheduleEvent) => {
    if (event.id.startsWith("absence-")) {
      openPanel({ kind: "timeOff", focus: { type: "absence", id: event.id.slice("absence-".length) } });
      return;
    }
    if (event.id.startsWith("ghost-")) {
      void applyReflow();
      return;
    }
    if (event.id.startsWith("free-")) {
      openPanel({ kind: "create", initial: { barberId: event.resourceId, start: event.start } });
      return;
    }
    const suggestion = suggestions.find((item) => suggestionId(item) === event.id);
    if (!suggestion) return;
    setCreateNonce((value) => value + 1);
    setPanel({ kind: "create", initial: { ...draft, serviceId: draft.serviceIds[0], barberId: suggestion.barber.id, start: suggestion.start } });
  };

  /* ------------------------------------------------ huecos que se liberan */

  /** Al anular una cita, a quién de la lista de espera le serviría ese hueco. */
  const releaseSlot = (appointment: Appointment) => {
    if (!ctx) return;
    const start = appointmentStart(appointment);
    const end = appointmentEnd(appointment);
    const barber = findBarber(ctx.catalog, appointment.barberId);
    const matches = waitlistItems.filter((entry) => {
      const minutes = ctx.catalog.services.find((service) => service.id === entry.serviceId)?.durationMin ?? 30;
      const barberOk = entry.barberId === null || entry.barberId === appointment.barberId;
      const dayOk = fitsWindow(entry, start);
      return barberOk && dayOk && minutes <= appointment.durationMin;
    });
    const offer = (entry: WaitlistEntry) => openPanel({ kind: "create", initial: { waitlistId: entry.id, clientId: entry.clientId, serviceId: entry.serviceId, barberId: appointment.barberId, start } });
    toast(t("calendar.freed.title", { time: formatClockRange(start, end, ctx.intl), barber: barber?.name.split(" ")[0] ?? "" }), {
      description: matches.length > 0 ? t("calendar.freed.matches", { count: matches.length }) : t("calendar.freed.none"),
      action: matches[0] ? { label: t("calendar.freed.offer"), onClick: () => offer(matches[0]) } : undefined,
    });
    if (matches.length > 0) setFreed((current) => [...current, { id: appointment.id, dateKey: state.dateKey, barberId: appointment.barberId, start, end, matches }]);
  };

  const resourceAlerts = React.useMemo<Record<string, ScheduleResourceAlert>>(() => {
    if (!ctx || !day.data) return {};
    const alerts: Record<string, ScheduleResourceAlert> = {};
    for (const slot of freed) {
      // Solo mientras el hueco siga libre y se vea ese día.
      if (slot.dateKey !== state.dateKey || clashingAppointments(day.data.appointments, slot.barberId, state.date, minutesOfDay(slot.start), minutesOfDay(slot.end)).length > 0) continue;
      const entry = slot.matches[0];
      alerts[slot.barberId] = {
        label: t("calendar.freed.alert", { time: formatClock(slot.start, ctx.intl), count: slot.matches.length }),
        tone: "warning",
        onClick: () => openPanel({ kind: "create", initial: { waitlistId: entry.id, clientId: entry.clientId, serviceId: entry.serviceId, barberId: slot.barberId, start: slot.start } }),
      };
    }
    return alerts;
  }, [ctx, day.data, freed, openPanel, state.date, state.dateKey, t]);

  /* ------------------------------------------------------------ resto */

  // Lo mismo que hacen los botones del panel de la cita, para el clic derecho sobre la tarjeta.
  const runAppointmentAction = (action: AppointmentActionId, appointment: Appointment) => {
    if (action === "checkIn") changeStatus(appointment, "arrived");
    if (action === "seat") changeStatus(appointment, "seated");
    if (action === "pay") startCheckout(appointment);
    if (action === "ready") onBarberReady(appointment);
    if (action === "rebook") openPanel({ kind: "create", initial: { clientId: appointment.clientId, guestId: appointment.guestId, serviceId: appointment.serviceIds[0], barberId: appointment.barberId } });
    if (action === "noShow") openPanel({ kind: "confirm", action: "noShow", appointment });
    if (action === "cancel") openPanel({ kind: "confirm", action: "cancel", appointment });
  };

  const onBarberReady = (appointment: Appointment) =>
    patch(appointment, { barberReady: true }, (updated) => {
      const client = ctx ? findClient(ctx.catalog, updated.clientId) : undefined;
      const barber = ctx ? findBarber(ctx.catalog, updated.barberId) : undefined;
      toast.success(t("calendar.readyMarked"), { description: t("calendar.readyMarkedHint", { barber: barber?.name ?? "", client: client?.name ?? "" }) });
    });

  const scheduleFromWaitlist = (entry: WaitlistEntry, match?: WaitlistMatch) => {
    // Con un hueco ya encontrado, el alta abre con ese barbero y esa hora; si no, la hora se elige allí.
    openPanel({ kind: "create", initial: { waitlistId: entry.id, clientId: entry.clientId, serviceId: entry.serviceId, barberId: match?.barber.id ?? entry.barberId ?? undefined, start: match?.start } });
  };

  /** Alguien de la lista de espera se soltó en un hueco: queda agendado ahí, sin abrir nada. */
  const bookFromWaitlist = (event: ScheduleEvent, drop: ScheduleDrop) => {
    const entry = waitlistItems.find((item) => item.id === waitlistIdOf(event.id));
    if (!entry || !ctx || !openDay) return;
    const barber = barberOn(drop.resourceId, openDay);
    const problem = barber ? placementReason(placementProblem(openDay.data, barber, openDay.date, minutesOfDay(drop.start), minutesOfDay(drop.end)), ctx, barber) : null;
    createAppointment.mutate(
      { clientId: entry.clientId, barberId: drop.resourceId, serviceIds: [entry.serviceId], start: toLocalIso(drop.start), walkIn: false, repeat: "none", requestedBarberId: entry.barberId, notes: null, force: !enforceRules, waitlistId: entry.id },
      {
        onSuccess: () => {
          const hint = t("calendar.waitlist.bookedHint", { service: event.subtitle ?? "", barber: barber?.name ?? "", time: formatClockRange(drop.start, drop.end, ctx.intl) });
          toast.success(t("calendar.waitlist.booked", { client: event.title }), { description: problem ? `${hint} · ${problem}` : hint });
        },
        onError: toastError,
      }
    );
  };
  /** Una cita soltada sobre la lista: se cancela y la persona vuelve a esperar. Con un pago, se resuelve en la cita. */
  const sendToWaitlist = (appointment: Appointment) => {
    if (!ctx) return;
    returnToWaitlist.mutate(appointment.id, {
      onSuccess: () => toast.success(t("calendar.waitlist.returned", { client: findClient(ctx.catalog, appointment.clientId)?.name ?? "" }), { description: t("calendar.waitlist.returnedHint", { time: formatClock(appointmentStart(appointment), ctx.intl) }) }),
      onError: (error) => {
        if (!isApiError(error) || (error.details as { reason?: string } | undefined)?.reason !== "payment") return toastError(error);
        toast.warning(t("calendar.waitlist.hasPayment"), { description: t("calendar.waitlist.hasPaymentHint") });
        openAppointment(appointment);
      },
    });
  };

  const contextHandlers = { open: openAppointment, run: runAppointmentAction, openClient: (clientId: string) => navigate(`/clientes/${clientId}`), toWaitlist: can.canEditAppointments ? sendToWaitlist : undefined };

  /**
   * Cancelar la cita o marcar que no asistió, ya confirmado: el panel lo confirma en un popover junto
   * al botón (un modal sobre el panel queda mal); el clic derecho de la agenda, con el diálogo.
   */
  const closeAppointmentAs = (appointment: Appointment, action: "cancel" | "noShow", then?: () => void, prepaid?: PrepaidDecision) => {
    const status: AppointmentStatus = action === "cancel" ? "cancelled" : "no_show";
    const client = ctx ? (attendeeName(ctx.catalog, appointment) ?? "") : "";
    const amount = formatMoney(pendingPrepaid(appointment));
    patch(appointment, { status, ...(prepaid ? { prepaid } : {}) }, (updated) => {
      then?.();
      const money = prepaid ? t(prepaid === "refund" ? "calendar.prepaid.refunded" : "calendar.prepaid.kept", { amount }) : null;
      toast.success(t("calendar.statusChanged"), { description: [t("calendar.statusChangedHint", { client, status: t(STATUS_KEYS[status]) }), money].filter(Boolean).join(" · ") });
      // El hueco que deja se ofrece enseguida a la lista de espera.
      if (isSameDay(appointmentStart(updated), state.date) && appointmentEnd(updated) > nowDate) releaseSlot(updated);
    });
  };

  // Las confirmaciones son diálogos encima de lo que haya; lo demás ocupa el panel lateral.
  const sidePanelOpen = panel !== null && panel.kind !== "confirm" && panel.kind !== "removeBlock" && panel.kind !== "blockScope" && panel.kind !== "blockOptions";
  const confirm = panel?.kind === "confirm" ? panel : null;
  const confirmClient = confirm && ctx ? (attendeeName(ctx.catalog, confirm.appointment) ?? "") : "";
  const confirmPrepaid = confirm?.action === "cancel" ? pendingPrepaid(confirm.appointment) : 0;
  const asksPrepaid = confirmPrepaid > 0 && can.canDecidePrepaid;
  const runConfirm = (prepaid?: PrepaidDecision) => {
    if (!confirm) return;
    closeAppointmentAs(
      confirm.appointment,
      confirm.action,
      () => {
        closePanel();
        state.openAppointment(null);
      },
      prepaid
    );
  };
  const revenue = pulse ? { collected: formatMoney(pulse.collected), total: formatMoney(pulse.expected) } : null;
  const showReflow = reflow !== null && ctx !== null && (state.view === "day" || (state.view === "week" && weekBarber !== null)) && isSameDay(reflow.plan.date, state.date);

  const searchControl =
          ctx && (
            <CalendarSearch
              open={searchOpen}
              onOpenChange={setSearchOpen}
              branchId={branchId}
              ctx={ctx}
              ownBarberId={ownBarberId}
              onSelect={(appointment) => {
                // Ir a su día y abrirla: un panel a la vez, así que se cierra el que hubiera.
                closePanel();
                state.openAppointmentOn(appointmentStart(appointment), appointment.id);
              }}
            />
          );
  const filtersControl = (placement: { iconOnly?: boolean; inline?: boolean } = {}) =>
          filterPulse ? (
            <CalendarFilters
              {...placement}
              sheet={compact ? { open: filtersOpen, onOpenChange: setFiltersOpen } : undefined}
              pulse={filterPulse}
              focuses={state.focuses}
              services={serviceOptions}
              serviceIds={state.serviceIds}
              resources={resourceOptions}
              clientTypeOptions={clientTypeOptions}
              clientTypes={state.clientTypes}
              onChange={state.setFilters}
              freeOnly={state.freeOnly}
              onFreeOnlyChange={state.setFreeOnly}
              showLinked={state.showLinked}
              onShowLinkedChange={state.setShowLinked}
              timeOff={timeOffFilter}
              onTimeOffChange={state.setTimeOffOnly}
              unconfirmed={state.unconfirmedOnly}
              onUnconfirmedChange={state.setUnconfirmedOnly}
              unconfirmedCount={(listed ?? []).filter(isUnconfirmed).length}
              onTomorrowUnconfirmed={state.isToday ? state.openUnconfirmedTomorrow : undefined}
            />
          ) : undefined;
  const viewSettingsControl = (withFilters = false) =>
          compact || ctx ? (
            <CalendarViewOptions
              view={compact ? { value: state.view, onChange: state.setView } : undefined}
              hint={isDayView ? undefined : t("calendar.view.cardsHint")}
              filters={withFilters && filterPulse ? { count: filterCount, content: filtersControl({ inline: true }) } : undefined}
              sheet={compact ? { open: viewOptionsOpen, onOpenChange: setViewOptionsOpen } : undefined}
              colorBy={state.colorBy}
              onColorByChange={state.setColorBy}
              services={serviceOptions}
              clientTypes={clientTypeOptions}
              card={cardPrefs}
              onCardChange={setCardPref}
              onCardReset={resetCardPrefs}
              density={density}
              onDensityChange={setDensity}
              hasColumnWidths={!phone ? Object.keys(columnWidths).length > 0 : undefined}
              onColumnWidthsReset={resetColumnWidths}
            />
          ) : undefined;
  // Lo puesto que cambia lo que se ve: en pantalla chica sale delante de la tira y se quita desde ahí.
  const applied = [
    ...(shown && shownLabel ? [{ id: "time-off", label: shownLabel, onRemove: () => state.showTimeOff(null) }] : []),
    ...(filterCount > 0 ? [{ id: "filters", label: t("calendar.compact.filtersChip", { count: filterCount }), onRemove: state.clearFilters }] : []),
  ];
  const daySwipe = useDaySwipe(compact, (direction) => state.setDate(stepDate(state.date, state.view, direction)));

  return (
    // Columna flex a todo el alto: en la vista Día la rejilla se queda con lo
    // que sobra y es lo único que se desplaza —la página no suma otra barra—.
    <div className={cn("flex min-h-0 flex-1 flex-col", compact ? "gap-2" : "gap-4")} {...daySwipe}>
      <ShellHeaderSlot>
        <Breadcrumbs items={[t("calendar.title")]} />
      </ShellHeaderSlot>

      {/* Sin cabecera de página: el título solo para lectores de pantalla y lo
          demás —cobrado, acciones, agente— entra en la fila de la barra. */}
      <h1 className="sr-only">{t("calendar.title")}</h1>

      {compact ? (
        <>
          <CompactHeader
            date={state.date}
            today={today}
            isToday={state.isToday}
            view={state.view}
            onDateChange={state.setDate}
            dateBadge={isDayView ? <DayWeightBadge weight={dayWeightOf(rhythm.data, state.date)} booked={day.data?.appointments.filter(isActive).length} bare /> : undefined}
            barbers={ownBarberId ? [] : stripBarbers}
            team={team}
            onTeamChange={state.setTeam}
            applied={applied}
            actions={allActions}
            filterCount={filterCount}
            earnings={ownBarberId && state.isToday && isDayView ? <BarberTodayEarnings branchId={branchId} memberId={ownBarberId} date={state.dateKey} formatMoney={formatMoney} /> : undefined}
          />
          {/* En pantalla chica el reloj solo sale si hace falta: la sede está en otra zona, o no tiene. */}
          {(offline || clock.missingZone || clock.differs) && (
            <div className="flex flex-wrap gap-2">
              <ConnectionNotice offline={offline} />
              {(clock.missingZone || clock.differs) && <BranchClockLabel clock={clock} />}
            </div>
          )}
          {searchControl}
          {filtersControl()}
          {viewSettingsControl()}
        </>
      ) : (
      <CalendarToolbar
        date={state.date}
        today={today}
        isToday={state.isToday}
        view={state.view}
        team={team}
        barbers={barbers}
        onDateChange={state.setDate}
        onViewChange={state.setView}
        onTeamChange={state.setTeam}
        showTeam={!ownBarberId}
        dateBadge={isDayView ? <DayWeightBadge weight={dayWeightOf(rhythm.data, state.date)} booked={day.data?.appointments.filter(isActive).length} bare /> : undefined}
        clock={clock.missingZone ? undefined : <BranchClockLabel clock={clock} />}
        notice={
          <>
            <ConnectionNotice offline={offline} />
            {clock.missingZone && <BranchClockLabel clock={clock} />}
          </>
        }
        shortcuts={
          <>
          {isDayView && (
            <WaitlistButton
              count={waitlistItems.filter((entry) => waitsOn(entry, state.dateKey)).length}
              pressed={panel?.kind === "waitlist"}
              onClick={() => {
                if (panel?.kind === "waitlist") return back();
                setKeepsWaitlist(true);
                openPanel({ kind: "waitlist" });
              }}
            />
          )}
          {!shown && pendingTimeOff > 0 ? (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => openPanel({ kind: "timeOff", focus: null })} aria-label={t("calendar.timeOff.pendingCount", { count: pendingTimeOff })} data-testid="calendar-time-off-pending">
              <Palmtree className="text-warning" /> <span className="tabular-nums">{pendingTimeOff}</span> <span className="max-sm:hidden">{t("calendar.timeOff.pendingLower")}</span>
            </Button>
          ) : null}
          </>
        }
        applied={
          shown && shownLabel ? (
            <Button variant="outline" size="sm" className="gap-1.5 border-primary/40 bg-primary/10" onClick={() => state.showTimeOff(null)} aria-label={t("calendar.timeOff.stopShowing", { name: shownLabel })} data-testid="calendar-time-off-shown">
              <Palmtree className="text-primary" /> {shownLabel} <X className="text-text-muted" />
            </Button>
          ) : undefined
        }
        search={searchControl}
        summary={
          // El barbero ve lo que gana hoy (también en el celular); quien gestiona, lo cobrado del día.
          ownBarberId && state.isToday && isDayView ? (
            <BarberTodayEarnings branchId={branchId} memberId={ownBarberId} date={state.dateKey} formatMoney={formatMoney} />
          ) : revenue && isDayView && can.showTotals ? (
            <Text
              as="span"
              variant="muted"
              className="whitespace-nowrap tabular-nums max-lg:hidden"
              title={t("calendar.pulse.revenueLine", revenue)}
              data-testid="calendar-pulse-collected"
            >
              {/* Corto a la vista para que la fila quepa; completo para lectores de pantalla y en el title. */}
              <span aria-hidden="true">{t("calendar.pulse.revenueShort", revenue)}</span>
              <span className="sr-only">{t("calendar.pulse.revenueLine", revenue)}</span>
            </Text>
          ) : undefined
        }
        actions={({ iconOnly }) => (
          <>
            {!railOwnsActions && <ScreenHeaderActions actions={railActions} moreLabel={t("action.more")} compact iconOnly={iconOnly} />}
            {headerExtras}
          </>
        )}
        status={filtersControl}
        viewSettings={({ withFilters }) => viewSettingsControl(withFilters)}
      />
      )}

      {showReflow && reflow && ctx && <ReflowBanner plan={reflow.plan} ctx={ctx} busy={update.isPending} onApply={() => void applyReflow()} onDiscard={() => setReflow(null)} />}

      <QueryBoundary query={catalog} loading={<GridSkeleton view={state.view} />}>
        {() =>
          ctx && (
            <>
              {state.view === "month" ? (
                <CalendarMonthView
                  branchId={branchId}
                  date={state.date}
                  team={team}
                  barbers={barbers}
                  onTeamChange={state.setTeam}
                  showTeam={!ownBarberId}
                  compact={compact}
                  lens={lens}
                  appointments={range.data?.items}
                  timeOffOn={timeOffOn}
                  today={nowDate}
                  selectedDay={dayPanelDate}
                  rhythm={rhythm.data}
                  onSelectDay={openDayPanel}
                  barberActions={(barber) => barberMenuActions(barber, t, barberHandlers)}
                />
              ) : state.view === "week" ? (
                weekBarber ? (
                  <CalendarWeekBarberView
                    branchId={branchId}
                    date={state.date}
                    barber={weekBarber}
                    ctx={ctx}
                    now={nowDate}
                    filters={filters}
                    slotHeight={slotHeight}
                    edgeToEdge={compact}
                    hideBlock={hideBlock}
                    isFaded={isWeekFaded}
                    extraEvents={weekExtras}
                    onSlotClick={can.canCreateAppointments ? onSlotClick : undefined}
                    onSelectDay={openDayPanel}
                    onOpenAppointment={(appointment) => {
                      setPanel(null);
                      state.openAppointmentKeepingView(parseLocal(appointment.start), appointment.id);
                    }}
                    onOpenBlock={(block, blockDate) => {
                      state.setDate(blockDate);
                      openBlock(block);
                    }}
                    appointmentActions={(appointment) => appointmentContextActions(appointment, ctx, contextHandlers)}
                    validateDrop={(event, drop, target, appointment) => validateDropOn(event, drop, target, appointment)}
                    onDropRejected={onDropRejected}
                    onMove={onMoveTo}
                    onResize={onResizeOn}
                    onChangeBlock={onChangeBlock}
                    blockActions={(block, blockDate) => blockContextActions(block, ctx, (target) => askRemoveBlock(target, format(blockDate, "yyyy-MM-dd")))}
                  />
                ) : (
                  <CalendarWeekView branchId={branchId} date={state.date} team={team} ctx={ctx} today={nowDate} selectedDay={dayPanelDate} rhythm={rhythm.data} onSelectDay={openDayPanel} byDay={phone} edgeToEdge={compact} lens={lens} timeOffOn={timeOffOn} />
                )
              ) : (
                <QueryBoundary query={day} loading={<GridSkeleton view={state.view} columns={barbers.length} />}>
                  {(data: CalendarDay) =>
                    state.view === "agenda" ? (
                      <CalendarAgendaView
                        branchId={branchId}
                        date={state.date}
                        team={pickedTeam}
                        ctx={ctx}
                        filters={filters}
                        hideBlock={hideBlock}
                        lens={lens}
                        linkedOnly={state.showLinked}
                        onFreeSlot={can.canCreateAppointments ? (start, barberId) => openPanel({ kind: "create", initial: { barberId, start } }) : undefined}
                        onClearFocus={state.clearFilters}
                        onOpenAppointment={(appointment) => {
                          if (appointment.start.slice(0, 10) === state.dateKey) return openAppointment(appointment);
                          if (!can.canViewAppointments) return void toast.warning(t("calendar.permission.view"));
                          setPanel(null);
                          state.openAppointmentKeepingView(parseLocal(appointment.start), appointment.id);
                        }}
                        onNextStep={(appointment) => ctx.onNextStep?.(appointment)}
                        onOpenBlock={openBlock}
                        blockActions={(block, blockDate) => blockContextActions(block, ctx, (target) => askRemoveBlock(target, format(blockDate, "yyyy-MM-dd")))}
                        appointmentActions={(appointment) => appointmentContextActions(appointment, ctx, contextHandlers)}
                      />
                    ) : (
                      <CalendarDayView
                        date={state.date}
                        team={team}
                        day={data}
                        ctx={ctx}
                        now={nowDate}
                        filters={filters}
                        slotHeight={slotHeight}
                        columnWidths={compact ? undefined : columnWidths}
                        onColumnResize={compact ? undefined : setColumnWidth}
                        extraEvents={extraEvents}
                        hideBlock={hideBlock}
                        fadedIds={fadedIds}
                        highlightLinks={state.showLinked}
                        alerts={resourceAlerts}
                        validateDrop={validateDrop}
                        onDropRejected={onDropRejected}
                        onSlotClick={can.canCreateAppointments ? onSlotClick : undefined}
                        onOpenAppointment={openAppointment}
                        onOpenBlock={openBlock}
                        appointmentActions={(appointment) => appointmentContextActions(appointment, ctx, contextHandlers)}
                        blockActions={(block) => blockContextActions(block, ctx, (target) => askRemoveBlock(target))}
                        onAcceptProposal={acceptProposal}
                        onMove={onMove}
                        onResize={onResize}
                        onChangeBlock={onChangeBlock}
                        narrowColumns={phone}
                        onReturnToWaitlist={compact || !can.canEditAppointments ? undefined : sendToWaitlist}
                        onDropIn={bookFromWaitlist}
                        dropInRef={dropInRef}
                        onSeeAll={ownBarberId ? undefined : () => state.setTeam("all")}
                        onConfigureHours={() => openPanel({ kind: "workHours", barberId: null })}
                        {...barberHandlers}
                        onBarberHours={(barber: Barber) => openPanel({ kind: "workHours", barberId: barber.id })}
                        onReflowBarber={can.canEditAppointments ? planForBarber : undefined}
                        edgeToEdge={compact}
                      />
                    )
                  }
                </QueryBoundary>
              )}

              <AppointmentDrawer
                appointment={currentAppointment}
                open={Boolean(currentAppointment) && !sidePanelOpen}
                onOpenChange={(open) => {
                  if (!open) back();
                }}
                ctx={ctx}
                onStatus={changeStatus}
                onBarberReady={onBarberReady}
                // El cobro sustituye al detalle: dos paneles apilados tapan el que importa.
                onPay={(appointment) => startCheckout(appointment)}
                onPatch={(appointment, changes) =>
                  patch(appointment, changes, (updated) => {
                    toast.success(t("calendar.detail.updated"));
                    // Si la cita se fue a otro día, la agenda la sigue.
                    if (changes.start && updated.start.slice(0, 10) !== state.dateKey) state.setDate(parseLocal(updated.start));
                  })
                }
                onRebook={(initial) => openPanel({ kind: "create", initial })}
                // El panel ya lo confirmó en su popover: aquí solo se hace.
                onCancel={(appointment, prepaid) => closeAppointmentAs(appointment, "cancel", undefined, prepaid)}
                onNoShow={(appointment) => closeAppointmentAs(appointment, "noShow")}
                onOpenClient={(clientId) => navigate(`/clientes/${clientId}`)}
                initialPage={currentAppointment && currentAppointment.id === receiptFor ? "receipt" : undefined}
                linked={currentLinked}
                linkCandidates={linkCandidates}
                onSelectAppointment={(appointment) => state.openAppointment(appointment.id)}
                onUnlink={unlinkAppointment}
                onLink={linkAppointments}
                onShowLinked={showLinkedInAgenda}
              />

              <CreateAppointmentDrawer
                key={createNonce}
                open={panel?.kind === "create"}
                onOpenChange={(open) => !open && closePanel()}
                onBack={back}
                ctx={ctx}
                branchId={branchId}
                initial={panel?.kind === "create" ? panel.initial : null}
                now={nowDate}
                viewDate={state.date}
                day={day.data}
                onSuggestions={onSuggestions}
                onPreview={setCreatePreview}
                onShowDay={state.setDate}
                enforceRules={enforceRules}
                resources={resources}
                // Mirando a una persona en el teléfono, la agenda pasa a la de la cita nueva.
                onCreated={(appointment, { charge }) => {
                  if (phone && state.view === "day" && !ownBarberId && teamIds(team).length > 0) state.openDay(parseLocal(appointment.start), appointment.barberId);
                  else state.setDate(parseLocal(appointment.start));
                  if (charge) startCheckout(appointment, { fromCreate: true });
                }}
                canCharge={can.canEditAppointments}
                canCreateClient={access.can("clients", "create")}
              />

              <CalendarAssistantDrawer
                open={panel?.kind === "assistant"}
                onOpenChange={(open) => !open && back()}
                ctx={ctx}
                branchId={branchId}
                date={state.date}
                day={day.data}
                lines={brief ?? []}
                onFocus={(focus) => state.setFilters({ focuses: [focus] })}
                onBarber={state.setTeam}
                onSchedule={scheduleFromWaitlist}
                onBook={(initial) => openPanel({ kind: "create", initial })}
              />

              <CheckoutDrawer
                appointment={panel?.kind === "checkout" ? panel.appointment : null}
                companions={checkoutCompanions}
                candidates={checkoutCandidates}
                open={panel?.kind === "checkout"}
                onOpenChange={(open) => !open && closePanel()}
                onBack={back}
                ctx={ctx}
                // Recién cobrada, el panel se queda en la cita (ya cobrada) con su recibo abierto, para mandárselo.
                onPaid={(paid) => {
                  setReceiptFor(paid.id);
                  state.openAppointmentKeepingView(parseLocal(paid.start), paid.id);
                }}
              />


              <BlockOptionsDialog
                block={panel?.kind === "blockOptions" ? panel.block : null}
                ctx={ctx}
                onOpenChange={(open) => !open && closePanel()}
                onCreate={(block) => openPanel({ kind: "create", initial: { barberId: block.barberId, start: atMinutes(state.date, parseClock(block.startTime)) } })}
                onEdit={(block) => editBlock(block)}
                onRemove={panel?.kind === "blockOptions" && canRemoveBlock(can, panel.block) ? (block) => askRemoveBlock(block) : undefined}
              />

              <BlockScopeDialog
                intent={blockChange?.intent ?? null}
                name={blockChange ? t(BLOCK_CATEGORY_KEYS[blockChange.block.category]) : ""}
                day={blockChange ? formatDate(parseISO(blockChange.on), { weekday: "long", day: "numeric", month: "long" }) : ""}
                pending={updateBlock.isPending || removeBlock.isPending}
                onOpenChange={(open) => !open && closePanel()}
                onPick={(scope) => blockChange && applyBlockScope(blockChange, scope)}
              />

              <CollectionsDrawer
                open={panel?.kind === "collections"}
                onOpenChange={(open) => !open && back()}
                branchId={branchId}
                ctx={ctx}
                initialDate={state.date}
                onPay={(appointment) => startCheckout(appointment)}
                onOpenAppointment={(appointment, date) => {
                  remember();
                  setPanel(null);
                  state.setDate(date);
                  state.openAppointment(appointment.id);
                }}
              />

              <WalkInQueueDrawer open={panel?.kind === "walkInQueue"} onOpenChange={(open) => !open && closePanel()} branchId={branchId} ctx={ctx} canManage={!access.isBarber} />
              <WaitlistDrawer open={panel?.kind === "waitlist"} onOpenChange={(open) => !open && back()} branchId={branchId} ctx={ctx} date={state.date} day={day.data} onSchedule={scheduleFromWaitlist} dropIn={isDayView && can.canCreateAppointments ? dropInRef : undefined} settingsHref={canOpen(access, "settings") ? "/configuracion/agendamiento" : undefined} />

              <DayPanel
                open={panel?.kind === "day"}
                onOpenChange={(open) => !open && back()}
                date={dayPanelDate}
                branchId={branchId}
                ctx={ctx}
                onOpenDay={(date, barberId) => {
                  closePanel();
                  state.openDay(date, ownBarberId ? null : barberId);
                }}
                onOpenAppointment={(date, id) => {
                  // La cita se abre junto a la semana o el mes, sin cambiar de vista.
                  remember();
                  setPanel(null);
                  state.openAppointmentKeepingView(date, id);
                }}
                onOpenClient={(clientId) => navigate(`/clientes/${clientId}`)}
                onOpenTimeOff={(focus) => openPanel({ kind: "timeOff", focus })}
                onBook={(date) => openPanel({ kind: "create", initial: { start: date } })}
              />

              <TimeOffDrawer
                open={panel?.kind === "timeOff"}
                onOpenChange={(open) => !open && closePanel()}
                onBack={back}
                ctx={ctx}
                branchId={branchId}
                focus={panel?.kind === "timeOff" ? panel.focus : null}
                // La deja sola en la rejilla, en su primer día; el panel sigue abierto para decidir.
                onShowInCalendar={(focus, on) => state.showTimeOff(focus, on)}
                onDecided={() => state.showTimeOff(null)}
                date={state.date}
                day={day.data}
                canBlock={can.canCreateBlock}
                onPreview={setTimeOffPreview}
                onOpenAppointment={(date, id) => {
                  remember();
                  setPanel(null);
                  state.openAppointmentOn(date, id);
                }}
              />

              <WorkHoursDrawer
                open={panel?.kind === "workHours"}
                onOpenChange={(open) => !open && back()}
                date={state.date}
                ownBarberId={ctx.access?.ownBarberId ?? null}
                focusBarberId={panel?.kind === "workHours" ? panel.barberId : null}
                onOpenAppointment={(date, id) => {
                  remember();
                  setPanel(null);
                  state.openAppointmentOn(date, id);
                }}
                onOpenTimeOff={() => openPanel({ kind: "timeOff", focus: null })}
              />

              <GapsDrawer
                open={panel?.kind === "gaps"}
                onOpenChange={(open) => !open && back()}
                ctx={ctx}
                date={state.date}
                day={day.data}
                waitlist={waitlistItems}
                onOpenWaitlist={() => {
                  setKeepsWaitlist(true);
                  openPanel({ kind: "waitlist" });
                }}
                onBook={(gap) => openPanel({ kind: "create", initial: { barberId: gap.barber.id, start: gap.start } })}
                onOffer={(gap, entry) => openPanel({ kind: "create", initial: { waitlistId: entry.id, clientId: entry.clientId, serviceId: entry.serviceId, barberId: gap.barber.id, start: gap.start } })}
              />

              <QuickSaleDrawer open={panel?.kind === "quickSale"} onOpenChange={(open) => !open && closePanel()} branchId={branchId} ctx={ctx} />

              <WalkInSaleDrawer
                canCreateClient={access.can("clients", "create")}
                open={panel?.kind === "walkInSale"}
                onOpenChange={(open) => !open && closePanel()}
                ctx={ctx}
                date={state.date}
                now={nowDate}
                day={day.data}
                onCreated={(appointment) => {
                  state.setDate(parseLocal(appointment.start));
                  setPanel({ kind: "checkout", appointment });
                }}
              />

              <ConfirmDialog
                open={checkoutWarning !== null}
                onOpenChange={(open) => !open && setCheckoutWarning(null)}
                variant="warning"
                title={checkoutWarning ? t("calendar.checkout.openTitle", { barber: findBarber(ctx.catalog, checkoutWarning.appointment.barberId)?.name.split(" ")[0] ?? "", count: checkoutWarning.open.length }) : ""}
                description={
                  checkoutWarning
                    ? t("calendar.checkout.openHint", {
                        list: checkoutWarning.open.map((item) => `${attendeeName(ctx.catalog, item) ?? t("calendar.clientType.walkin")} (${clockLabel(item.start.slice(11, 16), ctx.intl)})`).join(", "),
                      })
                    : undefined
                }
                confirmLabel={t("calendar.checkout.openContinue")}
                cancelLabel={checkoutWarning ? t("calendar.checkout.openFirst", { name: (attendeeName(ctx.catalog, checkoutWarning.open[0]) ?? "").split(" ")[0] }) : undefined}
                onConfirm={() => {
                  if (!checkoutWarning) return;
                  openPanel({ kind: "checkout", appointment: checkoutWarning.appointment });
                  setCheckoutWarning(null);
                }}
                onCancel={() => {
                  if (!checkoutWarning) return;
                  openPanel({ kind: "checkout", appointment: checkoutWarning.open[0] });
                  setCheckoutWarning(null);
                }}
              />

              <ConfirmDialog
                open={panel?.kind === "removeBlock"}
                onOpenChange={(open) => !open && closePanel()}
                variant="destructive"
                title={panel?.kind === "removeBlock" ? t("calendar.block.removeTitle", { name: t(BLOCK_CATEGORY_KEYS[panel.block.category]) }) : ""}
                description={
                  panel?.kind === "removeBlock"
                    ? t("calendar.block.removeHint", {
                        barber: findBarber(ctx.catalog, panel.block.barberId)?.name ?? "",
                        range: `${clockLabel(panel.block.startTime, ctx.intl)} – ${clockLabel(panel.block.endTime, ctx.intl)}`,
                      })
                    : undefined
                }
                confirmLabel={t("calendar.block.remove")}
                loading={removeBlock.isPending}
                onConfirm={() => {
                  if (panel?.kind !== "removeBlock") return;
                  removeBlock.mutate({ id: panel.block.id }, {
                    onSuccess: () => {
                      toast.success(t("calendar.block.removed"));
                      closePanel();
                    },
                    onError: toastError,
                  });
                }}
              />

              <ConfirmDialog
                open={Boolean(confirm)}
                onOpenChange={(open) => !open && closePanel()}
                variant={confirm?.action === "cancel" ? "destructive" : "warning"}
                title={confirm?.action === "cancel" ? t("calendar.cancel.title", { name: confirmClient }) : t("calendar.noShow.title", { name: confirmClient })}
                description={confirm && ctx && confirmPrepaid > 0 ? (asksPrepaid ? prepaidHint(confirm.appointment, ctx) : t("calendar.prepaid.hintBarber", { amount: formatMoney(confirmPrepaid) })) : confirm?.action === "cancel" ? t("calendar.cancel.hint") : t("calendar.noShow.hint")}
                confirmLabel={asksPrepaid ? t("calendar.prepaid.cancelRefund") : confirm?.action === "cancel" ? t("calendar.cancel.confirm") : t("calendar.noShow.confirm")}
                cancelLabel={t("calendar.cancel.keep")}
                loading={update.isPending}
                className={asksPrepaid ? "data-[size=default]:sm:max-w-lg" : undefined}
                secondaryLabel={asksPrepaid ? t("calendar.prepaid.cancelKeep") : undefined}
                onSecondary={() => runConfirm("keep")}
                onConfirm={() => runConfirm(asksPrepaid ? "refund" : undefined)}
              />
            </>
          )
        }
      </QueryBoundary>

      {railOwnsActions && (
        <ShellRailSlot>
          <DataListActionRail roundPrimary actions={railActions} selectedCount={0} onClearSelection={() => undefined} isBlocked={panel?.kind === "confirm" || panel?.kind === "removeBlock" || panel?.kind === "blockScope" || panel?.kind === "blockOptions"} />
        </ShellRailSlot>
      )}
    </div>
  );
}

/** La silueta de lo que va a llegar: la lista en Agenda, la rejilla con columnas por barbero en el resto. */
const isDayLike = (view: string): boolean => view === "day" || view === "agenda";

function GridSkeleton({ view, columns = 4 }: { view: string; columns?: number }) {
  if (view === "agenda") {
    return (
      <LoadingRegion className="rounded-xl border border-border bg-surface px-card">
        <SkeletonList rows={6} />
      </LoadingRegion>
    );
  }
  return <AgendaGridSkeleton columns={Math.min(Math.max(columns, 1), 5)} />;
}
