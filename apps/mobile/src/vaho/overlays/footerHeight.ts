import * as React from "react";

/** Quien pone el pie dice cuánto mide, para que `ScreenScroll` sepa cuánto tapa. Fuera de una `ScreenScroll` no hace nada. */
export const FooterHeightContext = React.createContext<((height: number) => void) | null>(null);
