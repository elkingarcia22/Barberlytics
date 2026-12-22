import { useVahoTheme } from "~/vaho/theme";

import { BeamRing } from "./BeamRing";

/**
 * MovingBorderBeam: el borde de «esto es IA» (ola J). Quieto, es un borde con los colores de Clipper;
 * con `active`, una luz lo recorre mientras la IA piensa. Lo lleva la caja del chat.
 */
export interface MovingBorderBeamProps {
  /** El radio del campo que rodea. */
  radius: number;
  /** Corre mientras la IA responde. Mientras se escribe, apagado. */
  active?: boolean;
  /** Milisegundos por vuelta. */
  duration?: number;
  borderWidth?: number;
}

/** El haz ocupa el 30 % del contorno, como en la web. */
const LENGTH = 0.3;

export function MovingBorderBeam({ radius, active = false, duration = 6000, borderWidth = 1.5 }: MovingBorderBeamProps) {
  const { theme } = useVahoTheme();
  return (
    <BeamRing
      testID="moving-border-beam"
      active={active}
      radius={radius}
      borderWidth={borderWidth}
      length={LENGTH}
      duration={duration}
      colorFrom={theme.colors.aiGradientStart}
      colorTo={theme.colors.aiGradientEnd}
    />
  );
}
