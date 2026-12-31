import * as React from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Svg, { Line, Path } from "react-native-svg";

import { useVahoTheme } from "~/vaho/theme";
import { TextClassContext } from "~/vaho/typography";

/**
 * TicketCard: una entrada con su talón y sus muescas (ola G). La silueta es un solo trazo en SVG, así se
 * ve bien sobre cualquier fondo. No se toca: se tocan los botones del cuerpo.
 */
export interface TicketCardProps {
  /** El talón: la fecha, la hora. El lector lo salta; el cuerpo tiene que decir lo mismo. */
  stub: React.ReactNode;
  tone?: "brand" | "neutral";
  "aria-label"?: string;
  children: React.ReactNode;
}

const STUB = 80;
const NOTCH = 8;
const RADIUS = 16;

/** La entrada entera y solo su talón. Las muescas son arcos que entran en la tarjeta. */
export function ticketPaths(w: number, h: number): { outline: string; stub: string } {
  const arc = (r: number, sweep: 0 | 1, x: number, y: number) => `A${r} ${r} 0 0 ${sweep} ${x} ${y}`;
  const left = `H${RADIUS} ${arc(RADIUS, 1, 0, h - RADIUS)} V${RADIUS} ${arc(RADIUS, 1, RADIUS, 0)} Z`;
  const start = `M${RADIUS} 0 H${STUB - NOTCH}`;
  return {
    outline: `${start} ${arc(NOTCH, 0, STUB + NOTCH, 0)} H${w - RADIUS} ${arc(RADIUS, 1, w, RADIUS)} V${h - RADIUS} ${arc(RADIUS, 1, w - RADIUS, h)} H${STUB + NOTCH} ${arc(NOTCH, 0, STUB - NOTCH, h)} ${left}`,
    stub: `${start} ${arc(NOTCH, 0, STUB, NOTCH)} V${h - NOTCH} ${arc(NOTCH, 0, STUB - NOTCH, h)} ${left}`,
  };
}

export function TicketCard({ stub, tone = "brand", "aria-label": accessibilityLabel, children }: TicketCardProps) {
  const { theme } = useVahoTheme();
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
  };
  const brand = tone === "brand";
  const paths = size.width > 0 ? ticketPaths(size.width, size.height) : null;
  return (
    <View role="group" accessibilityLabel={accessibilityLabel} onLayout={onLayout} className="min-h-24 flex-row">
      {paths ? (
        <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Path d={paths.outline} fill={theme.colors.card} />
          <Path d={paths.stub} fill={brand ? theme.colors.primary : theme.colors.surfaceSubtle} />
          <Path d={paths.outline} fill="none" stroke={theme.colors.border} />
          <Line x1={STUB} x2={STUB} y1={NOTCH + 4} y2={size.height - NOTCH - 4} stroke={brand ? theme.colors.primaryForeground : theme.colors.border} strokeOpacity={brand ? 0.5 : 1} strokeWidth={2} strokeDasharray="4 4" />
        </Svg>
      ) : null}
      <View style={{ width: STUB }} className="items-center justify-center gap-0.5 px-1 py-4" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden>
        <TextClassContext.Provider value={brand ? "text-primary-foreground" : undefined}>{stub}</TextClassContext.Provider>
      </View>
      <View className="flex-1 gap-2.5 p-3.5">{children}</View>
    </View>
  );
}
