import * as React from "react";

import type { ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment } from "@/features/calendar/types";
import { describeError } from "@/lib/api/errors";
import { EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { useRouteAppointment } from "./useRouteAppointment";

export interface ReadyAppointment {
  appointment: Appointment;
  ctx: ModelContext;
}

/** Espera la cita antes de montar una hoja que la cambia. La hoja arranca con ella y ya no se la quitan de debajo. */
export function AppointmentGate({ children }: { children: (ready: ReadyAppointment) => React.ReactNode }) {
  const { agenda, appointment } = useRouteAppointment();
  const [ready, setReady] = React.useState<ReadyAppointment | null>(null);
  if (!ready && agenda.ctx && appointment) setReady({ appointment, ctx: agenda.ctx });
  if (ready) return children(ready);
  if (agenda.isPending && !agenda.error) return <InfoCardSkeleton rows={4} />;
  const { title, description } = agenda.error ? describeError(agenda.error) : { title: "No encontramos esta cita", description: "Puede que la movieran a otro día. Búscala en la agenda." };
  return (
    <EmptyState
      icon="warning"
      title={title}
      description={description}
      action={
        <Button variant="outline" onPress={agenda.error ? () => void agenda.refetch() : goBack}>
          {agenda.error ? "Intentar de nuevo" : "Volver"}
        </Button>
      }
    />
  );
}
