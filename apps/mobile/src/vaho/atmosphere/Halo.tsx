import type { DimensionValue } from "react-native";

import { useVahoTheme } from "~/vaho/theme";

import { Backdrop } from "./Backdrop";
import { Glow } from "./Glow";
import { HALO_STRENGTH } from "./haloStrength";
import { HeaderGlow } from "./HeaderGlow";
import { usePlainBackdrop } from "./usePlainBackdrop";

/**
 * Halo: un resplandor del primario que se funde en el fondo (ola J). Quieto y sin coste. En una
 * pantalla de trabajo va uno, arriba, con `placement="header"`; lo pone `ModuleScreen`. Se apaga con
 * «Aumentar contraste» o «Reducir transparencia».
 */
export interface HaloProps {
  /** `header` sigue la cabecera, que toma su primer tono con `useHeaderGlowColor`; `free` se coloca con `x`, `y` y `size`. */
  placement?: "header" | "free";
  /** Centro del resplandor, en puntos o porcentaje del padre. */
  x?: DimensionValue;
  y?: DimensionValue;
  /** Ancho y alto de la elipse. */
  size?: { width: DimensionValue; height: DimensionValue };
  /** Opacidad del primario en el centro. Por defecto, 0,06 en claro y 0,1 en oscuro arriba; 0,16 y 0,2 suelto. */
  strength?: number;
}

/** La luz se acaba al 70 % del radio, como en la web. */
const EDGE = 0.7;

export function Halo({ placement = "free", x = "50%", y = "22%", size = { width: "200%", height: 640 }, strength }: HaloProps) {
  const { theme } = useVahoTheme();
  if (usePlainBackdrop()) return null;
  const alpha = strength ?? HALO_STRENGTH[placement][theme.mode];
  const color = theme.colors.primary;
  if (placement === "header") {
    return (
      <Backdrop testID="halo" overflow>
        <HeaderGlow color={color} strength={alpha} />
      </Backdrop>
    );
  }
  return (
    <Backdrop testID="halo">
      <Glow
        x={x}
        y={y}
        width={size.width}
        height={size.height}
        stops={[
          { offset: 0, color, opacity: alpha },
          { offset: EDGE, color, opacity: 0 },
        ]}
      />
    </Backdrop>
  );
}
