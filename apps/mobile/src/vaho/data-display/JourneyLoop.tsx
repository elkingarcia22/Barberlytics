import * as React from "react";
import { View } from "react-native";

import { useChartColors, type ChartColors } from "~/vaho/charts/useChartColors";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

export type JourneyLoopTone = "path" | "warning" | "negative" | "brand";

export interface JourneyLoopStep {
  id: string;
  label: string;
  /** La cifra, ya escrita. */
  value: string;
  caption?: string;
  tone?: JourneyLoopTone;
  highlight?: boolean;
  /** Abre las personas de esa etapa. */
  onSelect?: () => void;
}

export interface JourneyLoopProps {
  /** El camino bueno, de arriba abajo. */
  path: readonly JourneyLoopStep[];
  /** Lo que dice cada flecha: qué parte pasa. */
  transitions?: readonly (string | null)[];
  /** La flecha donde más se pierde. */
  weakTransition?: number | null;
  /** El ciclo de vuelta: la salida, el fondo y la vuelta. */
  loop: readonly JourneyLoopStep[];
  outLabel: string;
  backLabel: string;
  "aria-label": string;
}

const colorOf = (step: JourneyLoopStep, index: number, colors: ChartColors): string => {
  if (step.highlight) return colors.tones.warning;
  return step.tone && step.tone !== "path" ? colors.tones[step.tone] : colors.gold[Math.min(index, colors.gold.length - 1)];
};

function Step({ step, color, position }: { step: JourneyLoopStep; color: string; position: string }) {
  const spoken = [step.label, step.value, step.caption, position].filter(Boolean).join(", ");
  const content = (
    <>
      <View className="h-8 w-1 rounded-full" style={{ backgroundColor: color }} />
      <View className="flex-1">
        <Text weight={step.highlight ? "semibold" : "medium"}>{step.label}</Text>
        {step.caption ? (
          <Text size="sm" tone="muted">
            {step.caption}
          </Text>
        ) : null}
      </View>
      <Text weight="semibold" tabular>
        {step.value}
      </Text>
      {step.onSelect ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
    </>
  );
  const box = cn("min-h-14 flex-row items-center gap-3 rounded-xl border px-3 py-2", step.highlight ? "border-status-warning/30 bg-status-warning/15" : "border-border/60 bg-card");
  return step.onSelect ? (
    <VahoPressable role="button" accessibilityLabel={spoken} accessibilityHint="Abre su detalle" onPress={step.onSelect} className={box} pressedClassName="active:bg-muted">
      {content}
    </VahoPressable>
  ) : (
    <View accessible accessibilityLabel={spoken} className={box}>
      {content}
    </View>
  );
}

function Arrow({ label, weak = false }: { label: string | null; weak?: boolean }) {
  return (
    <View className="flex-row items-center gap-2 px-3 py-1.5">
      <ThemaIcon name="chevronDown" size="xs" tone={weak ? "warning" : "muted"} />
      {label ? (
        <Text size="sm" weight={weak ? "semibold" : undefined} className={cn("flex-1", weak ? "text-warning-text" : "text-text-secondary")}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * JourneyLoop: el camino del cliente y el ciclo de quien se va y vuelve. En el teléfono son dos listas de arriba
 * abajo, con lo que pasa de una etapa a otra escrito entre las dos; el dibujo de la web a 375 no se lee.
 */
export function JourneyLoop({ path, transitions = [], weakTransition = null, loop, outLabel, backLabel, "aria-label": accessibilityLabel }: JourneyLoopProps) {
  const colors = useChartColors();
  return (
    <View role="group" accessibilityLabel={accessibilityLabel} className="gap-4">
      <View>
        {path.map((step, index) => (
          <React.Fragment key={step.id}>
            <Step step={step} color={colorOf(step, index, colors)} position={`etapa ${index + 1} de ${path.length}`} />
            {index < path.length - 1 ? <Arrow label={transitions[index] ?? null} weak={weakTransition === index} /> : null}
          </React.Fragment>
        ))}
      </View>
      <View>
        <Arrow label={outLabel} />
        {loop.map((step, index) => (
          <React.Fragment key={step.id}>
            <Step step={step} color={colorOf(step, index, colors)} position={`vuelta ${index + 1} de ${loop.length}`} />
            <Arrow label={index < loop.length - 1 ? null : backLabel} />
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}
