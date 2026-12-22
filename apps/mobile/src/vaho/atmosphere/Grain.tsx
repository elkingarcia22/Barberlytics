import { Image } from "react-native";

import { useVahoTheme } from "~/vaho/theme";

import { Backdrop } from "./Backdrop";
import { usePlainBackdrop } from "./usePlainBackdrop";

/** Un mosaico de ruido de 128 pt, blanco con distinta transparencia: el color lo pone el tema. */
const NOISE = require("../../../assets/images/grain.png");
const OPACITY = { light: 0.06, dark: 0.06 } as const;

/**
 * Grano: una textura de ruido que quita lo plano al fondo del inicio de sesión (ola J). Una imagen en
 * mosaico, sin Skia. Ninguna pantalla de trabajo lo lleva. Se apaga si se pidió más contraste.
 */
export function Grain() {
  const { theme } = useVahoTheme();
  if (usePlainBackdrop()) return null;
  return (
    <Backdrop testID="grain">
      <Image source={NOISE} resizeMode="repeat" tintColor={theme.colors.foreground} style={{ width: "100%", height: "100%", opacity: OPACITY[theme.mode] }} />
    </Backdrop>
  );
}
