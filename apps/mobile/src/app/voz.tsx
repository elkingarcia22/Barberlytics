
import { ChatVoiceMode, useChatDraft } from "~/vaho/chat";
import { goBack } from "~/vaho/navigation/goBack";

export default function AgentVoiceRoute() {
  const { setDraft } = useChatDraft();
  return (
    <ChatVoiceMode
      onClose={goBack}
      onWrite={(text) => {
        if (text) setDraft(text);
        goBack();
      }}
    />
  );
}
