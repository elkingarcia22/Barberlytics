import { Linking, View } from "react-native";

import { FONT_FAMILY } from "~/vaho/theme";
import { Text } from "~/vaho/typography";

import { parseMarkdown, type Inline } from "./markdown";

export interface ChatMarkdownProps {
  text: string;
  /** Enlaces internos (`/clientes/…`). Los demás abren en el navegador. */
  onNavigate?: (href: string) => void;
}

function Run({ parts, onNavigate }: { parts: readonly Inline[]; onNavigate?: (href: string) => void }) {
  return parts.map((part, index) => {
    const { href } = part;
    if (href) {
      const internal = href.startsWith("/") && !href.startsWith("//");
      const openLink = () => {
        if (internal) onNavigate?.(href);
        else if (/^(https?:|mailto:|tel:)/i.test(href)) void Linking.openURL(href).catch(() => undefined);
      };
      return (
        <Text key={index} role="link" tone="primary" className="underline" onPress={openLink}>
          {part.text}
        </Text>
      );
    }
    if (part.code) {
      return (
        <Text key={index} variant="code">
          {part.text}
        </Text>
      );
    }
    return (
      <Text key={index} weight={part.bold ? "semibold" : "normal"} style={part.italic ? { fontFamily: FONT_FAMILY.regular, fontStyle: "italic" } : undefined}>
        {part.text}
      </Text>
    );
  });
}

/** El texto de una respuesta: párrafos, listas y citas, con la letra del cuerpo (17). */
export function ChatMarkdown({ text, onNavigate }: ChatMarkdownProps) {
  return (
    <View className="gap-2.5">
      {parseMarkdown(text).map((block, index) => {
        if (block.kind === "item") {
          return (
            <View key={index} className="flex-row gap-2">
              <Text tone="muted" tabular>
                {block.marker}
              </Text>
              <Text selectable className="flex-1">
                <Run parts={block.content} onNavigate={onNavigate} />
              </Text>
            </View>
          );
        }
        if (block.kind === "quote") {
          return (
            <View key={index} className="border-l-2 border-ai-border pl-3">
              <Text selectable>
                <Run parts={block.content} onNavigate={onNavigate} />
              </Text>
            </View>
          );
        }
        return (
          <Text key={index} selectable>
            <Run parts={block.content} onNavigate={onNavigate} />
          </Text>
        );
      })}
    </View>
  );
}
