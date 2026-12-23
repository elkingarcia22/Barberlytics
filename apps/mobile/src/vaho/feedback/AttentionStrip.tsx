import type * as React from "react";
import { ScrollView, View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { FORMAT_LOCALE } from "~/l10n/locale";
import { IconTile } from "~/vaho/data-display/IconTile";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { ATTENTION_TONE, type AttentionTone } from "./attentionTone";

/**
 * AttentionStrip: cuánto pide atención y por qué (ola G). La cifra arriba y los motivos debajo, en una
 * fila que se desliza. No se descarta: es un estado, no una sugerencia.
 */
export interface AttentionStripProps {
  /** Cómo se anuncia el grupo: «Citas por atender». */
  label: string;
  icon: IconName;
  tone?: AttentionTone;
  title: string;
  detail: string;
  /** Los motivos (`AttentionAction`). */
  children?: React.ReactNode;
}

export function AttentionStrip({ label, icon, tone = "warning", title, detail, children }: AttentionStripProps) {
  const { rail, tile, word } = ATTENTION_TONE[tone];
  return (
    <View role="group" accessibilityLabel={label} className="overflow-hidden rounded-2xl border border-border/60 bg-card py-3">
      <View className={cn("absolute bottom-3 left-2 top-3 w-[3px] rounded-full", rail)} />
      <View accessible accessibilityLabel={[word, title, detail].filter(Boolean).join(". ")} className="min-h-10 flex-row items-center gap-3 pl-5 pr-4">
        <IconTile icon={icon} tone={tile} shape="circle" />
        <View className="flex-1">
          <Text size="sm" weight="semibold">
            {title}
          </Text>
          <Text size="xs" tone="muted">
            {detail}
          </Text>
        </View>
      </View>
      {children ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="items-center gap-2 pl-5 pr-4 pt-3 pb-1">
          {children}
        </ScrollView>
      ) : null}
    </View>
  );
}

export interface AttentionActionProps {
  icon: IconName;
  label: string;
  /** Qué significa. En la web es el tooltip; aquí, la pista del lector. */
  hint: string;
  value: number;
  tone?: AttentionTone;
  active?: boolean;
  onPress: () => void;
}

export function AttentionAction({ icon, label, hint, value, tone = "brand", active = false, onPress }: AttentionActionProps) {
  const count = value.toLocaleString(FORMAT_LOCALE);
  return (
    <VahoPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[label, count, ATTENTION_TONE[tone].word].filter(Boolean).join(", ")}
      accessibilityHint={hint}
      aria-selected={active}
      accessibilityState={{ selected: active }}
      visualSize={{ height: 36 }}
      className={cn("h-9 flex-row items-center gap-2 rounded-lg border px-3", active ? "border-primary bg-primary" : "border-border bg-surface")}
      pressedClassName={active ? "active:bg-primary/80" : "active:bg-muted"}
    >
      <ThemaIcon name={icon} size="sm" tone={active ? "inverse" : tone === "brand" ? "primary" : tone === "neutral" ? "muted" : tone} />
      <Text size="sm" weight="medium" maxScale={MAX_SCALE.chrome} className={cn(active && "text-primary-foreground")}>
        {label}
      </Text>
      <Text size="sm" weight="bold" tabular maxScale={MAX_SCALE.chrome} className={cn(active && "text-primary-foreground")}>
        {count}
      </Text>
    </VahoPressable>
  );
}
