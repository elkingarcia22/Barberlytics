import * as React from "react";
import { addMinutes, format, isSameDay } from "date-fns";
import { Link } from "react-router";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { Settings } from "@/icons/glyphs/Settings";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ConfirmDialog } from "@/components/overlays";
import { useCompactViewport } from "@/components/action-rail";
import { AgendaWindow, PanelSubpage } from "./compact/AgendaWindow";
import { Field, SearchableSelect } from "@/components/forms";
import { DatePicker } from "@/components/date";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/typography";
import { QueryBoundary, toastError } from "@/lib/query";
import { ClientAvatar, ClientTypeBadge, ServiceThumb } from "./calendarShared";
import { useOpenKey } from "./calendarFormat";
import { findBarber, findClient, type ModelContext } from "./calendarModel";
import { useAddToWaitlist, useRemoveFromWaitlist, useWaitlistQuery } from "./queries";
import { waitlistInScope } from "./calendarAccess";
import { Badge } from "@/components/ui/badge";
import { formatClock, ScheduleCarryGhost, useScheduleCarry, type ScheduleDropIn, type ScheduleEvent } from "@/components/scheduling";
import { waitlistMatch, type WaitlistMatch } from "./dayBrief";
import { dayKeyOf, groupWaitlist, WAITLIST_WINDOWS, WAITLIST_ZONE, waitlistEventId, waitlistWhen, WINDOW_KEYS } from "./waitlistModel";
import { CLIENT_TYPE_KEYS, type CalendarDay, type WaitlistEntry, type WaitlistWindow } from "./types";
import { personSearchText } from "@/lib/search/personSearch";

/**
 * La lista de espera: quién espera un hueco, para qué servicio, con quién y
 * en qué franjas le sirve. En escritorio vive al lado de la agenda: se
 * arrastra a alguien hasta un hueco para agendarlo y una cita soltada encima
 * vuelve a esperar (`WAITLIST_ZONE`). Lo mismo se hace con los botones.
 */


export interface WaitlistDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: string;
  ctx: ModelContext;
  date: Date;
  /** La agenda del día que se mira: con ella se sabe a quién se le puede ofrecer un hueco ya. */
  day?: CalendarDay;
  onSchedule: (entry: WaitlistEntry, match?: WaitlistMatch) => void;
  /** La rejilla que se ve al lado: con ella, las personas se arrastran a un hueco. */
  dropIn?: React.RefObject<ScheduleDropIn | null>;
  /** A dónde se cambian los minutos para aceptar y llegar; sin él (el rol no puede) no hay engranaje. */
  settingsHref?: string;
}

interface DraftSlot {
  date: Date | null;
  window: WaitlistWindow;
}

const NO_GRID: React.RefObject<ScheduleDropIn | null> = { current: null };

export function WaitlistDrawer(props: WaitlistDrawerProps) {
  return <WaitlistPanel key={useOpenKey(props.open)} {...props} />;
}

function WaitlistPanel({ open, onOpenChange, branchId, ctx, date, day, onSchedule, dropIn, settingsHref }: WaitlistDrawerProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  const { current, formatDate } = useLocale();
  const query = useWaitlistQuery(branchId, null, open);
  // Un barbero ve los suyos y los de «cualquier barbero», que puede tomar.
  const inScope = (entry: WaitlistEntry) => waitlistInScope(entry, ctx.access?.ownBarberId ?? null);
  // Apuntar y agendar es crear; quitar a alguien, cambiar la agenda.
  const canCreate = ctx.access?.canCreateAppointments ?? true;
  const canEdit = ctx.access?.canEditAppointments ?? true;
  const add = useAddToWaitlist();
  const remove = useRemoveFromWaitlist();
  /** A quién se va a quitar de la lista: se confirma antes. */
  const [removing, setRemoving] = React.useState<{ id: string; name: string } | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [clientId, setClientId] = React.useState("");
  const [serviceId, setServiceId] = React.useState("");
  const [barberId, setBarberId] = React.useState("any");
  const [slots, setSlots] = React.useState<DraftSlot[]>([{ date, window: "any" }]);
  const { carrying, bind } = useScheduleCarry(dropIn ?? NO_GRID);

  const changeSlot = (index: number, patch: Partial<DraftSlot>) => setSlots((list) => list.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)));
  const submit = () => {
    add.mutate(
      {
        branchId,
        clientId,
        serviceId,
        barberId: barberId === "any" ? null : barberId,
        slots: slots.filter((slot) => slot.date).map((slot) => ({ date: format(slot.date as Date, "yyyy-MM-dd"), window: slot.window })),
      },
      {
        onSuccess: () => {
          toast.success(t("calendar.waitlist.added"));
          setAdding(false);
          // El siguiente empieza en blanco: con el cliente anterior puesto se apuntaba dos veces a la misma persona.
          setClientId("");
          setServiceId("");
          setBarberId("any");
          setSlots([{ date, window: "any" }]);
        },
        onError: toastError,
      }
    );
  };

  const addSlot = (
    <Button variant="ghost" size="sm" className="self-start max-lg:h-11" onClick={() => setSlots((list) => [...list, { date, window: "any" }])}>
      <Plus /> {t("calendar.waitlist.addSlot")}
    </Button>
  );
  const fields = (
    <>
      <Field label={t("calendar.field.client")} required>
        <SearchableSelect
          value={clientId}
          onValueChange={setClientId}
          placeholder={t("calendar.create.pickClient")}
          options={ctx.catalog.clients.filter((client) => client.type !== "walkin").map((client) => ({ value: client.id, label: client.name, description: `${client.phone} · ${t(CLIENT_TYPE_KEYS[client.type])}`, keywords: personSearchText(client), leading: <ClientAvatar client={client} size="sm" /> }))}
        />
      </Field>
      <Field label={t("calendar.field.service")} required>
        <SearchableSelect
          value={serviceId}
          onValueChange={setServiceId}
          placeholder={t("calendar.create.pickService")}
          options={ctx.catalog.services.map((item) => ({ value: item.id, label: item.name, description: t("calendar.create.durationPrice", { minutes: item.durationMin, price: ctx.formatMoney(item.price) }), leading: <ServiceThumb service={item} /> }))}
        />
      </Field>
      <Field label={t("calendar.field.barber")}>
        <Select value={barberId} onValueChange={setBarberId}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">{t("calendar.waitlist.anyBarber")}</SelectItem>
            {ctx.catalog.barbers.map((barber) => (
              <SelectItem key={barber.id} value={barber.id}>
                {barber.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {slots.map((slot, index) => (
        <div key={index} className="flex items-end gap-2">
          <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
            <Field label={slots.length > 1 ? t("calendar.waitlist.slot", { n: index + 1 }) : t("calendar.waitlist.day")}>
              <DatePicker value={slot.date} onChange={(value) => changeSlot(index, { date: value ?? null })} locale={current.intl} />
            </Field>
            <Field label={t("calendar.waitlist.window")}>
              <Select value={slot.window} onValueChange={(value) => changeSlot(index, { window: value as WaitlistWindow })}>
                <SelectTrigger data-testid={`waitlist-window-${index}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WAITLIST_WINDOWS.map((window) => (
                    <SelectItem key={window} value={window}>
                      {t(WINDOW_KEYS[window])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          {slots.length > 1 && (
            <Button variant="destructive" size="icon" aria-label={t("calendar.waitlist.removeSlot", { n: index + 1 })} onClick={() => setSlots((list) => list.filter((_, i) => i !== index))}>
              <Trash2 />
            </Button>
          )}
        </div>
      ))}
    </>
  );
  const nameOf = (entry: WaitlistEntry) => findClient(ctx.catalog, entry.clientId)?.name ?? "";
  const serviceOf = (entry: WaitlistEntry) => ctx.catalog.services.find((item) => item.id === entry.serviceId);
  const formatDay = (key: string) => formatDate(new Date(`${key}T00:00:00`), { day: "numeric", month: "short" });
  const sinceOf = (entry: WaitlistEntry) => {
    const at = new Date(entry.createdAt);
    return isSameDay(at, ctx.now ?? new Date(0)) ? t("calendar.waitlist.since", { time: formatClock(at, ctx.intl) }) : t("calendar.waitlist.sinceDay", { day: formatDay(dayKeyOf(at)) });
  };

  /** Ya se le ofreció un hueco: hasta cuándo puede tomarlo antes de que pase al siguiente. */
  const offerOf = (entry: WaitlistEntry) => (entry.offer ? t("calendar.waitlist.offered", { time: formatClock(new Date(entry.offer.expiresAt), ctx.intl) }) : null);

  const row = (entry: WaitlistEntry) => {
    const client = findClient(ctx.catalog, entry.clientId);
    const service = serviceOf(entry);
    const barber = findBarber(ctx.catalog, entry.barberId);
    const name = nameOf(entry);
    const match = day ? waitlistMatch(entry, day, ctx.catalog, date, ctx.now) : null;
    const who = barber?.name ?? t("calendar.waitlist.anyBarber");
    const when = waitlistWhen(entry.slots, formatDay, (window) => t(WINDOW_KEYS[window]).toLowerCase(), t("calendar.waitlist.or"));
    const what = service ? `${service.name} · ${t("calendar.create.durationPrice", { minutes: service.durationMin, price: ctx.formatMoney(service.price) })}` : "";
    // Solo dice qué es y cuánto dura: la hora se la da el hueco donde caiga.
    const carried: ScheduleEvent = { id: waitlistEventId(entry), resourceId: entry.barberId ?? "", start: date, end: addMinutes(date, service?.durationMin ?? 30), title: name, subtitle: service?.name };
    const canCarry = !compact && dropIn !== undefined;
    return (
      <ListItem
        key={entry.id}
        // En el teléfono se agenda tocando la fila, y cuándo puede va delante: si no cabe todo, se corta el final.
        onClick={compact && canCreate ? () => onSchedule(entry, match ?? undefined) : undefined}
        className={canCarry ? "cursor-grab select-none active:cursor-grabbing" : undefined}
        data-testid={`waitlist-row-${entry.id}`}
        {...(canCarry ? bind(carried) : undefined)}
        leading={<ClientAvatar client={client} name={name} />}
        title={
          compact || !client ? (
            name
          ) : (
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate">{name}</span> <ClientTypeBadge type={client.type} />
            </span>
          )
        }
        description={
          compact ? (
            `${when} · ${what} · ${who}`
          ) : (
            <>
              <span className="block truncate" title={what}>
                {what}
              </span>
              <span className="line-clamp-2 whitespace-normal" title={`${when} · ${who}`}>
                {when} · {who}
              </span>
              <span className={match ? "block truncate font-medium text-text-primary" : "block truncate text-text-muted"}>{match ? t("calendar.waitlist.match", { time: formatClock(match.start, ctx.intl), barber: match.barber.name.split(" ")[0] }) : (offerOf(entry) ?? sinceOf(entry))}</span>
            </>
          )
        }
        badge={compact && match ? <Badge variant="secondary">{t("calendar.waitlist.match", { time: formatClock(match.start, ctx.intl), barber: match.barber.name.split(" ")[0] })}</Badge> : compact && entry.offer ? <Badge variant="neutral">{offerOf(entry)}</Badge> : undefined}
        actions={
          <>
            {!compact && canCreate && (
              <Button
                size="icon-sm"
                variant={match ? "default" : "ghost"}
                aria-label={`${t(match ? "calendar.waitlist.offer" : "calendar.waitlist.schedule")}: ${name}`}
                onClick={() => onSchedule(entry, match ?? undefined)}
                data-testid={match ? `waitlist-offer-${entry.id}` : undefined}
              >
                <CalendarPlus />
              </Button>
            )}
            {canEdit && (
              <Button size="icon-sm" variant="destructive" aria-label={`${t("calendar.waitlist.remove")}: ${name}`} onClick={() => setRemoving({ id: entry.id, name })}>
                <Trash2 />
              </Button>
            )}
          </>
        }
      />
    );
  };
  const group = (title: string, entries: readonly WaitlistEntry[]) =>
    entries.length > 0 && (
      <section aria-label={title} className="flex flex-col gap-2">
        <Text variant="label">{title}</Text>
        <ListItemGroup records>{entries.map(row)}</ListItemGroup>
      </section>
    );
  const list = (
    <QueryBoundary query={query} skeleton="list" empty={{ when: (data) => data.items.filter(inScope).length === 0, render: <EmptyState icon="task" title={t("calendar.waitlist.empty")} description={compact ? undefined : t("calendar.waitlist.dragHint")} /> }}>
      {(data) => {
        const { today, later } = groupWaitlist(data.items.filter(inScope), dayKeyOf(date), dayKeyOf(ctx.now ?? date));
        return (
          <div className="flex flex-col gap-5">
            {group(t("calendar.waitlist.thisDay"), today)}
            {group(t("calendar.waitlist.later"), later)}
          </div>
        );
      }}
    </QueryBoundary>
  );

  const removeDialog = (
    <ConfirmDialog
      open={removing !== null}
      onOpenChange={(open) => !open && setRemoving(null)}
      variant="destructive"
      title={t("calendar.waitlist.removeTitle", { name: removing?.name ?? "" })}
      description={t("calendar.waitlist.removeHint")}
      confirmLabel={t(compact ? "calendar.checkout.remove" : "calendar.waitlist.remove")}
      cancelLabel={t("common.cancel")}
      loading={remove.isPending}
      onConfirm={() => removing && remove.mutate(removing.id, { onSettled: () => setRemoving(null) })}
    />
  );

  // Apuntar a alguien es una página del panel, con su botón abajo: nunca un formulario dentro de la lista.
  return (
    <AgendaWindow
      as="page"
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("calendar.waitlist.title")}
      description={compact || adding ? undefined : t("calendar.waitlist.dragHint")}
      headerActions={
        settingsHref && !compact ? (
          <Button asChild size="icon-sm" variant="ghost">
            <Link to={settingsHref} aria-label={t("calendar.waitlist.settings")} title={t("calendar.waitlist.settings")}>
              <Settings />
            </Link>
          </Button>
        ) : undefined
      }
      footer={!canCreate ? undefined :
        <footer className="flex shrink-0 gap-2 px-5 py-4">
          {adding ? (
            <Button className="flex-1 max-lg:h-12 max-lg:text-base" onClick={submit} disabled={!clientId || !serviceId || !slots.some((slot) => slot.date) || add.isPending} data-testid="waitlist-confirm">
              {t("calendar.waitlist.confirm")}
            </Button>
          ) : (
            <Button className="flex-1 max-lg:h-12 max-lg:text-base" onClick={() => setAdding(true)} data-testid="waitlist-add">
              <Plus /> {t("calendar.waitlist.add")}
            </Button>
          )}
        </footer>
      }
    >
      <div
        // Toda la lista recibe la cita que se suelta: ocupa el alto del panel aunque haya una sola persona.
        data-schedule-dropzone={adding || compact || !canEdit ? undefined : WAITLIST_ZONE}
        className="min-h-[60vh] rounded-xl transition-colors data-[schedule-over]:bg-primary/10 data-[schedule-over]:ring-2 data-[schedule-over]:ring-primary/60"
        data-testid="waitlist-drawer"
      >
        {adding ? (
          <PanelSubpage title={t("calendar.waitlist.add")} onBack={() => setAdding(false)}>
            {fields}
            {addSlot}
          </PanelSubpage>
        ) : (
          list
        )}
      </div>
      <ScheduleCarryGhost carrying={carrying} />
      {removeDialog}
    </AgendaWindow>
  );
}
