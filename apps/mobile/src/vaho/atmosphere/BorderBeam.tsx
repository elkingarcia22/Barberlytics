import { useVahoTheme } from "~/vaho/theme";

import { BeamRing } from "./BeamRing";

/**
 * BorderBeam: un haz que recorre el borde de una tarjeta para destacarla (ola J). Una por pantalla y
 * nunca en una lista. El toque pasa a la tarjeta.
 */
export interface BorderBeamProps {
  /** El radio de lo que rodea: en React Native no se puede leer del padre. */
  radius: number;
  /** Largo del haz, en puntos. */
  size?: number;
  /** Segundos por vuelta. */
  duration?: number;
  borderWidth?: number;
  /** Por defecto, los dos extremos del degradado de marca. */
  colorFrom?: string;
  colorTo?: string;
  /** Segundos de ventaja, para que dos haces no vayan a la par. */
  delay?: number;
}

export function BorderBeam({ radius, size = 160, duration = 8, borderWidth = 1.5, colorFrom, colorTo, delay = 0 }: BorderBeamProps) {
  const { theme } = useVahoTheme();
  return (
    <BeamRing
      testID="border-beam"
      active
      radius={radius}
      borderWidth={borderWidth}
      length={size}
      duration={duration * 1000}
      start={(delay / duration) % 1}
      colorFrom={colorFrom ?? theme.colors.brandGradientFrom}
      colorTo={colorTo ?? theme.colors.brandGradientTo}
    />
  );
}
