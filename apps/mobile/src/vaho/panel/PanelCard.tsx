import type * as React from "react";
import { View } from "react-native";

import { Heading, LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * PanelCard: la tarjeta teñida de arriba de un panel (ola G). El tinte es plano, sin el degradado de la
 * web: en una pantalla chica no aporta. El tono no va solo en el color: lo dice el antetítulo.
 */
export type PanelCardTone = "primary" | "info" | "success" | "warning" | "danger";

const TINT: Record<PanelCardTone, string> = {
  primary: "border-primary/20 bg-primary/10",
  info: "border-info/20 bg-info/10",
  success: "border-success/20 bg-success/10",
  warning: "border-warning/20 bg-warning/10",
  danger: "border-destructive/20 bg-destructive/10",
};

export interface PanelCardProps {
  tone?: PanelCardTone;
  className?: string;
  testID?: string;
  children: React.ReactNode;
}

export function PanelCard({ tone = "primary", className, testID, children }: PanelCardProps) {
  return (
    <View testID={testID} className={cn("gap-4 rounded-2xl border p-card", TINT[tone], className)}>
      {children}
    </View>
  );
}

export interface PanelCardHeadProps {
  /** En qué va, en palabras: «Sin confirmar», «Por cobrar». Es lo que dice el tono al lector. */
  eyebrow: string;
  title: string;
  lead?: string;
  aside?: React.ReactNode;
}

export function PanelCardHead({ eyebrow, title, lead, aside }: PanelCardHeadProps) {
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <View className={cn("gap-3", !stacked && "flex-row items-start")}>
      <View className={cn("gap-1", !stacked && "flex-1")}>
        <Text size="xs" weight="semibold" tone="secondary">
          {eyebrow}
        </Text>
        <Heading level={2}>{title}</Heading>
        {lead ? (
          <Text size="sm" tone="secondary">
            {lead}
          </Text>
        ) : null}
      </View>
      {aside}
    </View>
  );
}
