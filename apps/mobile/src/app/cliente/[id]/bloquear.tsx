import { useLocalSearchParams } from "expo-router";

import { CustomerBlockSheet } from "~/customers/CustomerBlockSheet";
import { CustomerSheetGate } from "~/customers/CustomerSheetGate";

export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CustomerSheetGate id={id}>{({ name }) => <CustomerBlockSheet id={id} name={name} />}</CustomerSheetGate>;
}
