import { router, Stack, useNavigation, usePreventRemove } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { ChatMessage } from "@/lib/chat/types";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { confirm, Menu } from "~/vaho/overlays";
import { VahoPressable } from "~/vaho/primitives";

import { ChatComposer } from "./ChatComposer";
import { ChatThread } from "./ChatThread";
import { ChatWelcome } from "./ChatWelcome";
import { useActiveConversation, useChat, useChatDraft } from "./chatContext";

/**
 * ChatScreen: el único chat del teléfono (ola H), en la ruta modal `/agente`. Portada o hilo, con la
 * caja al pie. El historial es otra pantalla de la pila y la voz, otra encima.
 */
export interface ChatScreenProps {
  /** Sin conexión el historial se lee y no se envía. */
  offline?: boolean;
  onClose?: () => void;
  onHistory?: () => void;
  onVoice?: () => void;
  /** Para la doc y las pruebas: la hora del saludo. */
  now?: Date;
}

const close = () => router.back();
const openHistory = () => router.push("/agente/historial");
const openVoice = () => router.push("/agente/voz");

function HeaderButton({ icon, label, onPress }: { icon: "close" | "edit"; label: string; onPress: () => void }) {
  return (
    <VahoPressable role="button" accessibilityLabel={label} onPress={onPress} className="size-11 items-center justify-center rounded-full" pressedClassName="active:bg-muted">
      <ThemaIcon name={icon} size="sm" />
    </VahoPressable>
  );
}

/** Con algo escrito y sin enviar, cerrar pregunta antes. */
function useDraftGuard(dirty: boolean, onDiscard: () => void) {
  const navigation = useNavigation();
  usePreventRemove(dirty, ({ data }) => {
    void confirm({ title: "¿Descartar lo escrito?", message: "Tu mensaje no se envió.", confirmLabel: "Descartar", cancelLabel: "Seguir escribiendo", destructive: true }).then((discard) => {
      if (!discard) return;
      onDiscard();
      navigation.dispatch(data.action);
    });
  });
}

export function ChatScreen({ offline = false, onClose = close, onHistory = openHistory, onVoice = openVoice, now }: ChatScreenProps) {
  const { actions, userName, ideas } = useChat();
  const { draft, setDraft } = useChatDraft();
  const conversation = useActiveConversation();
  const [editing, setEditing] = React.useState<ChatMessage | null>(null);
  const shown = React.useRef("");
  const last = conversation?.messages.at(-1);
  const busy = last?.status === "pending" || last?.status === "streaming";
  useDraftGuard(draft.trim().length > 0, () => setDraft(""));

  const cancelEdit = () => {
    setEditing(null);
    setDraft("");
  };
  const send = (text: string) => {
    shown.current = "";
    if (editing) actions.edit(editing.id, text);
    else actions.send(text);
    setEditing(null);
    setDraft("");
  };
  const stop = () => {
    if (!last) return;
    actions.stop(last.id, last.status === "streaming" ? shown.current : "");
  };
  const onShown = React.useCallback((text: string) => {
    shown.current = text;
  }, []);
  const startNew = () => {
    cancelEdit();
    actions.newConversation();
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: "Clipper",
          headerLeft: () => <HeaderButton icon="close" label="Cerrar" onPress={onClose} />,
          headerRight: () => (
            <View className="flex-row items-center">
              {conversation ? <HeaderButton icon="edit" label="Nuevo chat" onPress={startNew} /> : null}
              <Menu items={[{ id: "history", label: "Conversaciones anteriores" }]} onSelect={onHistory} />
            </View>
          ),
        }}
      />
      {conversation ? (
        <ChatThread
          conversation={conversation}
          onShown={onShown}
          onEdit={(message) => {
            setEditing(message);
            setDraft(message.text);
          }}
        />
      ) : (
        <ChatWelcome userName={userName} ideas={offline ? [] : ideas} onIdea={send} now={now} />
      )}
      <ChatComposer
        value={draft}
        onChangeText={setDraft}
        onSend={send}
        busy={busy}
        onStop={stop}
        onVoice={onVoice}
        suggestions={last?.status === "done" && !last.question ? last.followups : undefined}
        editing={editing !== null}
        onCancelEdit={cancelEdit}
        offline={offline}
      />
    </View>
  );
}
