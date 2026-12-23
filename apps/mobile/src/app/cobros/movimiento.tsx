import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { MovementSheet } from "~/register/MovementSheet";
import { RegisterGate } from "~/register/RegisterGate";

export default function Screen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  return (
    <RegisterGate>
      <MovementSheet date={dateOfRoute(fecha)} />
    </RegisterGate>
  );
}
