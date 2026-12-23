import { useLocalSearchParams } from "expo-router";

import { dateOfRoute } from "~/agenda/agendaText";
import { RefundSheet } from "~/register/RefundSheet";
import { RegisterGate } from "~/register/RegisterGate";

export default function Screen() {
  const { id, fecha } = useLocalSearchParams<{ id: string; fecha?: string }>();
  return (
    <RegisterGate>
      <RefundSheet id={id} date={dateOfRoute(fecha)} />
    </RegisterGate>
  );
}
