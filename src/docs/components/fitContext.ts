import * as React from "react";

/**
 * Verdadero dentro de un FitToBox: la caja ya encoge la pieza para que quepa, así que una
 * miniatura (`Mini`) se pinta a tamaño real en vez de encogerse ella también y quedar diminuta.
 */
export const FitContext = React.createContext(false);

export function useInsideFit(): boolean {
  return React.useContext(FitContext);
}
