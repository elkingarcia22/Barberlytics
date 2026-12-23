import { ChatScreen } from "~/vaho/chat";
import { useOnline } from "~/vaho/device";

export default function AgentRoute() {
  return <ChatScreen offline={useOnline() === false} />;
}
