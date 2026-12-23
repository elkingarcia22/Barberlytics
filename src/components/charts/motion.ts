import * as React from "react"

/** Lo que tarda una gráfica en entrar y en pasar de un dato a otro, en ms. */
const ENTER_MS = 600
const UPDATE_MS = 400
/** La curva de salida del sistema (`--ease-out-expo`): la Web Animations API no lee variables CSS. */
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)"

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)

/** El movimiento de ECharts, que por su cuenta no mira «reducir movimiento». Lo que diga la gráfica va por encima. */
export function chartMotion() {
  return {
    animation: !prefersReducedMotion(),
    animationDuration: ENTER_MS,
    animationDurationUpdate: UPDATE_MS,
    animationEasing: "cubicOut",
    animationEasingUpdate: "cubicOut",
  } as const
}

/**
 * Dibuja los arcos de un anillo al entrar: cada `[data-arc]` crece desde donde empieza hasta lo que mide. Es una
 * animación aparte, así que el arco conserva sus transiciones para los cambios que vengan después.
 */
export function useArcEntrance<T extends Element>(): React.RefObject<T | null> {
  const ref = React.useRef<T>(null)
  React.useLayoutEffect(() => {
    if (!ref.current || prefersReducedMotion()) return
    const running = Array.from(ref.current.querySelectorAll("[data-arc]")).flatMap((arc) => {
      // jsdom no la trae.
      if (typeof arc.animate !== "function") return []
      const to = getComputedStyle(arc).strokeDasharray
      const full = to.split(/[\s,]+/).reduce((sum, part) => sum + (Number.parseFloat(part) || 0), 0)
      return [arc.animate([{ strokeDasharray: `0px, ${full}px` }, { strokeDasharray: to }], { duration: ENTER_MS, easing: EASE_OUT, fill: "backwards" })]
    })
    return () => running.forEach((animation) => animation.cancel())
  }, [])
  return ref
}
