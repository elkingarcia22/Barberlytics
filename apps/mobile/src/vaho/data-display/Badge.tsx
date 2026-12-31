import * as React from "react";
import { View } from "react-native";

import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Badge: las mismas variantes que la web, para el estado de algo. No se pulsa (para eso, Chip). */
export type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "neutral" | "positive" | "caution" | "warning" | "negative" | "info";

const VARIANT: Record<BadgeVariant, { box: string; text: string }> = {
  default: { box: "bg-primary", text: "text-primary-foreground" },
  secondary: { box: "bg-secondary", text: "text-secondary-foreground" },
  destructive: { box: "bg-destructive/10", text: "text-destructive-text" },
  outline: { box: "border border-border", text: "text-text-primary" },
  neutral: { box: "border border-border/50 bg-muted/50", text: "text-text-muted" },
  positive: { box: "border border-status-positive/20 bg-status-positive/10", text: "text-success-text" },
  caution: { box: "border border-status-caution/25 bg-status-caution/15", text: "text-caution-text" },
  warning: { box: "border border-status-warning/25 bg-status-warning/15", text: "text-warning-text" },
  negative: { box: "border border-status-negative/20 bg-status-negative/10", text: "text-destructive-text" },
  info: { box: "border border-status-info/20 bg-status-info/10", text: "text-info-text" },
};

export interface BadgeProps {
  variant?: BadgeVariant;
  /** Un icono antes del texto (ThemaIcon size="xs"). */
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function Badge({ variant = "default", icon, className, children }: BadgeProps) {
  const style = VARIANT[variant];
  return (
    <View className={cn("flex-row items-center gap-1 self-start rounded-full px-2.5 py-1", style.box, className)}>
      {icon}
      <Text maxScale={MAX_SCALE.chrome} className={cn("font-body-medium text-[13px] leading-[16px]", style.text)}>
        {children}
      </Text>
    </View>
  );
}
