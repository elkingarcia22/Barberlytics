import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { BlockSheet } from "~/agenda/BlockSheet";

export default function Screen() {
  const { fecha, barbero } = useLocalSearchParams<{ fecha?: string; barbero?: string }>();
  return <BlockSheet date={dateOfRoute(fecha)} barberId={barbero} />;
}
