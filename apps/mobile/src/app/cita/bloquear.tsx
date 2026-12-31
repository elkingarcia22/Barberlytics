import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { BlockSheet, EditBlockSheet } from "~/agenda/BlockSheet";

export default function Screen() {
  const { fecha, barbero, id } = useLocalSearchParams<{ id?: string; fecha?: string; barbero?: string }>();
  if (id) return <EditBlockSheet id={id} />;
  return <BlockSheet date={dateOfRoute(fecha)} barberId={barbero} />;
}
