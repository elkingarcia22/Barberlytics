import { useLocalSearchParams } from "expo-router";

import { CustomerFormSheet } from "~/customers/CustomerFormSheet";
import { CustomerSheetGate } from "~/customers/CustomerSheetGate";

export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CustomerSheetGate id={id}>{(customer) => <CustomerFormSheet customer={customer} />}</CustomerSheetGate>;
}
