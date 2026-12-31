import { useLocalSearchParams } from "expo-router";

import { RejectAbsenceSheet } from "~/agenda/RejectAbsenceSheet";

export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RejectAbsenceSheet id={id} />;
}
