import * as React from "react";
import { vahoSvg } from "./components/vahoLogoSvg";
import { useThemePalette } from "./pages/dos/useThemePalette";

export const DOCS_TAB_TITLE = "Vaho — Sistema de diseño";

/**
 * La pestaña del navegador mientras se está en la doc: el nombre y la V de Vaho, con los colores del
 * tema. `index.html` es el mismo para la aplicación, así que al salir se devuelve lo que había.
 */
export function useDocsTab(): void {
  const { brandFrom, brandVia, brandTo } = useThemePalette();

  React.useEffect(() => {
    const previous = document.title;
    document.title = DOCS_TAB_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  React.useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) return;
    const previous = icon.href;
    icon.href = `data:image/svg+xml,${encodeURIComponent(vahoSvg({ from: brandFrom, via: brandVia, to: brandTo }))}`;
    return () => {
      icon.href = previous;
    };
  }, [brandFrom, brandVia, brandTo]);
}
