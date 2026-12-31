import * as React from "react";
import { View } from "react-native";

import type { IconName, IconTone } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Timeline: lo que pasó, en orden (ola G). Siempre con la línea a la izquierda. */
export type TimelineTone = "default" | "primary" | "positive" | "negative" | "warning";

const DOT: Record<TimelineTone, { box: string; icon: IconTone; fill: string; word?: string }> = {
  default: { box: "border-border bg-surface", icon: "muted", fill: "bg-text-muted" },
  primary: { box: "border-primary/30 bg-primary/10", icon: "primary", fill: "bg-primary" },
  positive: { box: "border-success/30 bg-success/10", icon: "positive", fill: "bg-success", word: "Salió bien" },
  negative: { box: "border-destructive/30 bg-destructive/10", icon: "negative", fill: "bg-destructive", word: "Salió mal" },
  warning: { box: "border-warning/30 bg-warning/10", icon: "warning", fill: "bg-warning", word: "Pide atención" },
};

const LastContext = React.createContext(false);

export function Timeline({ "aria-label": accessibilityLabel, children }: { "aria-label"?: string; children: React.ReactNode }) {
  const items = React.Children.toArray(children);
  return (
    <View role="list" accessibilityLabel={accessibilityLabel}>
      {items.map((item, index) => (
        <LastContext.Provider key={React.isValidElement(item) && item.key ? item.key : index} value={index === items.length - 1}>
          {item}
        </LastContext.Provider>
      ))}
    </View>
  );
}

export interface TimelineItemProps {
  icon?: IconName;
  tone?: TimelineTone;
  title: string;
  /** Ya escrita: «10:32», «3 dic». Si no cabe junto al título, baja. */
  time?: string;
  description?: string;
  children?: React.ReactNode;
}

export function TimelineItem({ icon, tone = "default", title, time, description, children }: TimelineItemProps) {
  const last = React.useContext(LastContext);
  const dot = DOT[tone];
  return (
    <View role="listitem" className="flex-row gap-3">
      <View className="items-center">
        <View className={cn("h-6 w-6 items-center justify-center rounded-full border", dot.box)}>{icon ? <ThemaIcon name={icon} size="xs" tone={dot.icon} /> : <View className={cn("h-2 w-2 rounded-full", dot.fill)} />}</View>
        {last ? null : <View className="w-px flex-1 bg-border" />}
      </View>
      <View className={cn("flex-1 gap-2", !last && "pb-6")}>
        <View accessible accessibilityLabel={[time, title, dot.word, description].filter(Boolean).join(", ")} className="gap-0.5">
          <View className="flex-row flex-wrap items-baseline justify-between gap-x-3">
            <Text weight="medium" className="shrink">
              {title}
            </Text>
            {time ? (
              <Text size="xs" tone="muted" tabular>
                {time}
              </Text>
            ) : null}
          </View>
          {description ? (
            <Text size="sm" tone="secondary">
              {description}
            </Text>
          ) : null}
        </View>
        {children}
      </View>
    </View>
  );
}
