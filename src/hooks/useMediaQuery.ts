import * as React from "react";

/**
 * Si la ventana cumple una media query (`"(max-width: 767px)"`), y se actualiza al cambiar de tamaño. Para lo que
 * no se puede resolver solo con clases de Tailwind, como pasar otra prop a un componente en el celular.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => undefined;
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query]
  );
  const read = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  return React.useSyncExternalStore(subscribe, read, () => false);
}
