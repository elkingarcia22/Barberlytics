import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { Badge, type BadgeVariant } from "~/vaho/data-display";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { ClipperOrb } from "./ClipperOrb";

/**
 * AIInsightCard: un hallazgo de Clipper, con de dónde sale y qué hacer (ola H). Solo se toca la fila
 * de la acción. La vibración la pone el resultado (el aviso), no el toque.
 */
export type AIInsightType = "insight" | "risk" | "recommendation" | "opportunity";
export type AIConfidence = "low" | "medium" | "high";

export interface AIInsightCardProps {
  title: string;
  description?: string;
  type?: AIInsightType;
  /** De qué trata, en una o dos palabras: «Retención». Junto a la confianza. */
  category?: string;
  /** Cuánto fiarse. `null` la oculta: una cuenta no es una predicción. */
  confidence?: AIConfidence | null;
  evidence?: string;
  impact?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const TYPE: Record<AIInsightType, { label: string; icon?: IconName; tone: "negative" | "warning" | "positive"; box: string }> = {
  insight: { label: "Hallazgo", tone: "positive", box: "" },
  risk: { label: "Riesgo", icon: "warning", tone: "negative", box: "bg-destructive/10" },
  recommendation: { label: "Recomendación", icon: "idea", tone: "warning", box: "bg-status-warning/15" },
  opportunity: { label: "Oportunidad", icon: "target", tone: "positive", box: "bg-status-positive/10" },
};
const CONFIDENCE: Record<AIConfidence, { label: string; variant: BadgeVariant }> = {
  low: { label: "Confianza baja", variant: "caution" },
  medium: { label: "Confianza media", variant: "neutral" },
  high: { label: "Confianza alta", variant: "positive" },
};

export function AIInsightCard({ title, description, type = "insight", category, confidence = null, evidence, impact, actionLabel, onAction }: AIInsightCardProps) {
  const kind = TYPE[type];
  const trust = confidence ? CONFIDENCE[confidence] : null;
  const facts = [evidence && { label: "En qué se basa", text: evidence }, impact && { label: "Qué cambia", text: impact }].filter((fact) => typeof fact === "object");
  const head = [kind.label, category?.toLowerCase(), trust?.label.toLowerCase()].filter(Boolean).join(", ");
  const spoken = [head, title, description, ...facts.map((fact) => `${fact.label}: ${fact.text}`)].filter(Boolean).map((part) => String(part).replace(/\.$/, "")).join(". ");
  return (
    <View className="self-stretch overflow-hidden rounded-xl border border-border/60 bg-card">
      <View accessible accessibilityLabel={spoken} className="gap-3 p-4">
        <View className="flex-row flex-wrap items-center gap-2">
          {kind.icon ? (
            <View className={`size-7 items-center justify-center rounded-md ${kind.box}`}>
              <ThemaIcon name={kind.icon} size="xs" tone={kind.tone} />
            </View>
          ) : (
            <ClipperOrb size={24} />
          )}
          <Text size="sm" weight="medium" tone="secondary" className="shrink grow">
            {kind.label}
          </Text>
          {category ? <Badge variant="neutral">{category}</Badge> : null}
          {trust ? <Badge variant={trust.variant}>{trust.label}</Badge> : null}
        </View>
        <View className="gap-1">
          <Text weight="semibold">{title}</Text>
          {description ? (
            <Text size="sm" tone="secondary">
              {description}
            </Text>
          ) : null}
        </View>
        {facts.map((fact) => (
          <View key={fact.label} className="gap-0.5">
            <Text size="xs" tone="muted">
              {fact.label}
            </Text>
            <Text size="sm">{fact.text}</Text>
          </View>
        ))}
      </View>
      {actionLabel ? (
        <VahoPressable role="button" onPress={onAction} accessibilityLabel={actionLabel} className="min-h-12 flex-row items-center justify-between gap-3 border-t border-border/60 px-4 py-2.5" pressedClassName="active:bg-muted">
          <Text weight="medium" tone="primary" className="shrink">
            {actionLabel}
          </Text>
          <ThemaIcon name="arrowRight" size="sm" tone="primary" />
        </VahoPressable>
      ) : null}
    </View>
  );
}
