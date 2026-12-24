import { area, curveMonotoneX, line } from "d3-shape";
import * as React from "react";
import { useWindowDimensions, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Svg, { Circle, G, Line, Path } from "react-native-svg";

import type { ChartSeries, ChartSpec } from "@/lib/charts/spec";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { ChartEntrance, ChartWipe } from "./ChartEntrance";
import { ChartReadout } from "./ChartReadout";
import { ChartReader, stepIndex } from "./ChartReader";
import { CHART_HEIGHT } from "./ChartShell";
import { bandCenter, barPath, compactNumber, formatNumber, valueScale, visibleLabels, yOf, type ValueScale } from "./geometry";
import { useChartColors } from "./useChartColors";
import { useScrub } from "./useScrub";

const TABLET_WIDTH = 700;
const TABLET_HEIGHT = 300;
const MAX_SERIES = 2;
const MAX_LABELS = 7;
const FEW_LABELS = 4;
const AXIS_WIDTH = 50;
/** Aire arriba para que el trazo y el punto no se corten. */
const TOP = 8;
const LABEL_HEIGHT = 16;
const LINE_WIDTH = 2;
const DOT_RADIUS = 4;
const BAR_RADIUS = 4;
const BAR_MAX = 28;
const BAR_SHARE = 0.68;
const BAR_GAP = 2;
const DIMMED = 0.4;
const AREA_OPACITY = 0.15;

export interface CartesianChartProps {
  spec: ChartSpec;
  /** El alto del lienzo; por defecto 200, y 300 en una tableta. */
  height?: number;
  /** Los rótulos del eje de valores. */
  showAxis?: boolean;
}

interface MarksProps {
  spec: ChartSpec;
  scale: ValueScale;
  width: number;
  height: number;
  active: number | null;
  colorOf: (series: ChartSeries, index: number) => string;
}

/** Todos los totales de una categoría cuando se apila: la escala sale de la suma y no de cada parte. */
function scaleValues(spec: ChartSpec): (number | null)[] {
  if (!spec.stacked) return spec.series.flatMap((series) => series.values);
  return spec.categories.flatMap((_, index) => {
    const values = spec.series.map((series) => series.values[index] ?? 0);
    return [values.filter((v) => v > 0).reduce((a, b) => a + b, 0), values.filter((v) => v < 0).reduce((a, b) => a + b, 0)];
  });
}

function Bars({ spec, scale, width, height, active, colorOf }: MarksProps) {
  const count = spec.categories.length;
  const series = spec.series.filter((item) => item.kind === "bar");
  if (series.length === 0) return null;
  const lanes = spec.stacked ? 1 : series.length;
  const band = (width / count) * BAR_SHARE;
  const bar = Math.max(1, Math.min(BAR_MAX, (band - BAR_GAP * (lanes - 1)) / lanes));
  const group = bar * lanes + BAR_GAP * (lanes - 1);
  return spec.categories.map((category, index) => {
    const start = bandCenter(index, width, count) - group / 2;
    let up = 0;
    let down = 0;
    return (
      <G key={`${category}-${index}`} opacity={active === null || active === index ? 1 : DIMMED}>
        {series.map((item, lane) => {
          const value = item.values[index];
          if (value === null || value === undefined || value === 0) return null;
          const from = spec.stacked ? (value > 0 ? up : down) : 0;
          if (value > 0) up += value;
          else down += value;
          const base = yOf(from, scale, height);
          // Entre dos tramos apilados queda el aire de la superficie.
          const gap = from === 0 ? 0 : Math.sign(value) * BAR_GAP;
          const tip = yOf(from + value, scale, height);
          const isEnd = !spec.stacked || series.slice(lane + 1).every((next) => Math.sign(next.values[index] ?? 0) !== Math.sign(value));
          const x = start + (spec.stacked ? 0 : lane * (bar + BAR_GAP));
          return <Path key={item.id} d={barPath(x, base - gap, tip, bar, isEnd ? BAR_RADIUS : 0)} fill={colorOf(item, spec.series.indexOf(item))} />;
        })}
      </G>
    );
  });
}

function Lines({ spec, scale, width, height, active, colorOf, surface }: MarksProps & { surface: string }) {
  const count = spec.categories.length;
  const zero = yOf(Math.max(scale.min, Math.min(0, scale.max)), scale, height);
  return spec.series.map((series, index) => {
    if (series.kind === "bar") return null;
    const color = colorOf(series, index);
    const known = (value: number | null) => value !== null;
    const x = (_: number | null, i: number) => bandCenter(i, width, count);
    const y = (value: number | null) => yOf(value ?? 0, scale, height);
    const values = [...series.values];
    const stroke = line<number | null>().defined(known).x(x).y(y).curve(curveMonotoneX)(values) ?? "";
    const fill = series.kind === "area" ? area<number | null>().defined(known).x(x).y0(zero).y1(y).curve(curveMonotoneX)(values) ?? "" : null;
    const marked = active === null ? null : series.values[active];
    // Un dato suelto entre dos días cerrados no traza línea: se ve como un punto.
    const alone = series.values.flatMap((value, i) => (value !== null && (series.values[i - 1] ?? null) === null && (series.values[i + 1] ?? null) === null ? [i] : []));
    return (
      <G key={series.id}>
        {fill ? <Path d={fill} fill={color} fillOpacity={AREA_OPACITY} /> : null}
        <Path d={stroke} fill="none" stroke={color} strokeWidth={LINE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
        {alone.map((i) => (
          <Circle key={i} cx={bandCenter(i, width, count)} cy={y(series.values[i])} r={LINE_WIDTH + 1} fill={color} />
        ))}
        {active !== null && marked !== null && marked !== undefined ? (
          <Circle cx={bandCenter(active, width, count)} cy={y(marked)} r={DOT_RADIUS} fill={color} stroke={surface} strokeWidth={LINE_WIDTH} />
        ) : null}
      </G>
    );
  });
}

/**
 * CartesianChart: barras, líneas y áreas con los mismos ejes, el mismo toque y el mismo lector. El valor se lee
 * en la línea de arriba, no en un globo que tape el dedo; sin tocar, esa línea dice el titular. Las barras y
 * las áreas parten de cero. La gráfica no se desplaza: si no cabe, se agrupan los datos antes.
 */
export function CartesianChart({ spec, height, showAxis = true }: CartesianChartProps) {
  const colors = useChartColors();
  const screen = useWindowDimensions();
  const [width, setWidth] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const canvas = height ?? (screen.width >= TABLET_WIDTH ? TABLET_HEIGHT : CHART_HEIGHT);
  const shown = React.useMemo(() => (spec.series.length > MAX_SERIES ? { ...spec, series: spec.series.slice(0, MAX_SERIES) } : spec), [spec]);
  if (__DEV__ && spec.series.length > MAX_SERIES) console.warn(`CartesianChart: ${spec.series.length} series; en el teléfono se pintan ${MAX_SERIES}.`);
  const { categories, series, formatValue = formatNumber } = shown;
  const count = categories.length;
  // Al cambiar de periodo puede haber menos puntos que antes.
  const active = picked !== null && picked < count ? picked : null;
  const plotHeight = canvas - TOP - LABEL_HEIGHT;
  const plotWidth = Math.max(0, width - (showAxis ? AXIS_WIDTH : 0));
  const scale = React.useMemo(() => valueScale(scaleValues(shown), shown.series.some((item) => item.kind !== "line")), [shown]);
  const colorOf = (item: ChartSeries, index: number) => colors.forTone(item.tone, index);
  const gesture = useScrub({ width: plotWidth, count, active, onChange: setPicked });
  const several = series.length > 1;
  const write = (value: number | null | undefined) => (value === null || value === undefined ? "sin datos" : formatValue(value));
  const point = active === null ? null : [categories[active], ...series.map((item) => (several ? `${item.label} ${write(item.values[active])}` : write(item.values[active])))];
  const zeroY = yOf(0, scale, plotHeight);
  const labels = visibleLabels(count, count > MAX_LABELS ? FEW_LABELS : MAX_LABELS);
  const hasBars = series.some((item) => item.kind === "bar");
  const hasLines = series.some((item) => item.kind !== "bar");
  // Otros datos, otra entrada; marcar un punto no la repite.
  const playKey = JSON.stringify(series.map((item) => item.values));
  const marks = { spec: shown, scale, width: plotWidth, height: plotHeight, active, colorOf };

  return (
    <View className="gap-2">
      <ChartReader label={spec.summary} value={point ? point.join(", ") : `${count} puntos`} onStep={(direction) => setPicked((current) => stepIndex(current, direction, count))}>
        <ChartReadout point={point ? point.join(" · ") : null} summary={spec.summary} />
        <View style={{ height: canvas }} className="mt-2 flex-row" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {showAxis ? (
            <View style={{ width: AXIS_WIDTH }}>
              {scale.ticks.map((tick) => (
                <Text key={tick} size="xs" tone="muted" tabular numberOfLines={1} maxScale={1} className="absolute left-0 text-[12px] leading-[16px]" style={{ top: TOP + yOf(tick, scale, plotHeight) - LABEL_HEIGHT / 2 }}>
                  {compactNumber(tick)}
                </Text>
              ))}
            </View>
          ) : null}
          {plotWidth > 0 ? (
            <GestureDetector gesture={gesture}>
              <View style={{ width: plotWidth, height: canvas }} testID="chart-canvas">
                <Svg width={plotWidth} height={plotHeight} style={{ position: "absolute", top: TOP, overflow: "visible" }}>
                  {scale.ticks.map((tick) => (
                    <Line key={tick} x1={0} x2={plotWidth} y1={yOf(tick, scale, plotHeight)} y2={yOf(tick, scale, plotHeight)} stroke={colors.grid} strokeWidth={1} />
                  ))}
                  {active !== null && hasLines ? (
                    <Line x1={bandCenter(active, plotWidth, count)} x2={bandCenter(active, plotWidth, count)} y1={0} y2={plotHeight} stroke={colors.muted} strokeWidth={1} />
                  ) : null}
                </Svg>
                {hasBars ? (
                  <ChartEntrance kind="grow" playKey={playKey} origin={zeroY / plotHeight} style={{ position: "absolute", top: TOP, width: plotWidth, height: plotHeight }}>
                    <Svg width={plotWidth} height={plotHeight} style={{ overflow: "visible" }}>
                      <Bars {...marks} />
                    </Svg>
                  </ChartEntrance>
                ) : null}
                {hasLines ? (
                  <ChartWipe width={plotWidth} height={plotHeight} playKey={playKey} style={{ position: "absolute", top: TOP }}>
                    <Svg width={plotWidth} height={plotHeight} style={{ overflow: "visible" }}>
                      <Lines {...marks} surface={colors.surface} />
                    </Svg>
                  </ChartWipe>
                ) : null}
                {scale.min < 0 ? <View className="absolute inset-x-0 h-px" style={{ top: TOP + zeroY - 0.5, backgroundColor: colors.muted }} /> : null}
                {labels.map((index) => {
                  const slot = plotWidth / Math.max(1, labels.length);
                  // El primero y el último no se salen del lienzo: se arriman a su orilla.
                  const ideal = bandCenter(index, plotWidth, count) - slot / 2;
                  const left = Math.max(0, Math.min(plotWidth - slot, ideal));
                  const align = left > ideal ? "text-left" : left < ideal ? "text-right" : "text-center";
                  const bold = index === active;
                  return (
                    <Text key={index} size="xs" tone={bold ? "default" : "muted"} numberOfLines={1} maxScale={1.2} className={cn("absolute bottom-0 text-[12px] leading-[16px]", align)} style={{ left, width: slot }}>
                      {categories[index]}
                    </Text>
                  );
                })}
              </View>
            </GestureDetector>
          ) : null}
        </View>
      </ChartReader>
      {several ? (
        <View className="flex-row flex-wrap gap-x-4 gap-y-1" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden>
          {series.map((item, index) => (
            <View key={item.id} className="flex-row items-center gap-2">
              <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorOf(item, index) }} />
              <Text size="sm" tone="secondary">
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
