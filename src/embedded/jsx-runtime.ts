import type * as React from "react";
import { Fragment, jsx as baseJsx, jsxs as baseJsxs } from "react/jsx-runtime";
import { markClasses, scopeClasses } from "./classScope";

/**
 * El JSX de la librería en el build integrado. Marca cada elemento que dibuja Vaho y le cambia las clases
 * al final, cuando ya están resueltas. Lo que la app anfitriona pasa como hijo lo dibuja su propio JSX, así
 * que un formulario con Bootstrap dentro de un modal de Vaho no se entera.
 */
type Props = Record<string, unknown>;

function scoped(type: React.ElementType, props: Props): Props {
  const isHost = typeof type === "string";
  // Las primitivas de terceros (Radix, framer-motion…) son `forwardRef`: reciben la clase y la ponen ellas.
  const isPrimitive = typeof type === "object" && type !== null && (typeof props.className === "string" || "data-slot" in props);
  const slots = props.classNames;
  if (!isHost && !isPrimitive && !slots) return props;
  const next = { ...props };
  if (isHost || isPrimitive) next.className = markClasses(props.className as string | undefined);
  if (slots && typeof slots === "object") {
    next.classNames = Object.fromEntries(
      Object.entries(slots).map(([slot, value]) => [slot, typeof value === "string" ? scopeClasses(value) : value])
    );
  }
  return next;
}

type Factory = (type: React.ElementType, props: Props, key?: React.Key) => React.ReactElement;

export const jsx: Factory = (type, props, key) => baseJsx(type, scoped(type, props), key);
export const jsxs: Factory = (type, props, key) => baseJsxs(type, scoped(type, props), key);
export { Fragment };
