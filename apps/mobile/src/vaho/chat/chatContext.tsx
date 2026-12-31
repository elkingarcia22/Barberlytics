import * as React from "react";

import { createChatActions, type ChatActions, type ChatActionsOptions } from "@/lib/chat/actions";
import type { ChatStore } from "@/lib/chat/store";
import type { ChatBackend, ChatReply, ChatState, Conversation } from "@/lib/chat/types";
import type { VoiceEngine } from "@/lib/chat/voiceTypes";

import { deviceVoice } from "./deviceVoice";

import { FORMAT_LOCALE } from "~/l10n/locale";

/** Una idea para empezar, en la portada. */
export interface ChatIdea {
  /** Lo que se envía. */
  prompt: string;
  detail?: string;
}

export interface ChatProviderProps extends Pick<ChatActionsOptions, "onAction" | "onFeedback"> {
  store: ChatStore;
  backend: ChatBackend;
  /** Con quién habla: para el saludo. */
  userName?: string;
  lang?: string;
  ideas?: readonly ChatIdea[];
  /** La pantalla de la que se viene («Agenda»): de ella son las ideas. */
  from?: string;
  /** Abre otra parte de la app. */
  onNavigate?: (href: string) => void;
  /** Quien oye y habla. Por defecto, el teléfono. */
  voice?: VoiceEngine;
  children: React.ReactNode;
}

interface ChatContextValue extends Omit<ChatProviderProps, "children" | "lang" | "voice" | "ideas"> {
  lang: string;
  voice: VoiceEngine;
  ideas: readonly ChatIdea[];
  actions: ChatActions;
}

const ChatContext = React.createContext<ChatContextValue | null>(null);
const DraftContext = React.createContext<{ draft: string; setDraft: (text: string) => void } | null>(null);
const NO_IDEAS: readonly ChatIdea[] = [];

/** Va en la raíz: el hilo, el historial, la voz y la pestaña miran el mismo chat. */
export function ChatProvider({ store, backend, userName, lang = FORMAT_LOCALE, ideas = NO_IDEAS, from, onNavigate, onAction, onFeedback, voice = deviceVoice, children }: ChatProviderProps) {
  const [draft, setDraft] = React.useState("");
  // Otro almacén es otra persona: lo que se quedó escribiendo la anterior no es suyo.
  const [draftStore, setDraftStore] = React.useState(store);
  if (draftStore !== store) {
    setDraftStore(store);
    setDraft("");
  }
  const actions = React.useMemo(() => createChatActions({ store, backend, onAction, onFeedback }), [store, backend, onAction, onFeedback]);
  const value = React.useMemo(
    () => ({ store, backend, userName, lang, ideas, from, onNavigate, onAction, onFeedback, voice, actions }),
    [store, backend, userName, lang, ideas, from, onNavigate, onAction, onFeedback, voice, actions],
  );
  const draftValue = React.useMemo(() => ({ draft, setDraft }), [draft]);
  return (
    <ChatContext.Provider value={value}>
      <DraftContext.Provider value={draftValue}>{children}</DraftContext.Provider>
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextValue {
  const context = React.useContext(ChatContext);
  if (!context) throw new Error("El chat va dentro de <ChatProvider>");
  return context;
}

/** Lo escrito y sin enviar: lo comparten la caja y el modo voz («Escribir»). */
export function useChatDraft(): { draft: string; setDraft: (text: string) => void } {
  const context = React.useContext(DraftContext);
  if (!context) throw new Error("El chat va dentro de <ChatProvider>");
  return context;
}

export function useChatState(): ChatState {
  const { store } = useChat();
  return React.useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

export function useActiveConversation(): Conversation | null {
  const { conversations, activeId } = useChatState();
  return conversations.find((conversation) => conversation.id === activeId) ?? null;
}

/** Hay una respuesta sin leer: el punto de la pestaña. */
export const useChatUnread = (): boolean => useChatState().conversations.some((conversation) => conversation.unread);

/**
 * Pregunta y espera la respuesta, dejándola en la conversación: lo hablado queda escrito en el hilo.
 * Falla si no hubo respuesta.
 */
export function askInChat(store: ChatStore, backend: ChatBackend, text: string): Promise<ChatReply> {
  const conversationId = store.send(text, backend);
  const messageId = store.getState().conversations.find((item) => item.id === conversationId)?.messages.at(-1)?.id;
  return new Promise((resolve, reject) => {
    const check = () => {
      const message = store
        .getState()
        .conversations.find((item) => item.id === conversationId)
        ?.messages.find((item) => item.id === messageId);
      if (message?.status === "pending") return false;
      unsubscribe();
      if (!message || message.status === "error") reject(new Error("Sin respuesta"));
      else {
        store.finish(message.id);
        resolve(message);
      }
      return true;
    };
    const unsubscribe = store.subscribe(check);
    check();
  });
}
