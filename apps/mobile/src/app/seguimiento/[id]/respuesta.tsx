import { useLocalSearchParams } from "expo-router";

import { ContactSheet } from "~/followup/ContactSheet";
import { FollowUpGate } from "~/followup/FollowUpGate";

export default function Screen() {
  const { id, canal, ambito } = useLocalSearchParams<{ id: string; canal?: string; ambito?: string }>();
  return (
    <FollowUpGate ambito={ambito}>
      <ContactSheet id={id} channel={canal === "whatsapp" ? "whatsapp" : "call"} />
    </FollowUpGate>
  );
}
