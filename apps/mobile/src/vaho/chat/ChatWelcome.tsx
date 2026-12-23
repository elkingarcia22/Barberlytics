import { useWindowDimensions, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { greetingKey } from "@/lib/chat/greeting";
import { ClipperOrb } from "~/vaho/ai";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

import type { ChatIdea } from "./chatContext";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";

const GREETING = {
  "chat.greeting.morning": "Buenos días",
  "chat.greeting.afternoon": "Buenas tardes",
  "chat.greeting.evening": "Buenas noches",
} as const;
/** En un teléfono bajo (iPhone SE) la tercera idea quedaba bajo la caja. */
const SHORT_SCREEN = 700;

/** La portada de una conversación nueva: el orbe, el saludo y unas ideas que se tocan. */
export function ChatWelcome({ userName, ideas, from, onIdea, now }: { userName?: string; from?: string; ideas: readonly ChatIdea[]; onIdea: (prompt: string) => void; now?: Date }) {
  const { height } = useWindowDimensions();
  const short = height < SHORT_SCREEN;
  const hello = GREETING[greetingKey((now ?? new Date()).getHours())];
  return (
    <KeyboardAwareScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", width: "100%", maxWidth: 720, alignSelf: "center", padding: SCREEN_MARGIN, gap: 28 }}>
      <View className="items-center gap-5 pt-6">
        <ClipperOrb size={short ? 72 : 104} live />
        <View className="gap-1.5">
          <Heading level={2} className="text-center">
            {userName ? `${hello}, ${userName}` : hello}
          </Heading>
          <Text tone="secondary" className="text-center">
            Pídemelo con tus palabras, por escrito o por voz.
          </Text>
        </View>
      </View>
      {ideas.length ? (
        <View className="gap-2">
          {from ? (
            <Text variant="eyebrow" accessibilityRole="header" className="px-1">
              Vienes de {from}
            </Text>
          ) : null}
          {ideas.slice(0, short ? 2 : 3).map((idea) => (
            <VahoPressable key={idea.prompt} role="button" accessibilityLabel={idea.prompt} accessibilityHint={idea.detail} onPress={() => onIdea(idea.prompt)} className="min-h-14 flex-row items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3" pressedClassName="active:bg-muted">
              <View className="flex-1 gap-0.5">
                <Text weight="medium">{idea.prompt}</Text>
                {idea.detail ? (
                  <Text size="sm" tone="muted">
                    {idea.detail}
                  </Text>
                ) : null}
              </View>
              <ThemaIcon name="arrowRight" size="sm" tone="muted" />
            </VahoPressable>
          ))}
        </View>
      ) : null}
      <Text size="xs" tone="muted" className="text-center">
        Clipper es un asistente de IA y puede equivocarse. Nada cambia hasta que lo apruebas.
      </Text>
    </KeyboardAwareScrollView>
  );
}
