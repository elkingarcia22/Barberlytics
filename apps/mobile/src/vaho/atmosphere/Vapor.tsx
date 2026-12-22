import { View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

import { Backdrop, FILL, useGradientId } from "./Backdrop";
import { Glow } from "./Glow";
import { usePlainBackdrop } from "./usePlainBackdrop";

/**
 * Vapor: el humo de colores de marca de la portada, quieto (ola J). Nubes de degradado en SVG; el
 * shader de la web pediría Skia, unos 6 MB para una pantalla. Solo detrás del inicio de sesión.
 */
export interface VaporProps {
  /** Cuánto se aclara el centro para que se lea lo que va encima. */
  veil?: "strong" | "soft" | "none";
  /** `bottom` funde el borde de abajo con el fondo. */
  fade?: "bottom" | "none";
}

const VEIL = { strong: 0.9, soft: 0.6, none: 0 } as const;
const CLOUD_OPACITY = { light: 0.5, dark: 0.6 } as const;

/** Las nubes, de atrás a delante: dónde van, cuánto miden, su giro y qué tono de la marca llevan. */
const CLOUDS = [
  { x: "12%", y: "10%", width: "150%", height: "48%", rotate: "-18deg", tone: "brandGradientFrom", weight: 1 },
  { x: "95%", y: "26%", width: "130%", height: "42%", rotate: "24deg", tone: "primary", weight: 0.6 },
  { x: "10%", y: "72%", width: "140%", height: "46%", rotate: "20deg", tone: "primary", weight: 0.5 },
  { x: "92%", y: "92%", width: "160%", height: "50%", rotate: "-14deg", tone: "brandGradientFrom", weight: 1 },
] as const;

export function Vapor({ veil = "none", fade = "none" }: VaporProps) {
  const { theme } = useVahoTheme();
  const id = useGradientId("vapor-fade");
  if (usePlainBackdrop()) return null;
  const { colors, mode } = theme;
  return (
    <Backdrop testID="vapor">
      {CLOUDS.map(({ rotate, tone, weight, ...spot }) => {
        const opacity = CLOUD_OPACITY[mode] * weight;
        return (
          <View key={`${spot.x}-${spot.y}`} style={{ ...FILL, transform: [{ rotate }] }}>
            <Glow
              {...spot}
              stops={[
                { offset: 0, color: colors[tone], opacity },
                { offset: 0.45, color: colors[tone], opacity: opacity * 0.45 },
                { offset: 1, color: colors[tone], opacity: 0 },
              ]}
            />
          </View>
        );
      })}
      {veil === "none" ? null : (
        <Glow
          x="50%"
          y="50%"
          width="170%"
          height="110%"
          stops={[
            { offset: 0, color: colors.background, opacity: VEIL[veil] },
            { offset: 0.5, color: colors.background, opacity: VEIL[veil] * 0.75 },
            { offset: 1, color: colors.background, opacity: 0 },
          ]}
        />
      )}
      {fade === "bottom" ? (
        <Svg width="100%" height="100%" style={FILL} {...svgA11y()}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.55" stopColor={colors.background} stopOpacity={0} />
              <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      ) : null}
    </Backdrop>
  );
}
