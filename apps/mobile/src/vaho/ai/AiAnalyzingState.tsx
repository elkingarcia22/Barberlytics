import * as React from "react";
import { AccessibilityInfo, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";

import { Progress } from "~/vaho/feedback";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { AiSparkGlyph } from "./AiSparkGlyph";

/**
 * AiAnalyzingState: «dame un momento», dicho por la IA (ola H). `panel` ocupa el cuerpo de la pantalla
 * o de la hoja; `inline`, la fila de algo que se rehace. No vibra: vibra el resultado. Sustituye
 * también a `ai-loader`.
 */
export interface AiAnalyzingStateProps {
  title: string;
  /** 0–100. Sin él no hay barra. */
  progress?: number;
  detail?: string;
  caption?: string;
  variant?: "panel" | "inline";
  className?: string;
}

const FADE_MS = 200;
const ANNOUNCE_EVERY_MS = 3000;

/** Dice el titular en voz alta, como mucho cada 3 s: si cambian seguidos, solo se oye el último. */
function useThrottledAnnounce(text: string) {
  const last = React.useRef(0);
  React.useEffect(() => {
    const wait = Math.max(0, last.current + ANNOUNCE_EVERY_MS - Date.now());
    const timer = setTimeout(() => {
      last.current = Date.now();
      AccessibilityInfo.announceForAccessibility(text);
    }, wait);
    return () => clearTimeout(timer);
  }, [text]);
}

export function AiAnalyzingState({ title, progress, detail, caption, variant = "panel", className }: AiAnalyzingStateProps) {
  const entering = useReducedMotion() ? undefined : FadeIn.duration(FADE_MS);
  useThrottledAnnounce(title);

  if (variant === "inline") {
    return (
      <View className={cn("min-h-11 flex-row items-center gap-2.5", className)}>
        <AiSparkGlyph size={18} scaled />
        <Animated.View key={title} entering={entering} style={{ flexShrink: 1 }}>
          <Text size="sm" weight="semibold" tone="primary">
            {title}
          </Text>
        </Animated.View>
      </View>
    );
  }

  const value = progress === undefined ? null : Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <View className={cn("min-h-72 items-center justify-center gap-6 self-stretch rounded-2xl border border-ai-border bg-ai-bg p-6", className)}>
      <AiSparkGlyph size={42} />
      <Animated.View key={title} entering={entering}>
        <Text weight="semibold" className="text-center">
          {title}
        </Text>
      </Animated.View>
      {value !== null || caption ? (
        <View className="w-full max-w-sm gap-2">
          {value !== null ? (
            <>
              <View className="flex-row items-end justify-between gap-3">
                <Text size="sm" tone="secondary" className="shrink">
                  {detail ?? ""}
                </Text>
                <Text size="sm" weight="semibold" tabular>
                  {`${value} %`}
                </Text>
              </View>
              <Progress value={value} label={detail ?? title} />
            </>
          ) : null}
          {caption ? (
            <Text size="sm" tone="muted" className="mt-1 text-center">
              {caption}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
