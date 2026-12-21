/**
 * Colores provisionales de la fase 0, copiados a mano de `src/styles/tokens.css` de la web.
 * En la fase 2 este archivo desaparece: el tema sale de `packages/themes` (los mismos
 * `buildTokens` y presets que usa la web). No sumes colores aquí.
 */
export interface ProvisionalPalette {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  brand: string;
  border: string;
}

export const provisionalColors: Readonly<Record<"light" | "dark", ProvisionalPalette>> = {
  light: {
    background: "#f8faff", // --color-bg-app
    surface: "#ffffff", // --color-surface
    text: "#303A47", // --color-text-primary
    textSecondary: "#5C646F", // --color-text-secondary
    brand: "#0C5BEF", // --color-brand
    border: "#D0D2D5", // --color-border
  },
  dark: {
    background: "#0b1220",
    surface: "#111827", // --color-surface-nav
    text: "#f3f5f9",
    textSecondary: "#a4abb6",
    brand: "#4c86f5",
    border: "#2a3343",
  },
};
