import { router, Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { appointmentRange, appointmentStart, attendeeName, findBarber, findClient } from "@/features/calendar/calendarModel";
import type { Appointment } from "@/features/calendar/types";
import { describeError } from "@/lib/api/errors";
import { t } from "~/i18n";
import { ActionFooter } from "~/vaho/blocks";
import { Avatar } from "~/vaho/data-display";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { RecordScreen } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";

import { dayText } from "./agendaText";
import { AppointmentDetail } from "./AppointmentDetail";
import { useAppointmentFooter } from "./useAppointmentFooter";
import { useRouteAppointment } from "./useRouteAppointment";

const byStart = (a: Appointment, b: Appointment) => a.start.localeCompare(b.start) || a.barberId.localeCompare(b.barberId);

/** La cita: en qué va, qué toca y lo que hay que saber para atender. Las flechas recorren el día. */
export function AppointmentScreen() {
  const { id, agenda, appointment } = useRouteAppointment();
  const { ctx, day, date, now, error, isPending, refetch } = agenda;
  const { actions, busy } = useAppointmentFooter(appointment, ctx, day?.appointments ?? []);

  if (error || (!isPending && !appointment)) {
    const { title, description } = error ? describeError(error) : { title: "No encontramos esta cita", description: "Puede que la movieran a otro día. Búscala en la agenda." };
    return (
      <View className="flex-1 justify-center bg-background">
        <Stack.Screen options={{ title: "" }} />
        <EmptyState
          icon={error ? "warning" : "calendar"}
          title={title}
          description={description}
          action={
            <Button variant="outline" onPress={error ? () => void refetch() : goBack}>
              {error ? "Intentar de nuevo" : "Volver"}
            </Button>
          }
        />
      </View>
    );
  }

  const client = ctx && appointment ? findClient(ctx.catalog, appointment.clientId) : undefined;
  const barber = ctx && appointment ? findBarber(ctx.catalog, appointment.barberId) : undefined;
  const name = (ctx && appointment ? attendeeName(ctx.catalog, appointment) : undefined) ?? t("calendar.clientType.walkin");
  const ids = [...(day?.appointments ?? [])].sort(byStart).map((item) => item.id);

  return (
    <RecordScreen
      ids={ids}
      openId={id}
      onOpenChange={(next) => router.setParams({ id: next, fecha: agenda.dateKey })}
      title={appointment ? name : "Abriendo la cita"}
      titleLeading={<Avatar name={appointment ? name : ""} src={appointment?.guestName ? undefined : client?.avatarUrl} size="lg" />}
      description={appointment ? [dayText(appointmentStart(appointment), now), appointmentRange(appointment, DATE_LOCALE), barber?.name].filter(Boolean).join(" · ") : dayText(date, now)}
      prevLabel="Cita anterior"
      nextLabel="Cita siguiente"
      footer={appointment ? <ActionFooter actions={actions} busy={busy} /> : undefined}
    >
      <OfflineBanner lastSync={agenda.updatedAt} />
      {ctx && appointment && day ? <AppointmentDetail appointment={appointment} ctx={ctx} dayAppointments={day.appointments} /> : <InfoCardSkeleton rows={4} />}
    </RecordScreen>
  );
}
