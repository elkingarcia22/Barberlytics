import * as React from "react"

/** Lo que cambia del `<html>` cuando cambia el tema: el modo (clase), el preset (`data-theme`) y sus variables (estilo). */
const WATCHED = ["class", "style", "data-theme"]

/** Variables que los gráficos leen ya resueltas y que pueden cambiar sin que cambien el modo ni el preset. */
const WATCHED_TOKENS = ["--color-brand", "--color-surface", "--font-body"]

/**
 * Cuántas fuentes han terminado de descargarse. El canvas no se repinta solo cuando llega una fuente (el HTML sí): si el
 * gráfico se dibujó antes, se queda con la letra de reserva hasta que esta cuenta cambie la llave.
 */
let loadedFonts = 0

function countLoadedFonts(): number {
  return Array.from(document.fonts).filter((face) => face.status === "loaded").length
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: WATCHED })

  const onFontsLoaded = () => {
    loadedFonts = countLoadedFonts()
    onChange()
  }
  // jsdom no implementa `document.fonts`.
  const fonts = document.fonts as FontFaceSet | undefined
  fonts?.addEventListener("loadingdone", onFontsLoaded)

  return () => {
    observer.disconnect()
    fonts?.removeEventListener("loadingdone", onFontsLoaded)
  }
}

function snapshot(): string {
  const root = document.documentElement
  const tokens = WATCHED_TOKENS.map((name) => root.style.getPropertyValue(name))
  return [root.className, root.dataset.theme ?? "", ...tokens, loadedFonts].join("|")
}

/**
 * Una llave que cambia cada vez que cambia el tema (preset, colores propios, tipografía o modo claro/oscuro) o termina de
 * cargar una fuente. Los gráficos pintan en canvas con valores ya resueltos, así que lo que lee `getChartTheme()` debe
 * volver a leerse cuando esta llave cambia: úsala en las dependencias de su `useMemo`.
 */
export function useThemeKey(): string {
  return React.useSyncExternalStore(subscribe, snapshot, () => "")
}
