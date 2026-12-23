import { useLocalSearchParams } from "expo-router";

import { CustomerNoteSheet } from "~/customers/CustomerNoteSheet";
import { CustomerSheetGate } from "~/customers/CustomerSheetGate";

export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CustomerSheetGate id={id}>{({ name }) => <CustomerNoteSheet id={id} name={name} />}</CustomerSheetGate>;
}
