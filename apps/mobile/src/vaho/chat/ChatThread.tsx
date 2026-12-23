import * as React from "react";
import { View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { KeyboardChatScrollView, type KeyboardChatScrollViewRef } from "react-native-keyboard-controller";
import Animated, { FadeIn, FadeOut, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ChatMessage, Conversation } from "@/lib/chat/types";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";

import { ChatAgentMessage } from "./ChatAgentMessage";
import { ChatUserMessage } from "./ChatUserMessage";
import { useChat } from "./chatContext";
import { MIN_BOTTOM } from "./ChatComposer";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";

/**
 * ChatThread: el hilo (ola H). No se invierte, porque la respuesta crece hacia abajo mientras se
 * escribe: sigue el final si se estaba mirando y, si se subió a releer, no se mueve y ofrece bajar.
 */
export interface ChatThreadProps {
  conversation: Conversation;
  /** Corregir una pregunta: la caja de escribir se llena con ella. */
  onEdit?: (message: ChatMessage) => void;
  /** Lo que se va viendo de la respuesta en curso. */
  onShown?: (text: string) => void;
  /** Lo que hay debajo de la caja (pestañas, zona segura). Lo mide `ChatScreen`. */
  below?: number;
}

const FOLLOW_WITHIN = 120;
const ignore = () => undefined;

export function ChatThread({ conversation, onEdit, onShown = ignore, below }: ChatThreadProps) {
  const { actions, onAction, onNavigate } = useChat();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const scroller = React.useRef<KeyboardChatScrollViewRef>(null);
  const following = React.useRef(true);
  const [away, setAway] = React.useState(false);
  const { messages } = conversation;

  const toEnd = (animated: boolean) => {
    following.current = true;
    setAway(false);
    scroller.current?.scrollToEnd({ animated: animated && !reduced });
  };
  const keepEnd = () => {
    if (following.current) scroller.current?.scrollToEnd({ animated: false });
  };
  // Un mensaje nuevo (o abrir otra conversación) lleva al final aunque se estuviera leyendo arriba.
  React.useEffect(() => {
    following.current = true;
    scroller.current?.scrollToEnd({ animated: false });
  }, [conversation.id, messages.length]);

  const onScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const distance = nativeEvent.contentSize.height - nativeEvent.contentOffset.y - nativeEvent.layoutMeasurement.height;
    following.current = distance < FOLLOW_WITHIN;
    setAway(!following.current);
  };

  return (
    <View className="flex-1">
      <KeyboardChatScrollView
        ref={scroller}
        // La caja sube con el teclado menos la zona segura: el hilo, lo mismo.
        offset={below ?? Math.max(0, insets.bottom - MIN_BOTTOM)}
        keyboardLiftBehavior="whenAtEnd"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={32}
        onScroll={onScroll}
        onContentSizeChange={keepEnd}
        onLayout={keepEnd}
        accessibilityLabel="Conversación con Clipper"
        contentContainerStyle={{ width: "100%", maxWidth: 720, alignSelf: "center", gap: 16, padding: SCREEN_MARGIN }}
        style={{ flex: 1 }}
      >
        {messages.map((message, index) => {
          const isLast = index === messages.length - 1;
          return message.role === "user" ? (
            <ChatUserMessage key={message.id} message={message} onEdit={onEdit ? () => onEdit(message) : undefined} />
          ) : (
            <ChatAgentMessage
              key={message.id}
              message={message}
              isLast={isLast}
              onFinish={() => actions.finish(message.id)}
              onShown={onShown}
              onRegenerate={actions.regenerate}
              onAnswer={(answer) => actions.answer(message.id, answer)}
              onFeedback={(value, detail) => actions.feedback(message.id, value, detail)}
              onNavigate={onNavigate}
              onAction={onAction ? (action, op) => void actions.runAction(message.id, action, op) : undefined}
              onDiscardAction={(actionId) => actions.discardAction(message.id, actionId)}
            />
          );
        })}
      </KeyboardChatScrollView>
      {away ? (
        <Animated.View entering={reduced ? undefined : FadeIn.duration(150)} exiting={reduced ? undefined : FadeOut.duration(150)} pointerEvents="box-none" style={{ position: "absolute", bottom: 12, left: 0, right: 0, alignItems: "center" }}>
          <VahoPressable role="button" accessibilityLabel="Ir al final" onPress={() => toEnd(true)} className="size-11 items-center justify-center rounded-full border border-border bg-card shadow-sm" pressedClassName="active:bg-muted">
            <ThemaIcon name="chevronDown" size="sm" />
          </VahoPressable>
        </Animated.View>
      ) : null}
    </View>
  );
}
