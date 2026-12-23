import { View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { mix } from "@/themes/color";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

import { useGradientId } from "./Backdrop";
import { HALO_STRENGTH } from "./haloStrength";
import { usePlainBackdrop } from "./usePlainBackdrop";

const HEIGHT = 420;
/** Baja con suavidad: a 40 pt todavía es casi el tono de la cabecera, y al final no se ve dónde acaba. */
const FALL = [
  { offset: 0, share: 1 },
  { offset: 0.35, share: 0.6 },
  { offset: 0.7, share: 0.18 },
  { offset: 1, share: 0 },
] as const;

/** La luz de arriba de una pantalla: sale del mismo tono que la cabecera (`useHeaderGlowColor`) y se funde en el fondo. */
export function HeaderGlow({ color, strength }: { color: string; strength: number }) {
  const id = useGradientId("header-glow");
  return (
    <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: HEIGHT }}>
      <Svg width="100%" height="100%" {...svgA11y()}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {FALL.map(({ offset, share }) => (
              <Stop key={offset} offset={offset} stopColor={color} stopOpacity={strength * share} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * El fondo de la cabecera del sistema cuando debajo va `<Halo placement="header" />`: el primer tono de
 * esa luz, liso. Así el degradado es de toda la pantalla y no una franja que empieza bajo el título, y
 * el título grande de iOS se pliega como siempre.
 */
export function useHeaderGlowColor(): string {
  const { theme } = useVahoTheme();
  const isPlain = usePlainBackdrop();
  return isPlain ? theme.colors.background : mix(theme.colors.background, theme.colors.primary, HALO_STRENGTH.header[theme.mode]);
}
