import { View } from "react-native";

import { templateThumbWeights } from "@/components/templates/templateCatalog";
import { IconTile, type IconTileTone } from "~/vaho/data-display";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import type { TemplateDefinition } from "./templateStore";

const TINT: Record<IconTileTone, { cover: string; bar: string }> = {
  primary: { cover: "bg-primary/10", bar: "bg-primary" },
  neutral: { cover: "bg-muted", bar: "bg-text-muted" },
  positive: { cover: "bg-status-positive/10", bar: "bg-status-positive" },
  negative: { cover: "bg-status-negative/10", bar: "bg-status-negative" },
  warning: { cover: "bg-status-warning/10", bar: "bg-status-warning" },
  info: { cover: "bg-status-info/10", bar: "bg-status-info" },
  ai: { cover: "bg-ai-bg", bar: "bg-ai-gradient-start" },
};
const THUMB = { sm: { width: 40, height: 48, lines: 3 }, lg: { width: 56, height: 68, lines: 4 } };

/** La plantilla en miniatura: una hoja con sus líneas, tan largas como lo que pesan. */
export function TemplateThumb({ template, size = "sm" }: { template: TemplateDefinition; size?: keyof typeof THUMB }) {
  const { width, height, lines } = THUMB[size];
  return (
    <View style={{ width, height }} className="gap-1 rounded-md border border-border/60 bg-surface px-1.5 pt-2" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden>
      <View className="mb-0.5 h-1 w-2/3 rounded-full bg-border-strong" />
      {templateThumbWeights(template.items, lines).map((weight, index) => (
        <View key={index} style={{ width: `${Math.round(weight * 100)}%` }} className={cn("h-1.5 rounded-full opacity-70", TINT[template.tone].bar)} />
      ))}
    </View>
  );
}

/** La portada teñida con la miniatura en el centro. */
export function TemplateStage({ template, height }: { template: TemplateDefinition; height: number }) {
  return (
    <View style={{ height }} className={cn("items-center justify-center", TINT[template.tone].cover)}>
      <TemplateThumb template={template} size="lg" />
    </View>
  );
}

/**
 * TemplateTile: una plantilla que se toca (ola G). `compact` en un estante que se desliza, `row` en una
 * columna y `card`, con portada, en una rejilla o como la recomendada.
 */
export interface TemplateTileProps {
  template: TemplateDefinition;
  variant?: "compact" | "card" | "row";
  onPress: () => void;
  /** «Ver más»: contorno punteado y solo el icono. */
  dashed?: boolean;
}

const COMPACT_WIDTH = 240;
const COVER_HEIGHT = 92;

export function TemplateTile({ template, variant = "compact", onPress, dashed = false }: TemplateTileProps) {
  const card = variant === "card";
  const frame = cn("overflow-hidden rounded-2xl border", dashed ? "border-dashed border-border-strong" : "border-border/60 bg-card");
  const texts = (
    <View className={cn("gap-0.5", card ? "p-3" : "flex-1")}>
      <Text size="sm" weight="medium" numberOfLines={card ? 2 : 1}>
        {variant === "compact" ? template.label : template.name}
      </Text>
      {card ? (
        <Text size="xs" tone="secondary" numberOfLines={2}>
          {template.description}
        </Text>
      ) : null}
      <Text size="xs" tone="muted" numberOfLines={1}>
        {template.meta}
      </Text>
    </View>
  );
  return (
    <VahoPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dashed ? `${template.label}, ${template.meta}` : `Plantilla: ${template.name}, ${template.meta}`}
      style={variant === "compact" ? { width: COMPACT_WIDTH } : undefined}
      className={cn(frame, !card && "flex-row items-center gap-3 px-3", variant === "compact" && "min-h-[72px]", variant === "row" && "min-h-16 py-2")}
      pressedClassName="active:bg-muted"
    >
      {card ? <TemplateStage template={template} height={COVER_HEIGHT} /> : dashed ? <IconTile icon={template.icon} tone="neutral" /> : <TemplateThumb template={template} />}
      {texts}
      {variant === "row" ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
    </VahoPressable>
  );
}
