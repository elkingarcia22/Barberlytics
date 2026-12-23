import { router } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { groupConversations, type ConversationGroupKey } from "@/lib/chat/history";
import type { Conversation } from "@/lib/chat/types";
import { FORMAT_LOCALE } from "~/l10n/locale";
import { EmptyState } from "~/vaho/feedback";
import { confirm } from "~/vaho/overlays";
import { ListItem, SwipeRow } from "~/vaho/lists";
import { Heading } from "~/vaho/typography";

import { useChat, useChatState } from "./chatContext";

const GROUP: Record<ConversationGroupKey, string> = { today: "Hoy", yesterday: "Ayer", week: "Últimos 7 días", older: "Anteriores" };
const time = new Intl.DateTimeFormat(FORMAT_LOCALE, { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat(FORMAT_LOCALE, { day: "numeric", month: "short" });

function statusOf(conversation: Conversation): string | undefined {
  if (conversation.messages.at(-1)?.status === "pending") return "Clipper está respondiendo";
  return conversation.unread ? "Respuesta sin leer" : undefined;
}

/** Las conversaciones anteriores, por día. Deslizar una fila la borra, con confirmación. */
export function ChatHistory({ onOpen = () => router.back(), now }: { onOpen?: () => void; now?: number }) {
  const { actions } = useChat();
  const { conversations } = useChatState();
  const groups = groupConversations(conversations, now);
  if (groups.length === 0) return <EmptyState icon="chat" title="Aún no hay conversaciones" description="Las que tengas con Clipper aparecerán aquí." />;

  const remove = async ({ id, title }: Conversation) => {
    if (await confirm({ title: "¿Borrar la conversación?", message: `«${title}» se borra de este teléfono.`, confirmLabel: "Borrar", destructive: true })) actions.remove(id);
  };
  const open = (id: string) => {
    actions.setActive(id);
    onOpen();
  };
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="w-full max-w-[720px] gap-6 self-center py-4">
      {groups.map((group) => (
        <View key={group.key} className="gap-1">
          <Heading level={6} tone="secondary" className="px-4">
            {GROUP[group.key]}
          </Heading>
          <View>
            {group.items.map((conversation, index) => {
              const status = statusOf(conversation);
              const when = (group.key === "today" || group.key === "yesterday" ? time : day).format(conversation.updatedAt);
              const label = [conversation.title, status, when].filter(Boolean).join(", ");
              return (
                <SwipeRow key={conversation.id} rowLabel={label} onPress={() => open(conversation.id)} trailing={[{ id: "delete", label: "Borrar", icon: "close", tone: "danger", onPress: () => void remove(conversation) }]}>
                  <ListItem title={conversation.title} description={status} meta={when} onPress={() => open(conversation.id)} separator={index < group.items.length - 1} />
                </SwipeRow>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
