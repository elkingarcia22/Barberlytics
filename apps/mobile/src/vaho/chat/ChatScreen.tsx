import { router, Stack } from "expo-router";
import * as React from "react";
import { Platform, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

import type { ChatMessage } from "@/lib/chat/types";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { HeaderAccount } from "~/vaho/navigation/headerAccount";
import { Button } from "~/vaho/primitives";

import { ChatComposer } from "./ChatComposer";
import { ChatThread } from "./ChatThread";
import { ChatWelcome } from "./ChatWelcome";
import { useActiveConversation, useChat, useChatDraft } from "./chatContext";

/**
 * ChatScreen: el único chat del teléfono (ola H), en la pestaña del centro. Portada o hilo, con la
 * caja al pie. El historial es otra pantalla de la pila y la voz se abre encima de todo. Lo escrito y sin
 * enviar se queda al cambiar de pestaña.
 */
export interface ChatScreenProps {
  /** Sin conexión el historial se lee y no se envía. */
  offline?: boolean;
  onHistory?: () => void;
  onVoice?: () => void;
  /** Para la doc y las pruebas: la hora del saludo. */
  now?: Date;
}

const openHistory = () => router.push("/clipper/historial");
const openVoice = () => router.push("/voz");

/** Lo que hay entre el final del chat y el borde de abajo del teléfono: las pestañas y la zona segura. */
function useSpaceBelow() {
  const { height } = useWindowDimensions();
  const box = React.useRef<React.ComponentRef<typeof View>>(null);
  const [below, setBelow] = React.useState(0);
  const measure = () => box.current?.measureInWindow((_x, y, _width, own) => setBelow(Math.max(0, height - (y + own))));
  return { box, below, measure };
}

/** En iOS el contenido pasa por debajo de las pestañas: esta zona descuenta su alto. En Android ya viene descontado. */
const Dock = Platform.OS === "ios" ? SafeAreaView : View;
const DOCK_EDGES = Platform.OS === "ios" ? { edges: { bottom: true } } : null;

export function ChatScreen({ offline = false, onHistory = openHistory, onVoice = openVoice, now }: ChatScreenProps) {
  const { actions, userName, ideas, from } = useChat();
  const { draft, setDraft } = useChatDraft();
  const conversation = useActiveConversation();
  const [editing, setEditing] = React.useState<ChatMessage | null>(null);
  const shown = React.useRef("");
  const last = conversation?.messages.at(-1);
  const busy = last?.status === "pending" || last?.status === "streaming";
  const { box, below, measure } = useSpaceBelow();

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
    <Dock style={{ flex: 1 }} {...DOCK_EDGES}>
      <View ref={box} onLayout={measure} collapsable={false} className="flex-1 bg-background">
        <Stack.Screen options={{ title: "Clipper", headerRight: () => <HeaderAccount /> }} />
        <View className="flex-row justify-end gap-2 px-page py-2">
          <Button variant="outline" size="icon" aria-label="Conversaciones anteriores" onPress={onHistory}>
            <ThemaIcon name="clock" />
          </Button>
          {conversation ? (
            <Button variant="outline" onPress={startNew}>
              Nuevo chat
            </Button>
          ) : null}
        </View>
        {conversation ? (
          <ChatThread
            conversation={conversation}
            below={below}
            onShown={onShown}
            onEdit={(message) => {
              setEditing(message);
              setDraft(message.text);
            }}
          />
        ) : (
          <ChatWelcome userName={userName} ideas={offline ? [] : ideas} from={from} onIdea={send} now={now} />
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
          below={below}
        />
      </View>
    </Dock>
  );
}
