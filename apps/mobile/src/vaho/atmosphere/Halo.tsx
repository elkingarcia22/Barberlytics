import type { DimensionValue } from "react-native";

import { useVahoTheme } from "~/vaho/theme";

import { Backdrop } from "./Backdrop";
import { Glow } from "./Glow";
import { usePlainBackdrop } from "./usePlainBackdrop";

/**
 * Halo: un resplandor del primario que se funde en el fondo (ola J). Quieto y sin coste. En una
 * pantalla de trabajo va uno, arriba, con `placement="header"`; lo pone `ModuleScreen`. Se apaga con
 * «Aumentar contraste» o «Reducir transparencia».
 */
export interface HaloProps {
  /** `header` nace del borde de arriba; `free` se coloca con `x`, `y` y `size`. */
  placement?: "header" | "free";
  /** Centro del resplandor, en puntos o porcentaje del padre. */
  x?: DimensionValue;
  y?: DimensionValue;
  /** Ancho y alto de la elipse. */
  size?: { width: DimensionValue; height: DimensionValue };
  /** Opacidad del primario en el centro. Por defecto, 0,06 en claro y 0,1 en oscuro arriba; 0,16 y 0,2 suelto. */
  strength?: number;
}

/** Detrás de la cabecera va más suave: encima hay texto pequeño (`haloContrast.test.ts`). */
export const HALO_STRENGTH = { header: { light: 0.06, dark: 0.1 }, free: { light: 0.16, dark: 0.2 } } as const;
/** La luz se acaba al 70 % del radio, como en la web. */
const EDGE = 0.7;
const HEADER = { x: "50%", y: 0, size: { width: "180%", height: 640 } } as const;

export function Halo({ placement = "free", x = "50%", y = "22%", size = { width: "200%", height: 640 }, strength }: HaloProps) {
  const { theme } = useVahoTheme();
  if (usePlainBackdrop()) return null;
  const alpha = strength ?? HALO_STRENGTH[placement][theme.mode];
  const spot = placement === "header" ? HEADER : { x, y, size };
  const color = theme.colors.primary;
  return (
    <Backdrop testID="halo">
      <Glow
        x={spot.x}
        y={spot.y}
        width={spot.size.width}
        height={spot.size.height}
        stops={[
          { offset: 0, color, opacity: alpha },
          { offset: EDGE, color, opacity: 0 },
        ]}
      />
    </Backdrop>
  );
}
