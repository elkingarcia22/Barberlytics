import { format, isSameDay } from "date-fns";

import type { ScheduleDrop, ScheduleEvent } from "@/components/scheduling/scheduleTypes";
import { atMinutes, minutesOfDay, parseClock } from "@/components/scheduling/scheduleUtils";
import { appointmentPlaybook, type AppointmentActionId } from "@/features/calendar/appointmentPlaybook";
import { canEditBlock, canRemoveBlock } from "@/features/calendar/calendarAccess";
import { appointmentStart, findBarber, findClient, placementProblem, placementReason, toLocalIso } from "@/features/calendar/calendarModel";
import { ABSENCE_BLOCK_PREFIX, blockInputOf, isBlockSeries, seriesFrom, singleDayBlock } from "@/features/calendar/timeOff/timeOffModel";
import { BLOCK_CATEGORY_KEYS, type Appointment, type BlockInput, type BlockOccurrence, type BlockScope, type CalendarDay, type TimeBlock } from "@/features/calendar/types";
import { canReturnToWaitlist } from "@/features/calendar/waitlistModel";
import { openCustomer } from "~/customers/customerRoutes";
import { useReturnToWaitlist } from "~/data/agendaViews";
import { dayKey, useRemoveBlock, useUpdateBlock } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { useOnline } from "~/vaho/device/network";
import { toast, toastError } from "~/vaho/feedback";
import { confirm, notify, useActionSheet, type MenuItem } from "~/vaho/overlays";
import { dropText, type ResourceDayGridProps } from "~/vaho/scheduling";

import { ABSENCE_GHOST_PREFIX } from "./agendaGrid";
import { agendaNotice } from "./agendaNotice";
import { editBlock, openAbsence, openAppointment, openBlockReview } from "./agendaRoutes";
import { beforePeriod, clock, dayText } from "./agendaText";
import type { AgendaDay } from "./useAgendaDay";
import { actionLabel, useAppointmentRunner } from "./useAppointmentRunner";
import type { RowMenu } from "./useRowMenu";

/** Lo que se ofrece además de los pasos de la cita. */
const CLIENT = "client";
const WAITLIST = "waitlist";
const EDIT_BLOCK = "edit-block";
const REMOVE_BLOCK = "remove-block";
const DANGER = new Set<AppointmentActionId>(["noShow", "cancel"]);

/** El sitio donde cae una cita: la columna es una persona en el día y un día en la semana. */
export interface GridTarget {
  day: CalendarDay;
  date: Date;
  barberId: string;
}

export interface GridActionsInput extends Pick<AgendaDay, "ctx" | "can" | "now"> {
  appointmentOf: (eventId: string) => Appointment | undefined;
  blockOf: (eventId: string) => TimeBlock | undefined;
  targetOf: (drop: ScheduleDrop) => GridTarget | undefined;
}

type GridHandlers = Pick<ResourceDayGridProps, "onEventPress" | "eventActions" | "onEventAction" | "validateDrop" | "onEventMove" | "onEventResize" | "onDropRejected">;

/** Lo mismo que la rejilla, para las filas de la lista. */
interface RowHandlers {
  openBlock: (block: TimeBlock, start: Date, end: Date) => Promise<void>;
  appointmentMenu: (appointment: Appointment) => RowMenu | undefined;
  blockMenu: (block: TimeBlock, on: Date) => RowMenu | undefined;
}

const minutesOf = ({ start, end }: Pick<ScheduleDrop, "start" | "end">): number => Math.round((end.getTime() - start.getTime()) / 60_000);

/** Lo que se hace con una cita o un bloqueo de la rejilla: abrirla, sus acciones, moverla y cambiar cuánto dura. Igual en el día y en la semana de una persona. */
export function useGridActions({ ctx, can, now, appointmentOf, blockOf, targetOf }: GridActionsInput): GridHandlers & RowHandlers {
  const { run, change, busy } = useAppointmentRunner(ctx);
  const removeBlock = useRemoveBlock();
  const updateBlock = useUpdateBlock();
  const returnToWaitlist = useReturnToWaitlist();
  const { access } = useSession();
  const { show } = useActionSheet();
  const isOffline = useOnline() === false;

  /** Un bloqueo que se repite: el cambio es de ese día o de ese y los que siguen, como en la web. */
  const askScope = (block: TimeBlock, on: Date, isRemoval: boolean, done: (scope: BlockScope) => void) => {
    const name = t(BLOCK_CATEGORY_KEYS[block.category]);
    show({
      title: t(isRemoval ? "calendar.blockScope.removeTitle" : "calendar.blockScope.title", { name }),
      message: t("calendar.blockScope.hint"),
      options: [
        { label: `${t("calendar.blockScope.one")} (${dayText(on, now)})`, destructive: isRemoval, onPress: () => done("one") },
        { label: t("calendar.blockScope.following"), destructive: isRemoval, onPress: () => done("following") },
      ],
    });
  };

  const dropBlock = async (block: TimeBlock, start: Date, end: Date) => {
    const remove = (occurrence?: BlockOccurrence) => void removeBlock.mutateAsync({ id: block.id, occurrence }).then(() => agendaNotice(t("calendar.block.removed")), toastError);
    if (isBlockSeries(block)) return askScope(block, start, true, (scope) => remove({ scope, on: dayKey(start) }));
    const barber = (ctx && findBarber(ctx.catalog, block.barberId)?.name) ?? "";
    const accepted = await confirm({ title: t("calendar.block.removeTitle", { name: t(BLOCK_CATEGORY_KEYS[block.category]) }), message: t("calendar.block.removeHint", { barber, range: `${clock(start)} – ${clock(end)}` }), confirmLabel: t("calendar.block.remove"), destructive: true });
    if (accepted) remove();
  };

  /** Soltar un bloqueo en otra hora o en otro día, o alargarlo por un borde. */
  const changeBlock = (block: TimeBlock, event: ScheduleEvent, drop: ScheduleDrop) => {
    const hours = { startTime: format(drop.start, "HH:mm"), endTime: isSameDay(drop.start, drop.end) ? format(drop.end, "HH:mm") : "24:00" };
    const title = t(minutesOf(drop) === minutesOf(event) ? "calendar.block.moved" : "calendar.block.resized");
    const barber = (ctx && findBarber(ctx.catalog, block.barberId)?.name.split(" ")[0]) ?? "";
    const description = t("calendar.block.movedHint", { name: event.title, barber, time: beforePeriod(dropText(drop)) });
    const save = async (input: BlockInput, occurrence?: BlockOccurrence) => {
      try {
        await updateBlock.mutateAsync({ id: block.id, input, occurrence });
      } catch (error) {
        toastError(error);
        return;
      }
      const undo = () => void updateBlock.mutateAsync({ id: block.id, input: blockInputOf(block) }).then(() => agendaNotice(t("calendar.undone")), toastError);
      // Una serie partida en dos no se deshace con un solo cambio: se vuelve a editar.
      agendaNotice(title, { description, action: occurrence ? undefined : { label: t("calendar.undo"), onClick: undo } });
    };
    if (!isBlockSeries(block)) return void save({ ...singleDayBlock(block, dayKey(drop.start)), ...hours });
    const on = dayKey(event.start);
    askScope(block, event.start, false, (scope) => void save(scope === "one" ? { ...singleDayBlock(block, on), ...hours } : seriesFrom(block, on, hours), { scope, on }));
  };

  const openBlock = async (block: TimeBlock, start: Date, end: Date) => {
    if (!ctx) return;
    // Como en la web: el que deja una ausencia es la ausencia; el que se decide o se edita abre su ficha.
    if (!isOffline && block.id.startsWith(ABSENCE_BLOCK_PREFIX)) return openAbsence(block.id.slice(ABSENCE_BLOCK_PREFIX.length));
    if (!isOffline && (block.status === "pending" || canEditBlock(can, block))) return openBlockReview(block.id);
    const name = t(BLOCK_CATEGORY_KEYS[block.category]);
    const barber = findBarber(ctx.catalog, block.barberId)?.name ?? "";
    const range = `${clock(start)} – ${clock(end)}`;
    if (!canRemoveBlock(can, block) || isOffline) return notify(name, [`${barber}, ${range}`, block.description].filter(Boolean).join("\n"));
    await dropBlock(block, start, end);
  };

  const press = (event: ScheduleEvent) => {
    if (event.id.startsWith(ABSENCE_GHOST_PREFIX)) return openAbsence(event.id.slice(ABSENCE_GHOST_PREFIX.length));
    const block = event.kind === "block" ? blockOf(event.id) : undefined;
    if (block) return void openBlock(block, event.start, event.end);
    const appointment = appointmentOf(event.id);
    if (appointment) openAppointment(appointment.id, appointment.start.slice(0, 10));
  };

  const reasonAt = (event: ScheduleEvent, drop: ScheduleDrop): string | null => {
    const target = targetOf(drop);
    if (event.kind === "block") {
      const block = blockOf(event.id);
      if (block && target && target.barberId !== block.barberId) return t("calendar.block.otherBarber", { name: (ctx && findBarber(ctx.catalog, block.barberId)?.name.split(" ")[0]) ?? "" });
      return block && isBlockSeries(block) && !isSameDay(event.start, drop.start) ? t("calendar.block.seriesDay") : null;
    }
    const barber = ctx && target && findBarber(ctx.catalog, target.barberId);
    if (!ctx || !target || !barber) return t("calendar.clash.title");
    const from = minutesOfDay(drop.start);
    return placementReason(placementProblem(target.day, barber, target.date, from, from + (drop.end.getTime() - drop.start.getTime()) / 60_000, event.id), ctx, barber);
  };

  const resize = (event: ScheduleEvent, drop: ScheduleDrop, force: boolean) => {
    const block = event.kind === "block" ? blockOf(event.id) : undefined;
    if (block) return changeBlock(block, event, drop);
    const appointment = appointmentOf(event.id);
    if (!appointment) return;
    const minutes = minutesOf(drop);
    const start = toLocalIso(drop.start);
    const movesStart = start !== appointment.start.slice(0, 16);
    void change(
      appointment,
      { durationMin: minutes, ...(movesStart ? { start } : {}), ...(force ? { force } : {}) },
      {
        title: t("calendar.resized"),
        description: t("calendar.resizedHint", { client: event.title, minutes }),
        undo: { durationMin: appointment.durationMin, ...(movesStart ? { start: appointment.start.slice(0, 16) } : {}), ...(can.canForce ? { force: true } : {}) },
      },
    );
  };

  const move = (event: ScheduleEvent, drop: ScheduleDrop, force: boolean) => {
    const block = event.kind === "block" ? blockOf(event.id) : undefined;
    if (block) return changeBlock(block, event, drop);
    const appointment = appointmentOf(event.id);
    const barberId = targetOf(drop)?.barberId;
    if (!appointment || !ctx || !barberId) return;
    const changesBarber = barberId !== appointment.barberId;
    void change(
      appointment,
      { start: toLocalIso(drop.start), ...(changesBarber ? { barberId } : {}), ...(force ? { force } : {}) },
      {
        title: t("calendar.moved"),
        description: t("calendar.movedHint", { client: event.title, barber: findBarber(ctx.catalog, barberId)?.name ?? "", time: beforePeriod(dropText(drop)) }),
        undo: { start: appointment.start.slice(0, 16), ...(changesBarber ? { barberId: appointment.barberId } : {}), ...(can.canForce ? { force: true } : {}) },
      },
    );
  };

  const rejectMove = async (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => {
    if (!can.canForce || event.kind === "block") {
      toast.warning(t("calendar.clash.title"), { description: `${reason}.` });
      return;
    }
    const isResize = minutesOf(drop) !== minutesOf(event);
    const accepted = await confirm({ title: t("calendar.clash.title"), message: isResize ? `${reason}. ¿La dejas igual de ${minutesOf(drop)} min?` : `${reason}. ¿La mueves igual a ${dropText(drop)}?`, confirmLabel: isResize ? "Cambiar igual" : "Mover igual" });
    if (accepted) (isResize ? resize : move)(event, drop, true);
  };

  const appointmentItems = (appointment: Appointment): readonly MenuItem[] => {
    if (!ctx) return [];
    const client = findClient(ctx.catalog, appointment.clientId);
    const isKnown = Boolean(client && client.type !== "walkin");
    const { primary, secondary, more } = appointmentPlaybook(appointment, now, { hasPhone: Boolean(can.canContact && client?.phone), access: can });
    const [main, ...rest] = [...primary].reverse();
    const steps = [...(main ? [main] : []), ...rest, ...secondary, ...more].map((id) => ({ id: id as string, label: actionLabel(id), destructive: DANGER.has(id), disabled: busy }));
    return [
      ...steps.filter((item) => !item.destructive),
      ...(isKnown ? [{ id: CLIENT, label: t("calendar.context.client") }] : []),
      ...(can.canEditAppointments && canReturnToWaitlist(appointment, isKnown) ? [{ id: WAITLIST, label: t("calendar.context.waitlist"), disabled: returnToWaitlist.isPending }] : []),
      ...steps.filter((item) => item.destructive),
    ];
  };
  const runAppointment = (appointment: Appointment, id: string) => {
    if (id === CLIENT) return openCustomer(access, appointment.clientId);
    if (id !== WAITLIST) return void run(appointment, id as AppointmentActionId);
    const client = (ctx && findClient(ctx.catalog, appointment.clientId)?.name) ?? "";
    returnToWaitlist.mutateAsync(appointment.id).then(() => agendaNotice(t("calendar.waitlist.returned", { client }), { description: t("calendar.waitlist.returnedHint", { time: beforePeriod(clock(appointmentStart(appointment))) }) }), toastError);
  };

  // El que deja una ausencia se cambia en la ausencia, y el que espera aprobación se decide en su ficha.
  const blockItems = (block: TimeBlock): readonly MenuItem[] =>
    block.id.startsWith(ABSENCE_BLOCK_PREFIX) || block.status === "pending"
      ? []
      : [
          ...(canEditBlock(can, block) ? [{ id: EDIT_BLOCK, label: t("calendar.blockOptions.edit") }] : []),
          ...(canRemoveBlock(can, block) ? [{ id: REMOVE_BLOCK, label: t("calendar.block.remove"), destructive: true, disabled: removeBlock.isPending }] : []),
        ];
  const runBlock = (block: TimeBlock, id: string, start: Date, end: Date) => {
    if (id === EDIT_BLOCK) editBlock(block.id);
    else if (id === REMOVE_BLOCK) void dropBlock(block, start, end);
  };

  return {
    openBlock,
    appointmentMenu: (appointment) => (isOffline ? undefined : { items: appointmentItems(appointment), onSelect: (id) => runAppointment(appointment, id) }),
    blockMenu: (block, on) => (isOffline ? undefined : { items: blockItems(block), onSelect: (id) => runBlock(block, id, atMinutes(on, parseClock(block.startTime)), atMinutes(on, parseClock(block.endTime))) }),
    onEventPress: press,
    eventActions: (event) => {
      const block = event.kind === "block" ? blockOf(event.id) : undefined;
      if (block) return blockItems(block);
      const appointment = appointmentOf(event.id);
      return appointment ? appointmentItems(appointment) : [];
    },
    onEventAction: (event, id) => {
      const block = event.kind === "block" ? blockOf(event.id) : undefined;
      if (block) return runBlock(block, id, event.start, event.end);
      const appointment = appointmentOf(event.id);
      if (appointment) runAppointment(appointment, id);
    },
    validateDrop: reasonAt,
    onEventMove: (event, drop) => move(event, drop, false),
    onEventResize: (event, drop) => resize(event, drop, false),
    onDropRejected: (event, drop, reason) => void rejectMove(event, drop, reason),
  };
}
