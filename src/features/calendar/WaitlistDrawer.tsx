import * as React from "react";
import { format } from "date-fns";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { ListOrdered } from "@/icons/glyphs/ListOrdered";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ConfirmDialog, DrawerSection, } from "@/components/overlays";
import { useCompactViewport } from "@/components/action-rail";
import { AgendaWindow, PanelSubpage } from "./compact/AgendaWindow";
import { Field, SearchableSelect } from "@/components/forms";
import { DatePicker, TimePicker } from "@/components/date";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/typography";
import { QueryBoundary, toastError } from "@/lib/query";
import { ClientAvatar, ServiceThumb } from "./calendarShared";
import { clockLabel, useOpenKey } from "./calendarFormat";
import { findBarber, findClient, type ModelContext } from "./calendarModel";
import { useAddToWaitlist, useRemoveFromWaitlist, useWaitlistQuery } from "./queries";
import { waitlistInScope } from "./calendarAccess";
import { Badge } from "@/components/ui/badge";
import { formatClock } from "@/components/scheduling";
import { waitlistMatch, type WaitlistMatch } from "./dayBrief";
import { CLIENT_TYPE_KEYS, type CalendarDay, type WaitlistEntry } from "./types";
import { personSearchText } from "@/lib/search/personSearch";

/**
 * La lista de espera: quién espera un hueco, para qué servicio, con quién y
 * en qué franjas le sirve. Desde aquí se le agenda cuando se libera algo.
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
}

interface DraftSlot {
  date: Date | null;
  time: string;
}

const FIRST_HOUR = "08:00";

export function WaitlistDrawer(props: WaitlistDrawerProps) {
  return <WaitlistPanel key={useOpenKey(props.open)} {...props} />;
}

function WaitlistPanel({ open, onOpenChange, branchId, ctx, date, day, onSchedule }: WaitlistDrawerProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  const { current, formatDate } = useLocale();
  const query = useWaitlistQuery(branchId, null, open);
  // Un barbero ve los suyos y los de «cualquier barbero», que puede tomar.
  const inScope = (entry: WaitlistEntry) => waitlistInScope(entry, ctx.access?.ownBarberId ?? null);
  const add = useAddToWaitlist();
  const remove = useRemoveFromWaitlist();
  /** A quién se va a quitar de la lista: se confirma antes. */
  const [removing, setRemoving] = React.useState<{ id: string; name: string } | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [clientId, setClientId] = React.useState("");
  const [serviceId, setServiceId] = React.useState("");
  const [barberId, setBarberId] = React.useState("any");
  const [slots, setSlots] = React.useState<DraftSlot[]>([{ date, time: "10:00" }]);

  const submit = () => {
    add.mutate(
      {
        branchId,
        clientId,
        serviceId,
        barberId: barberId === "any" ? null : barberId,
        slots: slots.filter((slot) => slot.date).map((slot) => ({ date: format(slot.date as Date, "yyyy-MM-dd"), time: slot.time })),
      },
      {
        onSuccess: () => {
          toast.success(t("calendar.waitlist.added"));
          setAdding(false);
          // El siguiente empieza en blanco: con el cliente anterior puesto se apuntaba dos veces a la misma persona.
          setClientId("");
          setServiceId("");
          setBarberId("any");
          setSlots([{ date, time: "10:00" }]);
        },
        onError: toastError,
      }
    );
  };

  const addSlot = (
    <Button variant="ghost" size="sm" className="max-lg:h-11 max-lg:self-start" onClick={() => setSlots((list) => [...list, { date, time: "10:00" }])}>
      <Plus /> {t("calendar.waitlist.addSlot")}
    </Button>
  );
  const confirm = (
    <Button size="sm" className="max-lg:h-12 max-lg:flex-1 max-lg:text-base" onClick={submit} disabled={!clientId || !serviceId || add.isPending} data-testid="waitlist-confirm">
      {t("calendar.waitlist.confirm")}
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
        <div key={index} className="grid gap-3 sm:grid-cols-2">
          <DatePicker label={t("calendar.waitlist.slot", { n: index + 1 })} value={slot.date} onChange={(value) => setSlots((list) => list.map((item, i) => (i === index ? { ...item, date: value ?? null } : item)))} locale={current.intl} />
          <Field label={t("calendar.walkInSale.time")}>
            <TimePicker min={FIRST_HOUR} value={slot.time} onChange={(value) => setSlots((list) => list.map((item, i) => (i === index ? { ...item, time: value } : item)))} />
          </Field>
        </div>
      ))}
    </>
  );
  const list = (
    <QueryBoundary query={query} skeleton="list" empty={{ when: (data) => data.items.filter(inScope).length === 0, render: <EmptyState icon="task" title={t("calendar.waitlist.empty")} /> }}>
      {(data) => (
        <ListItemGroup>
          {data.items.filter(inScope).map((entry) => {
            const client = findClient(ctx.catalog, entry.clientId);
            const service = ctx.catalog.services.find((item) => item.id === entry.serviceId);
            const barber = findBarber(ctx.catalog, entry.barberId);
            const name = client?.name ?? "";
            const match = day ? waitlistMatch(entry, day, ctx.catalog, date, ctx.now) : null;
            const what = `${service?.name ?? ""} · ${barber?.name ?? t("calendar.waitlist.anyBarber")}`;
            const when = entry.slots.map((slot) => `${formatDate(new Date(`${slot.date}T00:00:00`), { day: "numeric", month: "short" })} ${clockLabel(slot.time, ctx.intl)}`).join(", ");
            return (
              <ListItem
                key={entry.id}
                // En el teléfono se agenda tocando la fila, y cuándo puede va delante: si no cabe todo, se corta el final.
                onClick={compact ? () => onSchedule(entry, match ?? undefined) : undefined}
                leading={<ClientAvatar client={client} name={name} />}
                title={name}
                description={compact ? `${when} · ${what}` : `${what} · ${when}`}
                badge={match ? <Badge variant="secondary">{t("calendar.waitlist.match", { time: formatClock(match.start, ctx.intl), barber: match.barber.name.split(" ")[0] })}</Badge> : undefined}
                actions={
                  <>
                    {compact ? null : match ? (
                      <Button size="xs" onClick={() => onSchedule(entry, match)} data-testid={`waitlist-offer-${entry.id}`}>
                        <CalendarPlus /> {t("calendar.waitlist.offer")}
                      </Button>
                    ) : (
                      <Button size="icon-sm" variant="ghost" aria-label={`${t("calendar.waitlist.schedule")}: ${name}`} onClick={() => onSchedule(entry)}>
                        <CalendarPlus />
                      </Button>
                    )}
                    <Button size="icon-sm" variant="destructive" aria-label={`${t("calendar.waitlist.remove")}: ${name}`} onClick={() => setRemoving({ id: entry.id, name })}>
                      <Trash2 />
                    </Button>
                  </>
                }
              />
            );
          })}
        </ListItemGroup>
      )}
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

  // En pantalla chica el nombre ya va en la barra: la lista ocupa la página, y apuntar a alguien es una página aparte
  // con su botón abajo, no un formulario metido dentro de la tarjeta.
  if (compact) {
    return (
      <AgendaWindow
        as="page"
        open={open}
        onOpenChange={onOpenChange}
        size="lg"
        title={t("calendar.waitlist.title")}
        footer={
          <footer className="flex shrink-0 gap-2 px-5 py-4">
            {adding ? (
              confirm
            ) : (
              <Button className="h-12 flex-1 text-base" onClick={() => setAdding(true)} data-testid="waitlist-add">
                <Plus /> {t("calendar.waitlist.add")}
              </Button>
            )}
          </footer>
        }
      >
        <div data-testid="waitlist-drawer">
          {adding ? (
            <PanelSubpage title={t("calendar.waitlist.add")} onBack={() => setAdding(false)}>
              {fields}
              {addSlot}
            </PanelSubpage>
          ) : (
            list
          )}
        </div>
        {removeDialog}
      </AgendaWindow>
    );
  }

  return (
    <AgendaWindow as="page" open={open} onOpenChange={onOpenChange} size="lg" title={t("calendar.waitlist.title")} description={t("calendar.waitlist.hint")}>
      <div className="space-y-3" data-testid="waitlist-drawer">
        <DrawerSection
          icon={ListOrdered}
          tone="brand"
          title={t("calendar.waitlist.title")}
          hint={t("calendar.waitlist.hint")}
          action={
            <Button size="xs" variant="outline" onClick={() => setAdding((value) => !value)} data-testid="waitlist-add">
              <Plus /> {t("calendar.waitlist.add")}
            </Button>
          }
        >
          <div className="space-y-3">
            {adding && (
              <div className="space-y-3 rounded-lg bg-surface-subtle p-3">
                {fields}
                <div className="flex flex-wrap justify-between gap-2">
                  {addSlot}
                  {confirm}
                </div>
              </div>
            )}

            {list}
          </div>
        </DrawerSection>
        <Text variant="caption">{t("calendar.waitlist.hint")}</Text>
      </div>
      {removeDialog}
    </AgendaWindow>
  );
}
