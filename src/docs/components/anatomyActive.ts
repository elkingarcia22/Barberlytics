import * as React from "react";

/** La parte encendida de la Anatomía (desde 0), para las piezas que pintan sus números a mano. Null fuera de ella. */
export const AnatomyActiveContext = React.createContext<number | null>(null);

export function useAnatomyActive(): number | null {
  return React.useContext(AnatomyActiveContext);
}
