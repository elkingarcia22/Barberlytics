import * as React from "react";
import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from "@hugeicons/react";
import { ICON_STROKE_WIDTH } from "../stroke";

/** Lo que acepta un glifo: lo de un `<svg>` más `size`, `strokeWidth` y `absoluteStrokeWidth`. */
export type GlyphProps = Omit<HugeiconsIconProps, "icon" | "altIcon" | "showAlt">;

/** Un glifo como componente, para las props que reciben el icono (`icon: GlyphIcon`). */
export type GlyphIcon = React.ForwardRefExoticComponent<GlyphProps & React.RefAttributes<SVGSVGElement>>;

/**
 * Un icono de Hugeicons con la API de componente que usaba lucide (`className`, `size`, `strokeWidth`,
 * `color`, `ref`) y el trazo del sistema. Decorativo salvo que traiga nombre propio, como lucide.
 */
export function glyph(icon: IconSvgElement, name: string): GlyphIcon {
  const Glyph = React.forwardRef<SVGSVGElement, GlyphProps>(({ strokeWidth = ICON_STROKE_WIDTH, ...props }, ref) =>
    React.createElement(HugeiconsIcon, {
      ref,
      icon,
      strokeWidth,
      "aria-hidden": props["aria-label"] || props["aria-labelledby"] ? undefined : true,
      ...props,
    })
  );
  Glyph.displayName = name;
  return Glyph;
}
