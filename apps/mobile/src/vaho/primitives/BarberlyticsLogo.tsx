import * as React from "react";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { ARROW_GRADIENT, ARROW_PATH, BARBER_PATH, LYTICS_PATH, MARK_RATIO, MARK_VIEWBOX, WORDMARK_RATIO, WORDMARK_VIEWBOX, WORD_GRADIENT } from "@/components/ui/barberlyticsLogoPaths";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

/**
 * BarberlyticsLogo: el logotipo de la web, con los mismos trazos (ola B). Va en la entrada y en «Acerca
 * de»; la cabecera de cada pantalla lleva su título, no el logo. Sigue al tema y al modo solo.
 */
export interface BarberlyticsLogoProps {
  /** `wordmark` es el logotipo completo; `mark`, la flecha sola. */
  variant?: "wordmark" | "mark";
  gradient?: "brand" | "ai" | "mono";
  height?: number;
  /** Nombre para el lector. Con `""` se oculta: va junto al nombre escrito. */
  title?: string;
  /** El color de «Barber» (y de todo en `mono`), si va sobre un fondo propio. */
  color?: string;
}

export function BarberlyticsLogo({ variant = "wordmark", gradient = "brand", height = 32, title = "Barberlytics", color }: BarberlyticsLogoProps) {
  const { theme } = useVahoTheme();
  const id = `blogo-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { colors } = theme;
  const isMark = variant === "mark";
  const ink = color ?? colors.textPrimary;
  const stops = gradient === "ai" ? [colors.aiStop1, colors.aiStop2, colors.aiStop3, colors.aiStop4, colors.aiStop5] : [colors.brandGradientFrom, colors.brandGradientVia, colors.brandGradientTo];
  const fill = (part: "arrow" | "word") => (gradient === "mono" ? ink : `url(#${id}-${part})`);
  const defs = (part: "arrow" | "word", { x1, x2, y }: { x1: number; x2: number; y: number }) => (
    <LinearGradient id={`${id}-${part}`} x1={x1} y1={y} x2={x2} y2={y} gradientUnits="userSpaceOnUse">
      {stops.map((stop, index) => (
        <Stop key={index} offset={index / (stops.length - 1)} stopColor={stop} />
      ))}
    </LinearGradient>
  );
  return (
    <Svg
      viewBox={isMark ? MARK_VIEWBOX : WORDMARK_VIEWBOX}
      width={Math.round(height * (isMark ? MARK_RATIO : WORDMARK_RATIO))}
      height={height}
      {...svgA11y(title)}
    >
      {gradient === "mono" ? null : (
        <Defs>
          {defs("arrow", ARROW_GRADIENT)}
          {isMark ? null : defs("word", WORD_GRADIENT)}
        </Defs>
      )}
      <Path d={ARROW_PATH} fill={fill("arrow")} />
      {isMark ? null : (
        <>
          <Path d={LYTICS_PATH} fill={fill("word")} />
          <Path d={BARBER_PATH} fill={ink} />
        </>
      )}
    </Svg>
  );
}
