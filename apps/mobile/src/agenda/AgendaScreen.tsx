import { addDays, isSameDay } from "date-fns";
import { useLocalSearchParams, useNavigation } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { ScheduleDrop, ScheduleEvent } from "@/components/scheduling/scheduleTypes";
import { minutesOfDay } from "@/components/scheduling/scheduleUtils";
import { appointmentPlaybook, type AppointmentActionId } from "@/features/calendar/appointmentPlaybook";
import { canRemoveBlock } from "@/features/calendar/calendarAccess";
import { findBarber, findClient, placementProblem, placementReason, toLocalIso } from "@/features/calendar/calendarModel";
import { BLOCK_CATEGORY_KEYS, type Appointment } from "@/features/calendar/types";
import { describeError } from "@/lib/api/errors";
import { dayKey, useRemoveBlock } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { PeriodStepper } from "~/vaho/date";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState, toast, toastError } from "~/vaho/feedback";
import { FilterChips, useFilterSheet } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { ModuleScreen } from "~/vaho/navigation";
import { confirm, notify, type MenuItem } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { dropText, ResourceDayGrid } from "~/vaho/scheduling";
import { RadioGroup } from "~/vaho/selection";

import { agendaNotice } from "./agendaNotice";
import { buildGrid, focusTiles, type AgendaFocus } from "./agendaGrid";
import { newAppointment, newBlock, openAppointment } from "./agendaRoutes";
import { beforePeriod, clock, dayText } from "./agendaText";
import { useAgendaDay } from "./useAgendaDay";
import { actionLabel, useAppointmentRunner } from "./useAppointmentRunner";

const DANGER = new Set<AppointmentActionId>(["noShow", "cancel"]);

/**
 * Los atajos del icono de la app llegan con `?accion=`: se atienden una vez y se quitan de esta pantalla. Con
 * `router.setParams` el parámetro se quedaba, y al cambiar de día se volvía a abrir la hoja.
 */
function useQuickEntry(date: string, canBlock: boolean) {
  const { accion } = useLocalSearchParams<{ accion?: string }>();
  const { status } = useSession();
  const navigation = useNavigation<{ setParams: (params: { accion?: string }) => void }>();
  React.useEffect(() => {
    if (!accion || status !== "authenticated") return;
    navigation.setParams({ accion: undefined });
    if (accion === "nueva") newAppointment({ date });
    if (accion === "bloquear" && canBlock) newBlock(date);
  }, [accion, status, date, canBlock, navigation]);
}

/** El día de la barbería: en qué va, quién atiende a quién y los huecos. El barbero ve su columna. */
export function AgendaScreen() {
  const { status } = useSession();
  const [dateKey, setDateKey] = React.useState(() => dayKey(new Date()));
  const [barberId, setBarberId] = React.useState<string>();
  const [focus, setFocus] = React.useState<AgendaFocus>("all");
  const { date, now, can, ctx, day, error, isPending, updatedAt, refetch } = useAgendaDay(dateKey);
  const { run, change, busy } = useAppointmentRunner(ctx);
  const removeBlock = useRemoveBlock();
  const isOffline = useOnline() === false;
  useQuickEntry(dateKey, can.canCreateBlock);

  const grid = React.useMemo(() => (ctx && day ? buildGrid(day, ctx, date, focus) : null), [ctx, day, date, focus]);
  const find = (id: string): Appointment | undefined => day?.appointments.find((item) => item.id === id);

  const goTo = (next: Date) => {
    setDateKey(dayKey(next));
    setFocus("all");
  };
  const pickFocus = (next: AgendaFocus) => {
    setFocus(next);
    // Si nadie de la columna que se mira está en ese momento, se pasa a la primera que sí.
    const matches = ctx && day ? buildGrid(day, ctx, date, next).events.filter((event) => event.kind !== "block" && !event.faded) : [];
    if (next !== "all" && matches.length && !matches.some((event) => event.resourceId === (barberId ?? grid?.resources[0]?.id))) setBarberId(matches[0].resourceId);
  };

  const openBlock = async (event: ScheduleEvent) => {
    const block = day?.blocks.find((item) => item.id === event.id);
    if (!block || !ctx) return;
    const name = t(BLOCK_CATEGORY_KEYS[block.category]);
    const barber = findBarber(ctx.catalog, block.barberId)?.name ?? "";
    const range = `${clock(event.start)} – ${clock(event.end)}`;
    if (!canRemoveBlock(can, block) || isOffline) return notify(name, [`${barber}, ${range}`, block.description].filter(Boolean).join("\n"));
    const accepted = await confirm({ title: t("calendar.block.removeTitle", { name }), message: t("calendar.block.removeHint", { barber, range }), confirmLabel: t("calendar.block.remove"), destructive: true });
    if (!accepted) return;
    removeBlock.mutateAsync(block.id).then(() => agendaNotice(t("calendar.block.removed")), toastError);
  };

  const reasonAt = (event: ScheduleEvent, drop: ScheduleDrop): string | null => {
    const barber = ctx && findBarber(ctx.catalog, drop.resourceId);
    if (!ctx || !day || !barber) return t("calendar.clash.title");
    const from = minutesOfDay(drop.start);
    return placementReason(placementProblem(day, barber, date, from, from + (drop.end.getTime() - drop.start.getTime()) / 60_000, event.id), ctx, barber);
  };
  const move = (event: ScheduleEvent, drop: ScheduleDrop, force: boolean) => {
    const appointment = find(event.id);
    if (!appointment || !ctx) return;
    const target = { start: toLocalIso(drop.start), ...(drop.resourceId !== appointment.barberId ? { barberId: drop.resourceId } : {}) };
    const origin = { start: appointment.start.slice(0, 16), ...(target.barberId ? { barberId: appointment.barberId } : {}) };
    void change(
      appointment,
      { ...target, ...(force ? { force } : {}) },
      {
        title: t("calendar.moved"),
        description: t("calendar.movedHint", { client: event.title, barber: findBarber(ctx.catalog, drop.resourceId)?.name ?? "", time: beforePeriod(dropText(drop)) }),
        undo: { ...origin, ...(can.canForce ? { force: true } : {}) },
      },
    );
  };
  const rejectMove = async (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => {
    if (!can.canForce) {
      toast.warning(t("calendar.clash.title"), { description: `${reason}.` });
      return;
    }
    const accepted = await confirm({ title: t("calendar.clash.title"), message: `${reason}. ¿La mueves igual a ${dropText(drop)}?`, confirmLabel: "Mover igual" });
    if (accepted) move(event, drop, true);
  };

  const menuOf = (event: ScheduleEvent): readonly MenuItem[] => {
    const appointment = find(event.id);
    if (!appointment || !ctx) return [];
    const phone = findClient(ctx.catalog, appointment.clientId)?.phone;
    const { primary, secondary, more } = appointmentPlaybook(appointment, now, { hasPhone: Boolean(can.canContact && phone) });
    const [main, ...rest] = [...primary].reverse();
    return [main, ...rest, ...secondary, ...more].map((id) => ({ id, label: actionLabel(id), destructive: DANGER.has(id), disabled: busy }));
  };

  const tiles = grid ? focusTiles(grid, focus) : [];
  const openFilters = useFilterSheet({
    title: "Filtros",
    count: focus === "all" ? 0 : 1,
    resultCount: tiles.find((item) => item.value === focus)?.count,
    noun: "cita",
    nounPlural: "citas",
    onClear: () => pickFocus("all"),
    render: () => (
      <Field label="Momento de la cita">
        <RadioGroup aria-label={t("calendar.pulse.aria")} options={tiles.map(({ value, label, count }) => ({ value, label: `${label}, ${count}` }))} value={focus} onValueChange={(next) => pickFocus(next as AgendaFocus)} />
      </Field>
    ),
  });

  const actions: RailAction[] = [
    { id: "create", label: t("calendar.create.title"), icon: "plus", scope: ["screen"], primary: true, create: true, blockedReason: isOffline ? "Sin conexión. Crear una cita necesita internet." : null, onSelect: () => newAppointment({ date: dateKey, barberId: grid?.resources.some(({ id }) => id === barberId) ? barberId : undefined }) },
    { id: "filters", label: "Filtros", icon: "filter", scope: ["screen"], group: "view", value: focus === "all" ? undefined : "1 puesto", onSelect: openFilters },
    ...(can.canCreateBlock ? [{ id: "block", group: "do" as const, label: t("calendar.block.title"), icon: "lock" as const, scope: ["screen" as const], blockedReason: isOffline ? "Sin conexión. Bloquear un rato necesita internet." : null, onSelect: () => newBlock(dateKey, barberId) }] : []),
    { id: "refresh", group: "view", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => void refetch() },
  ];

  const isToday = isSameDay(date, now);
  const applied = tiles.find((item) => item.value === focus);
  const pulse = grid?.pulse;
  // Cuántas citas hay lo dicen los filtros; aquí, lo que lleva cobrado el día.
  // Sin centavos: es de un vistazo, y con ellos ocupa tres líneas a 320 px.
  const summary = ctx && pulse?.total && can.showTotals ? `Cobrados ${ctx.formatMoney(Math.round(pulse.collected))} de ${ctx.formatMoney(Math.round(pulse.expected))}` : undefined;
  const isDemo = status === "demo";

  return (
    <ModuleScreen
      title="Agenda"
      scroll={false}
      actions={actions}
      control={
        <PeriodStepper
          label={dayText(date, now)}
          caption={summary}
          onStep={(direction) => goTo(addDays(date, direction))}
          previousLabel="Día anterior"
          nextLabel="Día siguiente"
          today={isToday ? undefined : { label: "Hoy", onSelect: () => goTo(new Date()) }}
          picker={{ selected: date, onSelect: goTo, ariaLabel: "Elegir otro día" }}
        />
      }
    >
      <OfflineBanner lastSync={updatedAt} />
      {error ? (
        <EmptyState
          icon="warning"
          title={describeError(error).title}
          description={describeError(error).description}
          action={
            <Button variant="outline" onPress={() => void refetch()}>
              Intentar de nuevo
            </Button>
          }
        />
      ) : grid && grid.resources.length === 0 ? (
        <EmptyState icon="calendar" title={can.ownBarberId ? "Este día no trabajas" : "Este día nadie trabaja"} description="No hay citas ni horario. Prueba con otro día." />
      ) : (
        <>
          {/* Un filtro puesto se ve y se quita aquí: sin él, la agenda atenuada parecería vacía. */}
          {applied && focus !== "all" ? (
            <View className="pb-2">
              <FilterChips filters={[{ id: "focus", label: `${applied.label}, ${applied.count}`, onRemove: () => pickFocus("all") }]} />
            </View>
          ) : null}
          <ResourceDayGrid
            // La rejilla decide dónde abrir al montarse: cada día, con sus datos, es una nueva.
            key={`${dateKey}-${grid ? "lista" : "cargando"}`}
            date={date}
            now={now}
            resources={grid?.resources ?? []}
            events={grid?.events ?? []}
            startHour={grid?.startHour}
            endHour={grid?.endHour}
            loading={isPending && !isDemo}
            offline={isOffline}
            resourceId={barberId}
            onResourceChange={setBarberId}
            onDayStep={(direction) => goTo(addDays(date, direction))}
            onSlotPress={({ start, resourceId }) => newAppointment({ date: dateKey, time: toLocalIso(start).slice(11), barberId: resourceId })}
            onEventPress={(event) => (event.kind === "block" ? void openBlock(event) : openAppointment(event.id, dateKey))}
            eventActions={menuOf}
            onEventAction={(event, id) => {
              const appointment = find(event.id);
              if (appointment) void run(appointment, id as AppointmentActionId);
            }}
            validateDrop={reasonAt}
            onEventMove={(event, drop) => move(event, drop, false)}
            onDropRejected={(event, drop, reason) => void rejectMove(event, drop, reason)}
          />
        </>
      )}
    </ModuleScreen>
  );
}
