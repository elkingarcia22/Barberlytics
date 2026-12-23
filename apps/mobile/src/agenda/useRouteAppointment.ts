import { useLocalSearchParams } from "expo-router";

import { useCalendarDay, useMovedAppointment } from "~/data/calendar";

import { dateOfRoute } from "./agendaText";
import { useAgendaDay } from "./useAgendaDay";

/** La cita y su día. Si ya no está en el de la ruta y se movió desde la app, se busca en el nuevo. */
export function useRouteAppointment() {
  const { id, fecha } = useLocalSearchParams<{ id: string; fecha?: string }>();
  const routeDate = dateOfRoute(fecha);
  const routeDay = useCalendarDay(routeDate).data;
  const moved = useMovedAppointment(id);
  const hasLeft = Boolean(routeDay && !routeDay.appointments.some((item) => item.id === id));
  const agenda = useAgendaDay(hasLeft && moved ? moved.start.slice(0, 10) : routeDate);
  return { id, agenda, appointment: agenda.day?.appointments.find((item) => item.id === id) };
}
