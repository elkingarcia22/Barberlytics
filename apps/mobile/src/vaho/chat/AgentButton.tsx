import { router } from "expo-router";
import { View } from "react-native";

import { ClipperOrb } from "~/vaho/ai";
import { VahoPressable } from "~/vaho/primitives";

import { useChatState } from "./chatContext";

/** El botón de Clipper en la cabecera de una pantalla: abre el chat y avisa si hay una respuesta sin leer. */
export function AgentButton({ onPress = () => router.push("/agente") }: { onPress?: () => void }) {
  const unread = useChatState().conversations.some((conversation) => conversation.unread);
  return (
    <VahoPressable role="button" accessibilityLabel={unread ? "Clipper, respuesta sin leer" : "Preguntar a Clipper"} onPress={onPress} className="size-11 items-center justify-center rounded-full" pressedClassName="active:bg-muted">
      <ClipperOrb size={26} />
      {unread ? <View className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-background bg-primary" /> : null}
    </VahoPressable>
  );
}
