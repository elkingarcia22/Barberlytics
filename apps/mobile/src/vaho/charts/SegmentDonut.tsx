import * as React from "react";
import { View } from "react-native";
import { GestureDetector, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, G, type CircleProps } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { haptic } from "~/vaho/haptics/haptics";

import { useChartEntrance } from "./ChartEntrance";
import { RING_GROW, ringArcs, ringRadius, segmentAt, type RingArc, type RingSegment } from "./geometry";
import { useChartColors } from "./useChartColors";

export type DonutSegment = RingSegment;

export interface SegmentDonutProps {
  segments: readonly DonutSegment[];
  size?: number;
  thickness?: number;
  /** Medio anillo, de izquierda a derecha: un avance más que un reparto. */
  half?: boolean;
  /** La porción destacada: se engrosa y las demás se atenúan. */
  focusId?: string | null;
  /** Al tocar una porción; tocarla otra vez, o tocar fuera, la suelta (`null`). */
  onFocusChange?: (id: string | null) => void;
  /** Lo que va en el centro: el total o la porción destacada. */
  children?: React.ReactNode;
}

const DIMMED = 0.3;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface DonutArcProps extends CircleProps {
  arc: RingArc;
  progress: SharedValue<number>;
  sweep: number;
  circumference: number;
  center: number;
}

/** Una porción. El anillo se llena de corrido: cada una empieza cuando la vuelta llega a su sitio. */
function DonutArc({ arc: { dash, offset }, progress, sweep, circumference, center, ...circle }: DonutArcProps) {
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: dash - Math.max(0, Math.min(dash, progress.get() * sweep - offset)) }));
  return (
    <G transform={`rotate(${(offset / circumference) * 360} ${center} ${center})`}>
      <AnimatedCircle {...circle} strokeDasharray={[dash, circumference]} animatedProps={animatedProps} />
    </G>
  );
}

/** SegmentDonut: el dibujo de un reparto. Se llena al entrar y al cambiar los datos. Va oculto al lector: lo que se lee y se toca con él es `ChartLegend`. */
export function SegmentDonut({ segments, size = 160, thickness = 20, half = false, focusId = null, onFocusChange, children }: SegmentDonutProps) {
  const colors = useChartColors();
  const radius = ringRadius(size, thickness);
  const circumference = 2 * Math.PI * radius;
  const sweep = half ? circumference / 2 : circumference;
  const arcs = ringArcs(segments, sweep);
  const progress = useChartEntrance({ pace: "draw", playKey: JSON.stringify(segments.map((segment) => segment.value)) });
  const height = half ? size / 2 : size;
  const center = size / 2;
  const pick = (x: number, y: number) => {
    const id = segmentAt(x, y, segments, size, thickness, half);
    const next = id === focusId ? null : id;
    if (next === focusId) return;
    haptic("selection");
    onFocusChange?.(next);
  };
  const tap = useTapGesture({ testID: "chart-tap", enabled: Boolean(onFocusChange), onActivate: (event) => scheduleOnRN(pick, event.x, event.y) });
  const circle = { cx: center, cy: center, r: radius, fill: "none" } as const;
  return (
    <View style={{ width: size, height }}>
      <GestureDetector gesture={tap}>
        <View style={{ width: size, height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden testID="donut">
          <Svg width={size} height={height}>
            <G transform={`rotate(${half ? 180 : -90} ${center} ${center})`}>
              <Circle {...circle} stroke={colors.grid} strokeOpacity={0.4} strokeWidth={thickness} strokeDasharray={half ? `${sweep} ${circumference}` : undefined} />
              {arcs.map((arc) => (
                <DonutArc
                  key={arc.id}
                  arc={arc}
                  progress={progress}
                  sweep={sweep}
                  circumference={circumference}
                  center={center}
                  {...circle}
                  stroke={arc.color}
                  strokeWidth={focusId === arc.id ? thickness + RING_GROW : thickness}
                  strokeOpacity={focusId && focusId !== arc.id ? DIMMED : 1}
                />
              ))}
            </G>
          </Svg>
        </View>
      </GestureDetector>
      {children ? (
        <View pointerEvents="none" className={`absolute inset-0 items-center ${half ? "justify-end" : "justify-center"}`} style={{ paddingHorizontal: thickness + RING_GROW }}>
          {children}
        </View>
      ) : null}
    </View>
  );
}
