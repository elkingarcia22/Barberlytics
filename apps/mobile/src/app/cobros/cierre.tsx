import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { CloseSheet } from "~/register/CloseSheet";
import { RegisterGate } from "~/register/RegisterGate";

export default function Screen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  return (
    <RegisterGate>
      <CloseSheet date={dateOfRoute(fecha)} />
    </RegisterGate>
  );
}
