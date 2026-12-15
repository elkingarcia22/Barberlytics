import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { iconRegistry, IconFallback } from "./iconRegistry";
import { ICON_STROKE_WIDTH } from "./ThemaIcon";
import type { IconName } from "./iconTypes";

/** Lo que piden los sitios que reciben un icono como componente (`<item.icon className strokeWidth />`). */
export interface IconComponentProps {
  className?: string;
  strokeWidth?: number;
}

export type IconComponent = React.ComponentType<IconComponentProps>;

const cache = new Map<IconName, IconComponent>();

/**
 * Un icono del registro como componente, para las piezas que reciben el icono en vez de un nombre
 * —el menú lateral, el rail— y lo pintan con su propio tamaño y grosor. Siempre el mismo componente
 * por nombre, así React no lo desmonta en cada render.
 */
export function iconComponent(name: IconName): IconComponent {
  const cached = cache.get(name);
  if (cached) return cached;
  const data = iconRegistry[name] ?? IconFallback;
  const Component: IconComponent = ({ className, strokeWidth = ICON_STROKE_WIDTH }) => (
    <HugeiconsIcon icon={data} className={className} strokeWidth={strokeWidth} aria-hidden />
  );
  Component.displayName = `Icon(${name})`;
  cache.set(name, Component);
  return Component;
}
