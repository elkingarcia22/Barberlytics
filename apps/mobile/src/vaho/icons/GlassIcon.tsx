import * as React from "react";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Polyline, RadialGradient, Rect, Stop } from "react-native-svg";

import { BLOB, CANVAS, GLYPH_SHADOW_ALPHA, GLYPH_SIZE, GLYPH_STROKE, MAIN, squirclePath, TONE_GRADIENTS } from "@/icons/glass";
import { IconFallback, iconRegistry } from "@/icons/iconRegistry";
import type { GlassSize, GlassTone, IconName } from "@/icons/iconTypes";
import { useVahoTheme } from "~/vaho/theme";

import { svgA11y } from "./svgA11y";

/**
 * GlassIcon: la ilustración de vidrio de la web en SVG nativo (ola B). El mismo dibujo y los mismos
 * tonos. La mancha de atrás se difumina con un degradado radial y no con un filtro: cuesta lo mismo en
 * cualquier teléfono. No crece con la letra: es ilustración, y el texto de al lado ya crece.
 */
export interface GlassIconProps {
  name: IconName;
  tone?: GlassTone;
  size?: GlassSize;
  /** Sin `label` es decorativa y el lector la salta. */
  label?: string;
}

const TAGS = { path: Path, circle: Circle, rect: Rect, line: Line, ellipse: Ellipse, polyline: Polyline, polygon: Polygon, g: G } as unknown as Record<string, React.ComponentType<Record<string, unknown>>>;
const MAIN_PATH = squirclePath(MAIN.cx, MAIN.cy, MAIN.r);
const MAIN_TURN = `rotate(${MAIN.rotate} ${MAIN.cx} ${MAIN.cy})`;
/** El degradado radial llega un poco más lejos que la mancha, como el desenfoque de la web. */
const BLOB_REACH = BLOB.r + BLOB.blur * 2;
const GLYPH_AT = { x: MAIN.cx - GLYPH_SIZE / 2, y: MAIN.cy - GLYPH_SIZE / 2 };

export function GlassIcon({ name, tone = "violet", size = 64, label }: GlassIconProps) {
  const { theme } = useVahoTheme();
  const id = `glass-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const brand = { from: theme.colors.brandGradientFrom, via: theme.colors.brandGradientVia, to: theme.colors.brandGradientTo };
  const gradient = tone === "brand" ? brand : TONE_GRADIENTS[tone];
  const icon = iconRegistry[name] ?? IconFallback;
  const glyph = (color: string, dy: number, opacity: number) => (
    <G transform={`translate(${GLYPH_AT.x} ${GLYPH_AT.y + dy}) scale(${GLYPH_SIZE / 24})`} opacity={opacity}>
      {icon.map(([tag, attrs], index) => {
        const { key: _key, ...rest } = attrs as Record<string, unknown>;
        const Shape = TAGS[tag];
        if (!Shape) return null;
        // `currentColor` no se hereda igual en las tres plataformas: el color va escrito.
        const painted = Object.fromEntries(Object.entries(rest).map(([prop, value]) => [prop, value === "currentColor" ? color : value]));
        return <Shape key={index} {...painted} strokeWidth={rest.strokeWidth === undefined ? undefined : GLYPH_STROKE} />;
      })}
    </G>
  );
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${CANVAS} ${CANVAS}`}
      fill="none"
      {...svgA11y(label)}
    >
      <Defs>
        <LinearGradient id={`${id}-main`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={gradient.from} />
          <Stop offset="0.52" stopColor={gradient.via} />
          <Stop offset="1" stopColor={gradient.to} />
        </LinearGradient>
        <LinearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#fff" stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id={`${id}-blob`} cx={BLOB.cx} cy={BLOB.cy} r={BLOB_REACH} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={gradient.from} stopOpacity={BLOB.opacity} />
          <Stop offset="0.65" stopColor={gradient.from} stopOpacity={BLOB.opacity} />
          <Stop offset="1" stopColor={gradient.from} stopOpacity={0} />
        </RadialGradient>
        <ClipPath id={`${id}-clip`}>
          <Path d={MAIN_PATH} transform={MAIN_TURN} />
        </ClipPath>
      </Defs>
      <Circle cx={BLOB.cx} cy={BLOB.cy} r={BLOB_REACH} fill={`url(#${id}-blob)`} />
      <Path d={MAIN_PATH} transform={MAIN_TURN} fill={`url(#${id}-main)`} />
      <G clipPath={`url(#${id}-clip)`}>
        <Ellipse cx={MAIN.cx - 2} cy={MAIN.cy - MAIN.r + 6} rx={MAIN.r - 2} ry={MAIN.r * 0.5} fill={`url(#${id}-shine)`} />
      </G>
      <Path d={MAIN_PATH} transform={MAIN_TURN} stroke="#fff" strokeOpacity={0.28} strokeWidth={0.75} />
      {glyph("#000", 0.9, GLYPH_SHADOW_ALPHA)}
      {glyph("#fff", 0, 1)}
    </Svg>
  );
}
