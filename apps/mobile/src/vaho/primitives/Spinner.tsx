import { ActivityIndicator } from "react-native";

import { useVahoTheme, type ColorName } from "~/vaho/theme";

/** Spinner: el indicador del sistema (UIActivityIndicatorView, el de Material). Solo para acciones. */
export function Spinner({ size = "small", tone = "primaryText", label = "Cargando" }: { size?: "small" | "large"; tone?: ColorName; label?: string }) {
  const { theme } = useVahoTheme();
  return <ActivityIndicator size={size} color={theme.colors[tone]} accessibilityLabel={label} />;
}
