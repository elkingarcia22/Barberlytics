import * as React from "react"

/** Lo que cambia del `<html>` cuando cambia el tema: el modo (clase), el preset (`data-theme`) y sus variables (estilo). */
const WATCHED = ["class", "style", "data-theme"]

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: WATCHED })
  return () => observer.disconnect()
}

function snapshot(): string {
  const root = document.documentElement
  return `${root.className}|${root.dataset.theme ?? ""}|${root.style.getPropertyValue("--color-brand")}|${root.style.getPropertyValue("--color-surface")}`
}

/**
 * Una llave que cambia cada vez que cambia el tema (preset, colores propios o modo claro/oscuro). Los gráficos pintan en
 * canvas con colores ya resueltos, así que lo que lee `getChartTheme()` debe volver a leerse cuando esta llave cambia:
 * úsala en las dependencias de su `useMemo`.
 */
export function useThemeKey(): string {
  return React.useSyncExternalStore(subscribe, snapshot, () => "")
}
