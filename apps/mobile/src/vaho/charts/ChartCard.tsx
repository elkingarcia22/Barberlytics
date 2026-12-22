import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

import { CartesianChart } from "./CartesianChart";
import { ChartShell, type ChartShellProps } from "./ChartShell";

export interface ChartCardProps extends ChartShellProps {
  title: string;
  description?: string;
  /** Encima del título: la sucursal, el periodo. */
  meta?: string;
  /** Los datos. Con otra gráfica, `children`. */
  spec?: ChartSpec;
  /** Abre su detalle. Es un botón aparte: tocar el lienzo es para leer. */
  onOpen?: () => void;
  openLabel?: string;
  /** El «⋯» de la tarjeta (`Menu`). */
  actions?: React.ReactNode;
}

const hasData = (spec: ChartSpec): boolean => spec.series.some((series) => series.values.some((value) => value !== null));

/** ChartCard: una gráfica con su título, a lo ancho. Se entiende sin tocarla: el titular va escrito encima. */
export function ChartCard({ title, description, meta, spec, onOpen, openLabel = "Ver detalle", actions, children, empty, height, loadingShape, ...shell }: ChartCardProps) {
  const isLine = spec?.series.every((series) => series.kind !== "bar") ?? false;
  return (
    <View role="group" accessibilityLabel={title} className="gap-3 rounded-2xl border border-border/60 bg-card p-4">
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5">
          {meta ? <Text variant="eyebrow">{meta}</Text> : null}
          <Heading level={6}>{title}</Heading>
          {description ? <Text variant="muted">{description}</Text> : null}
        </View>
        {actions}
      </View>
      <ChartShell height={height} loadingShape={loadingShape ?? (isLine ? "line" : "bar")} empty={empty ?? (spec ? !hasData(spec) : false)} {...shell}>
        {spec ? <CartesianChart spec={spec} height={height} /> : children}
      </ChartShell>
      {onOpen ? (
        <Button variant="ghost" fullWidth onPress={onOpen} aria-label={`${openLabel}: ${title}`}>
          <Text>{openLabel}</Text>
          <ThemaIcon name="chevronRight" size="sm" />
        </Button>
      ) : null}
    </View>
  );
}
