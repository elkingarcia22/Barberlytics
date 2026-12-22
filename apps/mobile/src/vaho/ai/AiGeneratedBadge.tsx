import { Pressable } from "react-native";

import { notify } from "~/vaho/overlays/confirm";
import { hitSlopFor } from "~/vaho/primitives";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";

import { ClipperOrb } from "./ClipperOrb";

const SIZE = 16;
export const AI_GENERATED_LABEL = "Escrito con IA";
export const AI_GENERATED_NOTE = "Lo escribió Clipper. Revísalo antes de enviarlo.";

/**
 * AiGeneratedBadge: esto lo escribió la IA (ola H). El orbe quieto en la línea del rótulo, nunca junto
 * al título. Se toca para saber de dónde sale; con letra grande suma la palabra «IA».
 */
export function AiGeneratedBadge({ note = AI_GENERATED_NOTE }: { note?: string }) {
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <Pressable
      role="button"
      accessibilityLabel={AI_GENERATED_LABEL}
      accessibilityHint="Muestra de dónde sale"
      hitSlop={hitSlopFor(SIZE)}
      onPress={() => notify(AI_GENERATED_LABEL, note)}
      className="flex-row items-center gap-1 self-start"
    >
      <ClipperOrb size={SIZE} />
      {largeText ? (
        <Text size="xs" weight="semibold" tone="secondary">
          IA
        </Text>
      ) : null}
    </Pressable>
  );
}
