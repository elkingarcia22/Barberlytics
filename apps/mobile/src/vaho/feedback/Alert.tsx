import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Alert: un aviso que se queda en la pantalla (el que se va solo es toast). */
export type AlertTone = "info" | "positive" | "warning" | "negative";

const TONE = {
  info: { box: "border-status-info/25 bg-status-info/10", icon: "info", title: "text-info-text" },
  positive: { box: "border-status-positive/25 bg-status-positive/10", icon: "success", title: "text-success-text" },
  warning: { box: "border-status-warning/30 bg-status-warning/10", icon: "warning", title: "text-warning-text" },
  negative: { box: "border-status-negative/25 bg-status-negative/10", icon: "error", title: "text-destructive-text" },
} as const;

export interface AlertProps {
  tone?: AlertTone;
  title: string;
  children?: React.ReactNode;
  /** Un botón (Button size="sm") debajo del texto. */
  action?: React.ReactNode;
  className?: string;
}

export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  const style = TONE[tone];
  return (
    <View role="alert" className={cn("flex-row gap-3 rounded-xl border p-4", style.box, className)}>
      <ThemaIcon name={style.icon} size="sm" tone={tone} />
      <View className="flex-1 gap-1">
        <Text weight="semibold" className={style.title}>
          {title}
        </Text>
        {children ? <Text variant="muted">{children}</Text> : null}
        {action ? <View className="mt-2 flex-row">{action}</View> : null}
      </View>
    </View>
  );
}
