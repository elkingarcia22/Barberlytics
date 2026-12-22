import * as React from "react";
import { View } from "react-native";

import type { ChartTone } from "@/lib/charts/spec";
import { Heading, Text } from "~/vaho/typography";

import { ChartLegend } from "./ChartLegend";
import { formatNumber, shareText } from "./geometry";
import { useChartColors } from "./useChartColors";

export interface DistributionSegment {
  id: string;
  label: string;
  value: number;
  tone?: ChartTone;
  /** Junto al nombre: la franja horaria, la condición. */
  hint?: string;
}

export interface DistributionBarProps {
  /** Con título es su propia tarjeta; sin él, la barra con su leyenda. */
  title?: string;
  description?: string;
  segments: readonly DistributionSegment[];
  formatValue?: (value: number) => string;
  /** «citas», «ventas». */
  unit?: string;
  actions?: React.ReactNode;
  emptyLabel?: string;
  /** Abre el detalle de un tramo. */
  onSegmentPress?: (id: string) => void;
}

/** Un tramo de 1 % se tiene que ver: esto es lo mínimo que mide. */
const MIN_SEGMENT = 4;
const DIMMED = 0.4;

/** DistributionBar: un total en pocos tramos que tienen orden (mañana, tarde, noche). La barra da la forma; la leyenda, los datos. */
export function DistributionBar({ title, description, segments, formatValue = formatNumber, unit, actions, emptyLabel = "Sin datos en este periodo", onSegmentPress }: DistributionBarProps) {
  const colors = useChartColors();
  const [focus, setFocus] = React.useState<string | null>(null);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const parts = segments.map((segment, index) => ({ ...segment, color: colors.forTone(segment.tone, index) }));
  const body =
    total <= 0 ? (
      <Text size="sm" tone="muted">
        {emptyLabel}
      </Text>
    ) : (
      <View className="gap-2">
        <View className="h-2 flex-row gap-0.5 overflow-hidden rounded-full" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
          {parts
            .filter((part) => part.value > 0)
            .map((part) => (
              <View key={part.id} testID={`segment-${part.id}`} className="h-full" style={{ flexGrow: part.value, flexBasis: 0, minWidth: MIN_SEGMENT, backgroundColor: part.color, opacity: focus && focus !== part.id ? DIMMED : 1 }} />
            ))}
        </View>
        <ChartLegend
          accessibilityLabel={title}
          items={parts.map((part) => ({
            id: part.id,
            label: part.hint ? `${part.label} · ${part.hint}` : part.label,
            color: part.color,
            value: unit ? `${formatValue(part.value)} ${unit}` : formatValue(part.value),
            hint: shareText(part.value, total),
            disabled: part.value <= 0,
          }))}
          focusId={focus}
          onFocusChange={setFocus}
          onSelect={onSegmentPress}
        />
      </View>
    );
  if (!title) return body;
  return (
    <View role="group" accessibilityLabel={title} className="gap-3 rounded-2xl border border-border/60 bg-card p-4">
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5">
          <Heading level={6}>{title}</Heading>
          {description ? <Text variant="muted">{description}</Text> : null}
        </View>
        {actions}
      </View>
      {body}
    </View>
  );
}
