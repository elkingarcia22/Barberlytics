import * as React from "react";

/**
 * Lo último que se pintó, para leerlo desde un temporizador, un gesto o un aviso que se registró antes.
 * Escribir la ref mientras se pinta deja la pieza fuera del React Compiler; aquí se escribe al terminar.
 */
export function useLatest<T>(value: T): React.RefObject<T> {
  const latestRef = React.useRef(value);
  React.useLayoutEffect(() => {
    latestRef.current = value;
  }, [value]);
  return latestRef;
}
