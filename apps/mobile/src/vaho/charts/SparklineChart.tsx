import { area, curveMonotoneX, line } from "d3-shape";
import * as React from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from "react-native-svg";

import { rollingAverage } from "@/components/charts/chartMath";
import type { ChartTone } from "@/lib/charts/spec";
import { Skeleton } from "~/vaho/feedback/Skeleton";

import { ChartWipe } from "./ChartEntrance";
import { ChartHostContext, type ChartPoint } from "./ChartHost";
import { ChartReader, stepIndex } from "./ChartReader";
import { formatNumber, valueScale, yOf } from "./geometry";
import { useChartColors } from "./useChartColors";
import { useScrub } from "./useScrub";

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
  /** Cómo se escribe el dato al tocarla dentro de una `MetricCard`. */
  formatValue?: (value: number) => string;
  /** Al tocar o arrastrar: el punto, o `null` al soltarlo. Quien la usa escribe el dato. Dentro de una `MetricCard` no hace falta. */
  onPointChange?: (point: SparklineDatum | null) => void;
  /** Qué es, para el lector, si se toca suelta: «Citas de la semana». */
  label?: string;
}

const HEIGHT = 32;
const STROKE = 2;
const DOT_RADIUS = 3.5;
const AREA_OPACITY = 0.22;

/** El dedo sobre la línea. Va aparte para que, sin nada que leer, no le quite el toque a la tarjeta ni a la fila. */
function TouchLayer({ width, count, active, onChange, children }: { width: number; count: number; active: number | null; onChange: (index: number | null) => void; children: React.ReactElement }) {
  const gesture = useScrub({ width, count, active, onChange });
  return <GestureDetector gesture={gesture}>{children}</GestureDetector>;
}

/**
 * SparklineChart: la forma de una tendencia, sin ejes. La cifra de al lado ya dice lo que importa. Al tocarla
 * da el dato de ese punto si hay quien lo escriba: una `MetricCard` que no se abre, o `onPointChange`.
 */
export function SparklineChart({ data, height = HEIGHT, width: fixed, tone = "brand", rolling = 1, loading = false, formatValue = formatNumber, onPointChange, label = "Tendencia" }: SparklineChartProps) {
  const colors = useChartColors();
  const gradient = `spark${React.useId().replace(/\W/g, "")}`;
  const [measured, setMeasured] = React.useState(0);
  const [own, setOwn] = React.useState<number | null>(null);
  const host = React.useContext(ChartHostContext);
  const publish = host?.publish;
  const isDrawn = !loading && data.length > 1;
  const signature = JSON.stringify(isDrawn ? data.map((item): ChartPoint => ({ label: item.label, text: formatValue(item.value) })) : []);
  React.useEffect(() => publish?.(JSON.parse(signature) as ChartPoint[]), [publish, signature]);
  React.useEffect(() => () => publish?.([]), [publish]);
  if (loading) return <Skeleton height={height} width={fixed ?? "100%"} />;
  // Con un solo punto no hay tendencia que enseñar.
  if (!isDrawn) return null;
  const width = fixed ?? measured;
  const count = data.length;
  const picked = host ? host.active : own;
  const active = picked !== null && picked < count ? picked : null;
  const pick = (index: number | null) => {
    if (host) host.setActive(index);
    else setOwn(index);
    onPointChange?.(index === null ? null : data[index]);
  };
  const values = rollingAverage(data.map((item) => item.value), rolling);
  const { min, max } = valueScale(values, false);
  const inner = height - STROKE * 2;
  const x = (_: number, index: number) => (index * width) / (values.length - 1);
  const y = (value: number) => STROKE + yOf(value, { min, max, ticks: [] }, inner);
  const color = colors.tones[tone];
  const drawing = (
    <View
      style={{ height, width: fixed ?? "100%" }}
      onLayout={fixed === undefined ? (event) => setMeasured(event.nativeEvent.layout.width) : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      testID="sparkline"
    >
      {width > 0 ? (
        <ChartWipe width={width} height={height} playKey={signature}>
          <Svg width={width} height={height} style={{ overflow: "visible" }}>
            <Defs>
              <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={AREA_OPACITY} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path d={area<number>().x(x).y0(height).y1(y).curve(curveMonotoneX)(values) ?? ""} fill={`url(#${gradient})`} />
            {active !== null ? <Line x1={x(0, active)} x2={x(0, active)} y1={0} y2={height} stroke={colors.muted} strokeWidth={1} /> : null}
            <Path d={line<number>().x(x).y(y).curve(curveMonotoneX)(values) ?? ""} fill="none" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
            {active !== null ? <Circle cx={x(0, active)} cy={y(values[active])} r={DOT_RADIUS} fill={color} stroke={colors.surface} strokeWidth={STROKE} /> : null}
          </Svg>
        </ChartWipe>
      ) : null}
    </View>
  );
  if (!host && !onPointChange) return drawing;
  const touchable = (
    <TouchLayer width={width} count={count} active={active} onChange={pick}>
      {drawing}
    </TouchLayer>
  );
  // Dentro de una tarjeta, los puntos los lee la tarjeta.
  if (host) return touchable;
  const shown = active === null ? null : data[active];
  return (
    <ChartReader label={label} value={shown ? `${shown.label}, ${formatValue(shown.value)}` : `${count} puntos`} onStep={(direction) => pick(stepIndex(active, direction, count))}>
      {touchable}
    </ChartReader>
  );
}
