import * as React from "react";
import { format, isSameDay } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Field } from "@/components/forms";
import { DatePicker, TimePicker } from "@/components/date";
import { ThemaIcon } from "@/icons";
import { PickerField, TaskPanel } from "@/components/blocks";
import { PersonAvatar } from "./calendarShared";
import { barberOptions, serviceOptions, useClientOption } from "./pickerOptions";
import { atMinutes, formatClock, minutesOfDay } from "@/components/scheduling";
import { useOpenKey } from "./calendarFormat";
import { durationLabel, nextFreeMinute, type ModelContext } from "./calendarModel";
import { useCreateAppointment } from "./queries";
import { useBranchId } from "@/features/team/teamUtils";
import { useLineupTurn } from "@/features/team/workforce";
import { type Appointment, type CalendarDay } from "./types";
import { InlineList, PanelQuestion } from "./appointmentPanel/bookingStyle";
import { NewClientPage } from "./createAppointment/NewClientPage";
import { ClientPicker } from "./createAppointment/ClientPicker";
import { useWhenLabel } from "./createAppointment/createModel";
import { barberPrice } from "./createAppointment/barberPrice";
import { toastError } from "@/lib/query";

/**
 * Venta sin cita: registrar un servicio que ya se hizo sin agendar —quién vino, qué se hizo, con
 * quién y cuándo— para que cuente en ventas y en la comisión. Con la cara de «Crear cita»: la tarjeta
 * con la hora arriba, cada dato un campo que abre su lista en su sitio y un solo botón; al crearla
 * se abre el cobro.
 */

export interface WalkInSaleDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ctx: ModelContext;
  date: Date;
  now?: Date;
  /** La agenda del día: con ella se sabe quién está libre para atender ya. */
  day?: CalendarDay;
  onCreated: (appointment: Appointment) => void;
  /** Puede crear clientes: sale «Crear cliente» al elegir quién vino. */
  canCreateClient?: boolean;
}

type SaleField = "client" | "services" | "barber" | "start";

const FIRST_HOUR = "06:00";

const roundedClock = (date: Date): string => {
  const minutes = Math.floor((date.getHours() * 60 + date.getMinutes()) / 30) * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
};

export function WalkInSaleDrawer(props: WalkInSaleDrawerProps) {
  return <WalkInSalePanel key={useOpenKey(props.open)} {...props} />;
}

function WalkInSalePanel({ open, onOpenChange, ctx, date, now, day: agenda, onCreated, canCreateClient }: WalkInSaleDrawerProps) {
  const t = useAppT();
  const when = useWhenLabel();
  const create = useCreateAppointment();
  const nowDate = now ?? new Date();
  const walkInClient = ctx.catalog.clients.find((client) => client.type === "walkin");
  const [day, setDay] = React.useState<Date | null>(date);
  const [time, setTime] = React.useState(roundedClock(nowDate));
  const [clientId, setClientId] = React.useState(walkInClient?.id ?? "");
  const [serviceIds, setServiceIds] = React.useState<string[]>([]);
  // Lo que se hizo es lo único sin valor de entrada: se abre primero.
  const [openField, setOpenField] = React.useState<SaleField | null>("services");
  const fieldOf = (field: SaleField) => ({ open: openField === field, onOpenChange: (next: boolean) => setOpenField(next ? field : null) });

  // Quien llega sin cita va a quien le toca en la fila de Equipo (el que menos lleva hoy y está
  // libre); sin fila, al primero que quede libre.
  const today = isSameDay(date, nowDate);
  const branchId = useBranchId();
  const [newClient, setNewClient] = React.useState<{ query: string } | null>(null);
  const turn = useLineupTurn(branchId, "walkIn", open && today);
  const turnOrder = turn.data?.items.map((item) => item.memberId) ?? [];
  const turnIndex = (id: string) => (turnOrder.indexOf(id) === -1 ? Number.MAX_SAFE_INTEGER : turnOrder.indexOf(id));
  const ranked = ctx.catalog.barbers
    .map((barber) => ({ barber, free: agenda && today ? nextFreeMinute(barber, date, agenda.appointments, agenda.blocks, minutesOfDay(nowDate)) : null }))
    .sort((a, b) => turnIndex(a.barber.id) - turnIndex(b.barber.id) || (a.free ?? Infinity) - (b.free ?? Infinity));
  const firstFree = ranked.find((item) => item.free !== null && item.barber.acceptsWalkIns)?.barber.id ?? "";
  const [picked, setBarberId] = React.useState<string | null>(null);
  const barberId = picked ?? turn.data?.next ?? firstFree;
  const next = turn.data?.items.find((item) => item.memberId === turn.data?.next);

  const client = ctx.catalog.clients.find((item) => item.id === clientId);
  const optionOf = useClientOption();
  const clientShown = client && optionOf(client);
  const barber = ctx.catalog.barbers.find((item) => item.id === barberId);
  const services = ctx.catalog.services.filter((service) => serviceIds.includes(service.id));
  const minutes = services.reduce((sum, service) => sum + service.durationMin, 0);
  const price = barberPrice(barber, services);
  const [hour, minute] = time.split(":").map(Number);
  const start = day ? new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute) : null;
  const missing = services.length === 0 ? "calendar.walkInSale.missingService" : !barberId ? "calendar.walkInSale.missingBarber" : !start ? "calendar.walkInSale.missingStart" : null;

  const submit = () => {
    if (!day || services.length === 0 || !barberId) return;
    create.mutate(
      { clientId, barberId, serviceIds, start: `${format(day, "yyyy-MM-dd")}T${time}`, walkIn: true, repeat: "none", requestedBarberId: null },
      {
        onSuccess: (appointment) => {
          onOpenChange(false);
          onCreated(appointment);
        },
        onError: toastError,
      }
    );
  };

  return (
    <TaskPanel
      compactAs="full"
      compactCancelLabel={t("common.cancel")}
      closeDisabled={create.isPending}
      confirmDiscard={(newClient !== null || serviceIds.length > 0 || picked !== null || clientId !== (walkInClient?.id ?? "")) && !create.isPending}
      open={open}
      onOpenChange={onOpenChange}
      title={t("calendar.walkInSale.title")}
      subpage={
        newClient && (
          <NewClientPage
            query={newClient.query}
            branchId={branchId}
            clients={ctx.catalog.clients}
            onBack={() => setNewClient(null)}
            onPick={(id) => {
              setClientId(id);
              setNewClient(null);
              setOpenField(services.length === 0 ? "services" : null);
            }}
          />
        )
      }
      testId="walk-in-sale-drawer"
      cardTestId="walk-in-sale-cards"
      head={{
        eyebrow: t("calendar.walkInSale.title"),
        title: start ? when(start, nowDate, ctx.intl) : t("calendar.createV.noTimeYet"),
        lead: barber && services.length > 0 ? t("calendar.createV.withBarber", { name: barber.name, duration: durationLabel(minutes) }) : t("calendar.walkInSale.lead"),
      }}
      summary={services.length > 0 ? { label: t("calendar.createV.totalLine", { count: services.length, duration: durationLabel(minutes) }), value: ctx.formatMoney(price) } : null}
      action={{
        label: missing ? t(missing) : t("calendar.walkInSale.submitAt", { when: when(start!, nowDate, ctx.intl) }),
        icon: missing ? undefined : <ThemaIcon name="check" />,
        onClick: submit,
        disabled: Boolean(missing),
        pending: create.isPending,
        testId: "walk-in-sale-submit",
      }}
    >
      <PanelQuestion title={t("calendar.walkInSale.who")}>
        <PickerField
          field={{
            eyebrow: t("calendar.panel.fields.client"),
            value: clientShown?.label ?? "",
            placeholder: t("calendar.create.pickClient"),
            detail: clientShown?.detail,
            leading: clientShown?.leading,
            icon: "users",
            round: true,
            testId: "walk-in-sale-client",
          }}
          {...fieldOf("client")}
        >
          <ClientPicker
            clients={ctx.catalog.clients}
            selectedId={clientId}
            pinned={walkInClient}
            onCreateClient={canCreateClient ? (query) => setNewClient({ query }) : undefined}
            onPick={(id) => {
              setClientId(id);
              setOpenField(services.length === 0 ? "services" : null);
            }}
            onClose={() => setOpenField(null)}
          />
        </PickerField>
      </PanelQuestion>

      <PanelQuestion title={t("calendar.walkInSale.what")}>
        <div className="flex flex-col gap-2">
          <PickerField
            field={{
              eyebrow: t("calendar.panel.fields.services"),
              value: services.map((service) => service.name).join(" + "),
              placeholder: t("calendar.create.pickService"),
              detail: services.length > 0 ? `${durationLabel(minutes)} · ${ctx.formatMoney(price)}` : undefined,
              imageUrl: services[0]?.imageUrl,
              icon: "scissors",
              testId: "walk-in-sale-services",
            }}
            {...fieldOf("services")}
            list={{
              multiple: true,
              title: t("calendar.panel.fields.servicesTitle"),
              description: t("calendar.panel.fields.servicesHint"),
              options: serviceOptions(ctx.catalog.services, (service) => ctx.formatMoney(barberPrice(barber, [service]))),
              value: serviceIds,
              onPick: (id) => setServiceIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id])),
              done: { label: t("calendar.createV.done"), onClick: () => setOpenField(null), disabled: services.length === 0, testId: "walk-in-sale-services-done" },
            }}
          />
          <PickerField
            field={{
              eyebrow: t("calendar.panel.fields.barber"),
              value: barber?.name ?? "",
              placeholder: t("calendar.create.pickBarber"),
              detail: barber && next?.memberId === barber.id ? t("calendar.walkInSale.turnShort", { count: next.count }) : (barber?.level ?? undefined),
              leading: barber ? <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} /> : undefined,
              icon: "users",
              round: true,
              testId: "walk-in-sale-barber",
            }}
            {...fieldOf("barber")}
            list={{
              title: t("calendar.panel.fields.barberTitle"),
              description: next ? t("calendar.walkInSale.turn", { name: next.name, count: next.count }) : undefined,
              options: barberOptions(
                ranked.map((item) => item.barber),
                (item) => {
                  const free = ranked.find((row) => row.barber.id === item.id)?.free ?? null;
                  return [next?.memberId === item.id ? t("calendar.walkInSale.turnShort", { count: next.count }) : null, free !== null ? t("calendar.resource.free", { time: formatClock(atMinutes(date, free), ctx.intl) }) : null, services.length > 0 ? ctx.formatMoney(barberPrice(item, services)) : null].filter(Boolean).join(" · ");
                }
              ),
              value: barberId,
              onPick: (id) => {
                setBarberId(id);
                setOpenField(null);
              },
            }}
          />
          <PickerField
            field={{
              eyebrow: t("calendar.panel.fields.when"),
              value: start ? when(start, nowDate, ctx.intl) : "",
              placeholder: t("calendar.createV.pickTime"),
              detail: services.length > 0 ? durationLabel(minutes) : undefined,
              icon: "calendar",
              testId: "walk-in-sale-when",
            }}
            {...fieldOf("start")}
          >
            <WhenPicker day={day} time={time} onDay={setDay} onTime={setTime} onClose={() => setOpenField(null)} />
          </PickerField>
        </div>
      </PanelQuestion>
    </TaskPanel>
  );
}

/** Cuándo fue: el día y la hora, en la lista que se abre bajo el campo. */
function WhenPicker({ day, time, onDay, onTime, onClose }: { day: Date | null; time: string; onDay: (day: Date | null) => void; onTime: (time: string) => void; onClose: () => void }) {
  const t = useAppT();
  const { current } = useLocale();
  return (
    <InlineList title={t("calendar.walkInSale.whenTitle")} onClose={onClose}>
      <div className="grid gap-3 px-1 sm:grid-cols-2">
        <DatePicker label={t("calendar.walkInSale.date")} value={day} onChange={(value) => onDay(value ?? null)} locale={current.intl} />
        <Field label={t("calendar.walkInSale.time")}>
          <TimePicker min={FIRST_HOUR} value={time} onChange={onTime} data-testid="walk-in-sale-time" />
        </Field>
      </div>
    </InlineList>
  );
}
