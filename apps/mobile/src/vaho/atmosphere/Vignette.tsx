import { useVahoTheme } from "~/vaho/theme";

import { Backdrop } from "./Backdrop";
import { Glow } from "./Glow";
import { usePlainBackdrop } from "./usePlainBackdrop";

/**
 * Viñeta: los bordes se hunden y el centro respira (ola J). En oscuro es sombra; en claro, un velo del
 * primario. Solo en el inicio de sesión, detrás del formulario.
 */
export function Vignette() {
  const { theme } = useVahoTheme();
  if (usePlainBackdrop()) return null;
  const dark = theme.mode === "dark";
  const color = dark ? "#000" : theme.colors.primary;
  return (
    <Backdrop testID="vignette">
      {/* El óvalo de la web: radios de 120 % × 95 % con centro al 38 % del alto. */}
      <Glow
        x="50%"
        y="38%"
        width="240%"
        height="190%"
        stops={[
          { offset: dark ? 0.52 : 0.6, color, opacity: 0 },
          { offset: 1, color, opacity: dark ? 0.5 : 0.12 },
        ]}
      />
    </Backdrop>
  );
}
