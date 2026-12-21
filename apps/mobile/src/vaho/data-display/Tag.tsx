import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Tag: una etiqueta de categoría (no un estado: eso es StatusBadge). La equis de quitar llega a 44/48. */
export type TagTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONE: Record<TagTone, { box: string; text: string }> = {
  neutral: { box: "border-transparent bg-secondary", text: "text-secondary-foreground" },
  info: { box: "border-status-info/20 bg-status-info/10", text: "text-info-text" },
  success: { box: "border-status-positive/20 bg-status-positive/10", text: "text-success-text" },
  warning: { box: "border-status-warning/25 bg-status-warning/10", text: "text-warning-text" },
  danger: { box: "border-status-negative/20 bg-status-negative/10", text: "text-destructive-text" },
};

export interface TagProps {
  label: string;
  tone?: TagTone;
  onRemove?: () => void;
  className?: string;
}

export function Tag({ label, tone = "neutral", onRemove, className }: TagProps) {
  const style = TONE[tone];
  return (
    <View className={cn("h-7 flex-row items-center gap-1 self-start rounded-md border pl-2.5", onRemove ? "pr-1" : "pr-2.5", style.box, className)}>
      <Text maxScale={MAX_SCALE.chrome} size="sm" weight="medium" className={style.text}>
        {label}
      </Text>
      {onRemove ? (
        <VahoPressable role="button" accessibilityLabel={`Quitar ${label}`} onPress={onRemove} visualSize={{ height: 20 }} className="h-5 w-5 items-center justify-center rounded" pressedClassName="active:opacity-60">
          <ThemaIcon name="close" size="xs" tone="muted" />
        </VahoPressable>
      ) : null}
    </View>
  );
}
