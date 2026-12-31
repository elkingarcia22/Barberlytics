import { useLocalSearchParams } from "expo-router";

import { FollowUpGate } from "~/followup/FollowUpGate";
import { ReviewMessagesSheet } from "~/followup/ReviewMessagesSheet";

export default function Screen() {
  const { cliente, ambito } = useLocalSearchParams<{ cliente?: string; ambito?: string }>();
  return (
    <FollowUpGate toWrite ambito={ambito}>
      <ReviewMessagesSheet clientId={cliente} />
    </FollowUpGate>
  );
}
