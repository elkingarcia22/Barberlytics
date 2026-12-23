import { router } from "expo-router";

import { ChatVoiceMode, useChatDraft } from "~/vaho/chat";

export default function AgentVoiceRoute() {
  const { setDraft } = useChatDraft();
  return (
    <ChatVoiceMode
      onClose={() => router.back()}
      onWrite={(text) => {
        if (text) setDraft(text);
        router.back();
      }}
    />
  );
}
