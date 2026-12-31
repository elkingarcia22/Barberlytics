import { format, parseISO } from "date-fns";
import { useLocalSearchParams } from "expo-router";

import { findBarber, findClient } from "@/features/calendar/calendarModel";
import { waitlistMatch, type WaitlistMatch } from "@/features/calendar/dayBrief";
import type { WaitlistEntry } from "@/features/calendar/types";
import { waitlistWhen, WINDOW_KEYS } from "@/features/calendar/waitlistModel";
import { describeError } from "@/lib/api/errors";
import { useRemoveFromWaitlist, useWaitlist } from "~/data/agendaViews";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Avatar, Badge } from "~/vaho/data-display";
import { shortDate } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { useOfflineBlock } from "~/vaho/device/network";
import { EmptyState, toast, toastError } from "~/vaho/feedback";
import { DataList, type ListItemSpec } from "~/vaho/lists";
import { confirm } from "~/vaho/overlays";

import { agendaNotice } from "./agendaNotice";
import { addToWaitlist, newAppointment } from "./agendaRoutes";
import { clock, dateOfRoute } from "./agendaText";
import { useAgendaDay } from "./useAgendaDay";

interface Row {
  entry: WaitlistEntry;
  /** El hueco que se le puede ofrecer el día que se mira. */
  match: WaitlistMatch | null;
  name: string;
}

/** Quién espera un hueco. Primero, a quien ya se le puede ofrecer uno: tocarlo abre la cita con todo puesto. */
export function WaitlistScreen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  const { status } = useSession();
  const dateKey = dateOfRoute(fecha);
  const { ctx, day, date, now, error: contextError, refetch } = useAgendaDay(dateKey);
  const waitlist = useWaitlist();
  const remove = useRemoveFromWaitlist();
  const offline = useOfflineBlock("Cambiar la lista de espera");

  const isReady = Boolean(ctx && waitlist.data);
  const rows: Row[] =
    ctx && waitlist.data
      ? waitlist.data
          .map((entry) => ({ entry, match: day ? waitlistMatch(entry, day, ctx.catalog, date, now) : null, name: findClient(ctx.catalog, entry.clientId)?.name ?? "Cliente" }))
          .sort((a, b) => Number(Boolean(b.match)) - Number(Boolean(a.match)))
      : [];
  const error = isReady ? null : (waitlist.error ?? contextError);
  const reload = () => Promise.all([waitlist.refetch({ throwOnError: true }), refetch()]);

  const item = ({ entry, match, name }: Row): ListItemSpec => {
    const service = ctx?.catalog.services.find(({ id }) => id === entry.serviceId);
    const barber = ctx ? findBarber(ctx.catalog, entry.barberId) : undefined;
    const when = waitlistWhen(entry.slots, (key) => shortDate(parseISO(key), now), (window) => t(WINDOW_KEYS[window]).toLowerCase(), t("calendar.waitlist.or"));
    return {
      leading: <Avatar name={name} src={ctx ? findClient(ctx.catalog, entry.clientId)?.avatarUrl : undefined} />,
      title: name,
      // Cuándo puede va delante: si no cabe todo, se corta el final.
      description: [when, service?.name, barber?.name.split(" ")[0] ?? t("calendar.waitlist.anyBarber")].filter(Boolean).join(" · "),
      descriptionLines: 2,
      badge: match ? <Badge variant="positive">{t("calendar.waitlist.match", { time: clock(match.start), barber: match.barber.name.split(" ")[0] })}</Badge> : undefined,
    };
  };
  const schedule = ({ entry, match }: Row) => {
    const first = entry.slots[0];
    newAppointment({
      waitlistId: entry.id,
      clientId: entry.clientId,
      serviceIds: [entry.serviceId],
      barberId: match?.barber.id ?? entry.barberId ?? undefined,
      date: match ? dateKey : first?.date,
      time: match ? format(match.start, "HH:mm") : undefined,
    });
  };
  const drop = async ([row]: readonly Row[]) => {
    if (!row) return;
    if (offline) {
      toast.error(offline);
      return;
    }
    const accepted = await confirm({ title: t("calendar.waitlist.removeTitle", { name: row.name }), message: t("calendar.waitlist.removeHint"), confirmLabel: "Quitar", destructive: true });
    if (accepted) remove.mutate(row.entry.id, { onSuccess: () => agendaNotice("Fuera de la lista de espera", { description: row.name }), onError: toastError });
  };

  return (
    <DataList
      title={t("calendar.waitlist.title")}
      rows={rows}
      getRowId={({ entry }) => entry.id}
      item={item}
      noun="cliente"
      onRowPress={schedule}
      actions={[{ id: "remove", label: "Quitar", icon: "close", tone: "danger", swipe: "trailing", onPress: (picked) => void drop(picked) }]}
      loading={!isReady && !error && status !== "demo"}
      error={error ? describeError(error).title : null}
      onRetry={() => void reload().catch(() => undefined)}
      onRefresh={reload}
      screenActions={[{ id: "add", label: t("calendar.waitlist.add"), icon: "userAdd", scope: ["screen"], primary: true, create: true, blockedReason: offline ?? null, onSelect: () => addToWaitlist(dateKey) }]}
      summary={rows.length ? "Toca a alguien para agendarle. Desliza para quitarlo." : undefined}
      emptyState={<EmptyState icon="users" title="Nadie espera un hueco" description="Añade a quien quiera venir antes o un día que está lleno." />}
      header={<OfflineBanner lastSync={waitlist.dataUpdatedAt ? new Date(waitlist.dataUpdatedAt) : undefined} />}
    />
  );
}
