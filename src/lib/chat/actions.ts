import type { ChatStore } from "./store";
import type { ChatAction, ChatBackend, ChatMessage } from "./types";

/** Los motivos de un 👎. */
export interface ChatFeedbackPayload {
  reasons: readonly string[];
  comment: string;
  share: boolean;
}

export interface ChatActionsOptions {
  store: ChatStore;
  backend: ChatBackend;
  /**
   * Aplicar o deshacer un cambio que propuso el agente. Devuelve cómo queda (`applied` con su `undo`,
   * `undone`); si falla, lanza un error con el mensaje para la persona.
   */
  onAction?: (action: ChatAction, op: "apply" | "undo") => Promise<Partial<ChatAction>>;
  onFeedback?: (message: ChatMessage, value: "up" | "down" | undefined, detail?: ChatFeedbackPayload) => void;
}

/** Las acciones del chat, ya atadas al almacén y a quien responde. Las mismas en la web y en la app. */
export function createChatActions({ store, backend, onAction, onFeedback }: ChatActionsOptions) {
  return {
    /** Aplica o deshace un cambio propuesto; el estado va quedando en el mensaje. */
    runAction: async (messageId: string, action: ChatAction, op: "apply" | "undo"): Promise<void> => {
      if (!onAction) return;
      store.updateAction(messageId, action.id, { status: op === "apply" ? "applying" : "undoing", error: undefined });
      try {
        store.updateAction(messageId, action.id, await onAction(action, op));
      } catch (error) {
        store.updateAction(messageId, action.id, { status: op === "apply" ? "failed" : "applied", error: error instanceof Error ? error.message : String(error) });
      }
    },
    discardAction: (messageId: string, actionId: string) => store.updateAction(messageId, actionId, { status: "discarded" }),
    send: (text: string) => store.send(text, backend),
    answer: (messageId: string, option: string) => store.answer(messageId, option, backend),
    regenerate: () => store.regenerate(backend),
    edit: (messageId: string, text: string) => store.edit(messageId, text, backend),
    stop: store.stop,
    finish: store.finish,
    feedback: (messageId: string, value: "up" | "down" | undefined, detail?: ChatFeedbackPayload) => {
      store.feedback(messageId, value);
      const message = store
        .getState()
        .conversations.flatMap((conversation) => conversation.messages)
        .find((item) => item.id === messageId);
      if (message) onFeedback?.(message, value, detail);
    },
    setActive: store.setActive,
    remove: store.remove,
    newConversation: () => store.setActive(null),
  };
}

export type ChatActions = ReturnType<typeof createChatActions>;
