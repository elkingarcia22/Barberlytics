import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { WaitlistSheet } from "~/agenda/WaitlistSheet";

export default function Screen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  return <WaitlistSheet date={dateOfRoute(fecha)} />;
}
