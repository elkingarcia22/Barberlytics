import * as React from "react";

import { durationLabel, findBarber, isWorkingOn, priceFor, servicesMinutes, servicesOf, servicesPrice, toLocalIso, type ModelContext } from "@/features/calendar/calendarModel";
import { appointmentInputSchema, type Appointment, type AppointmentPatch } from "@/features/calendar/types";
import { describeError, isApiError } from "@/lib/api/errors";
import { useAgendaResources, useCreateAppointment, useUpdateAppointment } from "~/data/calendar";
import { t } from "~/i18n";
import { Avatar } from "~/vaho/data-display";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { confirm } from "~/vaho/overlays";
import { PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Switch } from "~/vaho/selection";

import { agendaNotice } from "./agendaNotice";
import { NO_RESOURCES } from "./agendaPicks";
import { openAppointment, type NewAppointmentStart } from "./agendaRoutes";
import { beforePeriod, clock, dayText } from "./agendaText";
import { useAgendaDay } from "./useAgendaDay";
import { checkWhen, startOf, WhenPicker, type Visit, type When } from "./WhenPicker";

const CONFLICT = 409;
/** Lo que dura una cita mientras no se elige el servicio. */
const DEFAULT_MINUTES = 30;

/** Con qué arranca una cita nueva: el hueco que se tocó. */
type AppointmentStart = NewAppointmentStart & { date: string };

interface FormProps {
  ctx: ModelContext;
  /** La cita que se cambia; sin ella, se crea. */
  appointment?: Appointment;
  start: AppointmentStart;
}

const sameList = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((item, index) => item === b[index]);

/** Crear una cita, o cambiarle el servicio, el barbero, la hora y la nota: son las mismas preguntas. */
function AppointmentForm({ ctx: baseCtx, appointment, start }: FormProps) {
  const create = useCreateAppointment();
  const update = useUpdateAppointment();
  const { data: resources = NO_RESOURCES } = useAgendaResources();
  const offline = useOfflineBlock(appointment ? "Cambiar una cita" : "Crear una cita");
  const own = baseCtx.access?.ownBarberId ?? null;
  const preferredOf = (id: string) => baseCtx.catalog.clients.find((client) => client.id === id)?.preferredBarberId ?? null;

  const [clientId, setClientId] = React.useState(appointment?.clientId ?? start.clientId ?? "");
  const [serviceIds, setServiceIds] = React.useState<readonly string[]>(appointment?.serviceIds ?? start.serviceIds ?? []);
  const [barberId, setBarberId] = React.useState(own ?? appointment?.barberId ?? start.barberId ?? preferredOf(clientId) ?? "");
  const [when, setWhen] = React.useState<When>({ date: start.date, time: start.time ?? null });
  const [walkIn, setWalkIn] = React.useState(false);
  const [notes, setNotes] = React.useState(appointment?.notes ?? "");
  const [initial] = React.useState({ clientId, serviceIds, barberId, when, notes });
  const [saved, setSaved] = React.useState<{ openId?: string } | null>(null);
  React.useEffect(() => {
    if (saved) goBack();
  }, [saved]);

  const agenda = useAgendaDay(when.date);
  const ctx = agenda.ctx ?? baseCtx;
  const { catalog, formatMoney } = ctx;
  const { can, now } = agenda;
  const client = catalog.clients.find((item) => item.id === clientId);
  const barber = findBarber(catalog, barberId);
  const services = servicesOf(catalog, { serviceIds: [...serviceIds], barberId });

  const isSameServices = sameList(serviceIds, initial.serviceIds);
  // Una cita estirada a mano conserva su duración mientras no cambien los servicios.
  const durationMin = appointment && isSameServices ? appointment.durationMin : servicesMinutes(services) || DEFAULT_MINUTES;
  const isSamePlace = Boolean(appointment) && when.date === initial.when.date && when.time === initial.when.time && barberId === initial.barberId;
  const isLocked = Boolean(appointment && can.locksAfterCheckIn && appointment.status !== "scheduled");
  const visit: Visit = { barberId, serviceIds, durationMin, excludeId: appointment?.id, resources };
  const check = checkWhen(agenda, when, visit);
  // Si no se mueve ni se alarga, su sitio ya es suyo: cambiar la nota no pide otra hora.
  const fits = (isSamePlace && isSameServices) || Boolean(check && (check.isFree || can.canForce || (isSamePlace && !check.reason)));
  const missing = !clientId ? "client" : serviceIds.length === 0 ? "services" : !barberId ? "barber" : !when.time || !fits ? "start" : null;
  const isDirty = clientId !== initial.clientId || !isSameServices || barberId !== initial.barberId || when.date !== initial.when.date || when.time !== initial.when.time || notes !== initial.notes;
  const startAt = startOf(when);
  const isForced = can.canForce && Boolean(check?.reason) && !(isSamePlace && isSameServices);

  const pickClient = (id: string) => {
    setClientId(id);
    if (!barberId) setBarberId(preferredOf(id) ?? "");
  };

  const send = async (force: boolean): Promise<Appointment> => {
    if (!startAt) throw new Error("Falta la hora");
    if (appointment) {
      const patch: AppointmentPatch = {
        ...(isSameServices ? {} : { serviceIds: [...serviceIds] }),
        ...(when.date === initial.when.date && when.time === initial.when.time ? {} : { start: toLocalIso(startAt) }),
        ...(barberId === initial.barberId ? {} : { barberId }),
        ...(notes === initial.notes ? {} : { notes: notes.trim() || null }),
        ...(force ? { force } : {}),
      };
      return update.mutateAsync({ id: appointment.id, patch });
    }
    const input = appointmentInputSchema.parse({ clientId, barberId, serviceIds: [...serviceIds], start: toLocalIso(startAt), walkIn, repeat: "none", requestedBarberId: walkIn ? null : barberId, notes: notes.trim() || null, force, waitlistId: clientId === start.clientId ? start.waitlistId : undefined });
    return create.mutateAsync(input);
  };

  /** El servidor puede saber de un choque que aquí no se ve (otra recepción acaba de ocupar el sillón). A quien puede forzar, se le pregunta. */
  const sendAsking = async (): Promise<Appointment | null> => {
    try {
      return await send(isForced);
    } catch (error) {
      if (!can.canForce || isForced || !isApiError(error) || error.status !== CONFLICT) throw error;
      const accepted = await confirm({ title: t("calendar.clash.title"), message: describeError(error).description, confirmLabel: "Agendar igual" });
      return accepted ? send(true) : null;
    }
  };

  const submit = async () => {
    try {
      const result = await sendAsking();
      if (!result) return;
      if (appointment) agendaNotice(t("calendar.detail.updated"), { description: client?.name });
      else {
        agendaNotice(t("calendar.create.created"), {
          description: t("calendar.create.createdHint", { client: client?.name ?? "", barber: barber?.name ?? "", time: startAt ? beforePeriod(`${dayText(startAt, now)}, ${clock(startAt)}`) : "" }),
          action: { label: "Ver", onClick: () => openAppointment(result.id, result.start.slice(0, 10)) },
        });
      }
      setSaved({});
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  const total = { price: formatMoney(servicesPrice(services)), duration: durationLabel(durationMin) };
  const submitLabel = missing ? t(`calendar.createV.missing.${missing}`) : appointment ? "Guardar cambios" : `${t("calendar.create.title")} · ${total.price}`;

  return (
    <FormSheet
      title={appointment ? "Cambiar la cita" : t("calendar.create.title")}
      description={appointment ? client?.name : undefined}
      submitLabel={submitLabel}
      onSubmit={submit}
      dirty={!saved && isDirty}
      pending={(create.isPending || update.isPending) && !saved}
      disabled={Boolean(missing) || Boolean(offline) || (Boolean(appointment) && !isDirty)}
    >
      {appointment ? null : (
        <PickerField
          field={{ eyebrow: t("calendar.panel.fields.client"), value: client?.name ?? "", placeholder: t("calendar.create.pickClient"), detail: can.canContact ? client?.phone : undefined, imageUrl: client?.avatarUrl, round: true, icon: client ? undefined : "users", testID: "cita-cliente" }}
          list={{
            title: t("calendar.panel.fields.client"),
            inSheet: true,
            search: true,
            searchPlaceholder: can.canContact ? "Buscar por nombre o celular" : "Buscar por nombre",
            emptyMessage: "No está en tus clientes",
            // Los más frecuentes primero: casi siempre es uno de ellos.
            options: [...catalog.clients]
              .filter((item) => item.type !== "walkin" && !item.blocked)
              .sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name))
              .map((item) => ({ value: item.id, label: item.name, detail: can.canContact && item.phone ? item.phone : undefined, leading: <Avatar name={item.name} src={item.avatarUrl} size="sm" /> })),
            value: clientId || null,
            onValueChange: (value) => pickClient(String(value)),
          }}
        />
      )}
      <PickerField
        field={{
          eyebrow: t("calendar.panel.fields.services"),
          value: services.map(({ name }) => name).join(" + "),
          placeholder: t("calendar.create.pickService"),
          detail: services.length ? `${total.duration} · ${total.price}` : undefined,
          icon: "scissors",
          testID: "cita-servicios-campo",
        }}
        list={{
          title: t("calendar.panel.fields.services"),
          description: t("calendar.panel.fields.servicesHint"),
          inSheet: true,
          multiple: true,
          searchPlaceholder: t("calendar.create.searchServices"),
          options: catalog.services.map((service) => ({ value: service.id, label: service.name, section: service.category || undefined, detail: `${durationLabel(service.durationMin)} · ${formatMoney(priceFor(catalog, barberId, service))}` })),
          value: serviceIds,
          onValueChange: (value) => setServiceIds(Array.isArray(value) ? value : [value]),
          summary: (ids) => {
            const chosen = servicesOf(catalog, { serviceIds: [...ids], barberId });
            return chosen.length ? { label: t("calendar.createV.totalLine", { count: chosen.length, duration: durationLabel(servicesMinutes(chosen)) }), value: formatMoney(servicesPrice(chosen)) } : null;
          },
        }}
      />
      <PickerField
        field={{
          eyebrow: t("calendar.panel.fields.barber"),
          value: barber?.name ?? "",
          placeholder: t("calendar.create.pickBarber"),
          detail: client?.preferredBarberId === barberId && barberId ? t("calendar.createV.usualBarber") : (barber?.level ?? undefined),
          imageUrl: barber?.avatarUrl,
          round: true,
          icon: barber ? undefined : "users",
          locked: Boolean(own) || isLocked,
          lockedHint: isLocked ? t("calendar.panel.fields.locked") : t("calendar.createV.ownColumn"),
          testID: "cita-barbero-campo",
        }}
        list={{
          title: t("calendar.panel.fields.barber"),
          inSheet: true,
          options: catalog.barbers.map((item) => ({
            value: item.id,
            label: item.name,
            detail: [item.id === client?.preferredBarberId ? t("calendar.createV.usualBarber") : item.level, isWorkingOn(item, agenda.date) ? null : t("calendar.meta.notWorking")].filter(Boolean).join(" · ") || undefined,
            leading: <Avatar name={item.name} src={item.avatarUrl} size="sm" />,
          })),
          value: barberId || null,
          onValueChange: (value) => setBarberId(String(value)),
        }}
      />
      {isLocked ? null : <WhenPicker value={when} onChange={setWhen} agenda={agenda} visit={visit} />}
      {when.time && check?.reason && !(isSamePlace && isSameServices) ? (
        <Alert tone="warning" title={check.reason}>
          {can.canForce ? "Puedes agendar igual." : "Elige otra hora de la lista."}
        </Alert>
      ) : null}
      {appointment ? null : <Switch checked={walkIn} onCheckedChange={setWalkIn} label={t("calendar.create.walkInSwitch")} description={t("calendar.createV.walkInShort")} />}
      <Field label={t("calendar.create.notes")}>
        <Textarea value={notes} onChangeText={setNotes} placeholder={t("calendar.createV.notesPlaceholder")} testID="cita-nota" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}

/** Cambiar una cita que ya existe. */
export function EditAppointmentSheet({ appointment, ctx }: { appointment: Appointment; ctx: ModelContext }) {
  const [start] = React.useState({ date: appointment.start.slice(0, 10), time: appointment.start.slice(11, 16) });
  return <AppointmentForm ctx={ctx} appointment={appointment} start={start} />;
}

/** Crear una cita con lo que ya se sabe de ella. */
export function CreateAppointmentSheet({ start }: Pick<FormProps, "start">) {
  const { ctx, error, refetch } = useAgendaDay(start.date);
  if (ctx) return <AppointmentForm ctx={ctx} start={start} />;
  if (!error) return <InfoCardSkeleton rows={4} />;
  const { title, description } = describeError(error);
  return (
    <EmptyState
      icon="warning"
      title={title}
      description={description}
      action={
        <Button variant="outline" onPress={() => void refetch()}>
          Intentar de nuevo
        </Button>
      }
    />
  );
}
