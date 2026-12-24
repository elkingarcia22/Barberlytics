import * as React from "react";

const BASE_FONT_PX = 16;

const readScale = (): number => {
  if (typeof window === "undefined") return 1;
  const size = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize);
  return Number.isFinite(size) && size > 0 ? Math.max(1, size / BASE_FONT_PX) : 1;
};

/**
 * Cuánto agrandó la letra quien usa el navegador: 1 es la normal; 1,3, un 30 % más. Para lo que se mide en px y
 * lleva texto dentro, como el alto de una franja de la agenda.
 */
export function useRootFontScale(): number {
  const [scale, setScale] = React.useState(readScale);
  React.useEffect(() => {
    const update = () => setScale(readScale());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return scale;
}
