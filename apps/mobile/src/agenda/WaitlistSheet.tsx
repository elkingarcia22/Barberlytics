import { parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { findBarber, findClient } from "@/features/calendar/calendarModel";
import type { WaitlistWindow } from "@/features/calendar/types";
import { WAITLIST_WINDOWS, WINDOW_KEYS } from "@/features/calendar/waitlistModel";
import { describeError } from "@/lib/api/errors";
import { useAddToWaitlist } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { Avatar } from "~/vaho/data-display";
import { DatePicker } from "~/vaho/date";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toastError } from "~/vaho/feedback";
import { FormSheet } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";

import { agendaNotice } from "./agendaNotice";
import { useAgendaDay } from "./useAgendaDay";

interface Slot {
  date: string;
  window: WaitlistWindow;
}
const ANYONE = "any";

/** Apuntar a alguien que espera un hueco: quién, qué se hace, con quién y qué ratos le sirven. */
export function WaitlistSheet({ date }: { date: string }) {
  const add = useAddToWaitlist();
  const offline = useOfflineBlock("Apuntar a la lista de espera");
  const { ctx, can, error, refetch } = useAgendaDay(date);
  const [clientId, setClientId] = React.useState("");
  const [serviceId, setServiceId] = React.useState("");
  const [barberId, setBarberId] = React.useState(ANYONE);
  const [slots, setSlots] = React.useState<readonly Slot[]>([{ date, window: "any" }]);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const client = ctx ? findClient(ctx.catalog, clientId) : undefined;
  const service = ctx?.catalog.services.find(({ id }) => id === serviceId);
  const barber = ctx && barberId !== ANYONE ? findBarber(ctx.catalog, barberId) : undefined;
  const change = (index: number, patch: Partial<Slot>) => setSlots((list) => list.map((slot, position) => (position === index ? { ...slot, ...patch } : slot)));

  const save = async () => {
    const entry = { clientId, serviceId, barberId: barberId === ANYONE ? null : barberId, slots: [...slots] };
    const description = client?.name;
    try {
      await add.mutateAsync(entry);
      agendaNotice(t("calendar.waitlist.added"), { description });
      setSaved(true);
    } catch (failure) {
      toastError(failure);
      throw failure;
    }
  };

  return (
    <FormSheet
      title={t("calendar.waitlist.add")}
      submitLabel="Apuntar a la lista"
      onSubmit={save}
      dirty={!isSaved && Boolean(clientId || serviceId || slots.length > 1)}
      pending={add.isPending && !isSaved}
      disabled={!clientId || !serviceId || Boolean(offline)}
    >
      <PickerField
        field={{ eyebrow: t("calendar.field.client"), value: client?.name ?? "", placeholder: t("calendar.create.pickClient"), detail: can.canContact ? client?.phone : undefined, imageUrl: client?.avatarUrl, round: true, icon: client ? undefined : "users", testID: "espera-cliente" }}
        list={{
          title: t("calendar.field.client"),
          inSheet: true,
          search: true,
          searchPlaceholder: can.canContact ? "Buscar por nombre o celular" : "Buscar por nombre",
          emptyMessage: "No está en tus clientes",
          options: [...(ctx?.catalog.clients ?? [])]
            .filter(({ type }) => type !== "walkin")
            .sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name))
            .map((item) => ({ value: item.id, label: item.name, detail: can.canContact && item.phone ? item.phone : undefined, leading: <Avatar name={item.name} src={item.avatarUrl} size="sm" /> })),
          value: clientId || null,
          onValueChange: (value) => setClientId(String(value)),
        }}
      />
      <PickerField
        field={{ eyebrow: t("calendar.field.service"), value: service?.name ?? "", placeholder: t("calendar.create.pickService"), icon: "scissors", testID: "espera-servicio" }}
        list={{
          title: t("calendar.field.service"),
          inSheet: true,
          search: true,
          searchPlaceholder: t("calendar.create.searchServices"),
          options: (ctx?.catalog.services ?? []).map((item) => ({ value: item.id, label: item.name, detail: t("calendar.create.durationPrice", { minutes: item.durationMin, price: ctx?.formatMoney(item.price) ?? "" }) })),
          value: serviceId || null,
          onValueChange: (value) => setServiceId(String(value)),
        }}
      />
      <PickerField
        field={{ eyebrow: t("calendar.field.barber"), value: barber?.name ?? t("calendar.waitlist.anyBarber"), imageUrl: barber?.avatarUrl, round: true, icon: barber ? undefined : "users" }}
        list={{ title: t("calendar.field.barber"), inSheet: true, options: [{ value: ANYONE, label: t("calendar.waitlist.anyBarber") }, ...(ctx?.catalog.barbers ?? []).map(({ id, name }) => ({ value: id, label: name }))], value: barberId, onValueChange: (value) => setBarberId(String(value)) }}
      />
      {slots.map((slot, index) => (
        <View key={index} className="gap-3">
          <DatePicker label={slots.length > 1 ? t("calendar.waitlist.slot", { n: index + 1 }) : "Qué día le sirve"} value={parseISO(slot.date)} onValueChange={(next) => next && change(index, { date: dayKey(next) })} />
          <PickerField
            field={{ eyebrow: t("calendar.waitlist.window"), value: t(WINDOW_KEYS[slot.window]), icon: "clock" }}
            list={{
              title: t("calendar.waitlist.window"),
              inSheet: true,
              options: WAITLIST_WINDOWS.map((window) => ({ value: window, label: t(WINDOW_KEYS[window]) })),
              value: slot.window,
              onValueChange: (value) => change(index, { window: String(value) as WaitlistWindow }),
            }}
          />
          {index > 0 ? (
            <Button variant="ghost" onPress={() => setSlots((list) => list.filter((_, position) => position !== index))}>
              Quitar este día
            </Button>
          ) : null}
        </View>
      ))}
      <Button variant="outline" onPress={() => setSlots((list) => [...list, { date, window: "any" }])}>
        {t("calendar.waitlist.addSlot")}
      </Button>
      {error ? (
        <Alert
          tone="negative"
          title={describeError(error).title}
          action={
            <Button size="sm" variant="outline" onPress={() => void refetch()}>
              Intentar de nuevo
            </Button>
          }
        />
      ) : null}
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
