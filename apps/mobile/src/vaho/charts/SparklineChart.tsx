import { area, curveMonotoneX, line } from "d3-shape";
import * as React from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { rollingAverage } from "@/components/charts/chartMath";
import type { ChartTone } from "@/lib/charts/spec";
import { Skeleton } from "~/vaho/feedback/Skeleton";

import { ChartEntrance } from "./ChartEntrance";
import { valueScale, yOf } from "./geometry";
import { useChartColors } from "./useChartColors";

export interface SparklineDatum {
  label: string;
  value: number;
}

export interface SparklineChartProps {
  data: readonly SparklineDatum[];
  height?: number;
  /** Un ancho fijo, junto a la cifra. Sin él, ocupa todo el que haya. */
  width?: number;
  tone?: ChartTone;
  /** Media móvil de N puntos, para series diarias con días cerrados. */
  rolling?: number;
  loading?: boolean;
}

const HEIGHT = 32;
const STROKE = 2;
const AREA_OPACITY = 0.22;

/** SparklineChart: la forma de una tendencia, sin ejes. No se toca ni se lee: la cifra de al lado ya lo dice. */
export function SparklineChart({ data, height = HEIGHT, width: fixed, tone = "brand", rolling = 1, loading = false }: SparklineChartProps) {
  const colors = useChartColors();
  const gradient = `spark${React.useId().replace(/\W/g, "")}`;
  const [measured, setMeasured] = React.useState(0);
  if (loading) return <Skeleton height={height} width={fixed ?? "100%"} />;
  // Con un solo punto no hay tendencia que enseñar.
  if (data.length < 2) return null;
  const width = fixed ?? measured;
  const values = rollingAverage(data.map((item) => item.value), rolling);
  const { min, max } = valueScale(values, false);
  const inner = height - STROKE * 2;
  const x = (_: number, index: number) => (index * width) / (values.length - 1);
  const y = (value: number) => STROKE + yOf(value, { min, max, ticks: [] }, inner);
  const color = colors.tones[tone];
  return (
    <View
      style={{ height, width: fixed ?? "100%" }}
      onLayout={fixed === undefined ? (event) => setMeasured(event.nativeEvent.layout.width) : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    >
      {width > 0 ? (
        <ChartEntrance>
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={AREA_OPACITY} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path d={area<number>().x(x).y0(height).y1(y).curve(curveMonotoneX)(values) ?? ""} fill={`url(#${gradient})`} />
            <Path d={line<number>().x(x).y(y).curve(curveMonotoneX)(values) ?? ""} fill="none" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
          </Svg>
        </ChartEntrance>
      ) : null}
    </View>
  );
}
