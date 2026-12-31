import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { AbsenceSheet } from "~/agenda/AbsenceSheet";

export default function Screen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  return <AbsenceSheet date={dateOfRoute(fecha)} />;
}
