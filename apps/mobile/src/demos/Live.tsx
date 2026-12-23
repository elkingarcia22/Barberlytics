import * as React from "react";

interface LiveProps<T> {
  /** Con qué valor abre la muestra. */
  start: T;
  children: (value: T, setValue: (next: T) => void) => React.ReactElement;
}

/**
 * Una muestra que responde: abre en el valor que se quiere enseñar y cambia al tocarla. Todo control de una escena
 * que no esté deshabilitado va así, nunca con un `onChange` vacío. No sale en el código que copia la ficha.
 */
export function Live<T>({ start, children }: LiveProps<T>) {
  const [value, setValue] = React.useState<T>(start);
  return children(value, (next) => setValue(() => next));
}
