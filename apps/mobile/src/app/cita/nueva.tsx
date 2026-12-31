import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { CreateAppointmentSheet } from "~/agenda/AppointmentFormSheet";

export default function Screen() {
  const { fecha, hora, barbero, cliente, servicios, espera } = useLocalSearchParams<{ fecha?: string; hora?: string; barbero?: string; cliente?: string; servicios?: string; espera?: string }>();
  return <CreateAppointmentSheet start={{ date: dateOfRoute(fecha), time: hora, barberId: barbero, clientId: cliente, serviceIds: servicios?.split(",").filter(Boolean), waitlistId: espera }} />;
}
