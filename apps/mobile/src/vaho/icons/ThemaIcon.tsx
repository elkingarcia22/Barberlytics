import { Platform } from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";

import { IconFallback, iconRegistry } from "@/icons/iconRegistry";
import type { IconName, IconSize, IconTone } from "@/icons/iconTypes";
import { ICON_STROKE_WIDTH } from "@/icons/stroke";

import { ClipperOrb } from "../ai/ClipperOrb";
import { useVahoTheme, type ColorName } from "../theme";

/** Las mismas tallas que en la web (ThemaIcon de `src/icons`). */
export const ICON_PX: Readonly<Record<IconSize, number>> = { xs: 14, sm: 16, md: 24, lg: 32, xl: 40 };

const TONE_COLOR: Readonly<Record<IconTone, ColorName>> = {
  default: "foreground",
  muted: "mutedForeground",
  primary: "primaryText",
  positive: "success",
  negative: "destructive",
  warning: "warning",
  info: "info",
  inverse: "primaryForeground",
};

export interface ThemaIconProps {
  name: IconName;
  size?: IconSize;
  tone?: IconTone;
  /** Un color propio (un token ya resuelto), cuando el tono no alcanza: el icono de un botón. */
  color?: string;
  /** Relleno del mismo color: una estrella puesta. */
  filled?: boolean;
  /** Sin `label` el icono es decorativo y el lector de pantalla lo salta. */
  label?: string;
}

/** Con nombre, se lee; sin él, el lector lo salta. En web, el SVG solo entiende `aria-*`. */
function a11yProps(label: string | undefined) {
  if (Platform.OS === "web") return label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true };
  return label
    ? { accessible: true, accessibilityLabel: label, importantForAccessibility: "yes" as const }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" as const };
}

/**
 * El icono del sistema en la app: el mismo registro concepto → Hugeicons que la web, pintado con
 * react-native-svg. `sparkles` es «la IA»: como en la web, lo dibuja el orbe de Clipper.
 */
export function ThemaIcon({ name, size = "md", tone = "default", color, filled = false, label }: ThemaIconProps) {
  const { theme } = useVahoTheme();
  if (name === "sparkles") return <ClipperOrb bare size={ICON_PX[size]} />;
  const icon = iconRegistry[name] ?? IconFallback;
  const ink = color ?? theme.colors[TONE_COLOR[tone]];
  return (
    <HugeiconsIcon
      icon={icon}
      size={ICON_PX[size]}
      strokeWidth={ICON_STROKE_WIDTH}
      color={ink}
      fill={filled ? ink : "none"}
      {...a11yProps(label)}
    />
  );
}
