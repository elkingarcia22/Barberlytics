import * as React from "react"

/**
 * El movimiento de ir y volver por dentro, en pantalla chica. Una hoja sube desde abajo porque es una tarea aparte;
 * una página de dentro entra de lado porque es seguir en lo mismo, un nivel más abajo, y al volver se deshace el camino.
 */
const PUSH: KeyframeAnimationOptions = { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }

export type InnerDirection = "forward" | "back"

const prefersLessMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

/** `forward` entra desde la derecha; `back`, desde la izquierda. Con menos movimiento, solo se funde. */
export function slideInnerPage(element: HTMLElement | null, direction: InnerDirection, distance = "100%"): void {
  if (!element || typeof element.animate !== "function") return
  if (prefersLessMotion()) {
    element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 })
    return
  }
  const from = direction === "forward" ? distance : `-${distance}`
  element.animate([{ opacity: 0.4, transform: `translate3d(${from}, 0, 0)` }, { opacity: 1, transform: "none" }], PUSH)
}

/** El camino recorrido: volver a una página por la que ya se pasó es retroceder hasta ella. */
export function nextTrail(trail: readonly string[], page: string | null): readonly string[] {
  if (page === null) return []
  const known = trail.indexOf(page)
  return known === -1 ? [...trail, page] : trail.slice(0, known + 1)
}

/**
 * Va dentro de la ventana. `page` es el nombre de la página de dentro abierta (`null`, la primera) y `body` lo que se
 * desplaza: entra de lado, empieza arriba y, al volver, queda a la altura en que se dejó.
 */
export function InnerPageMotion({ page, body }: { page: string | null; body: React.RefObject<HTMLElement | null> }): null {
  const trail = React.useRef<readonly string[]>([])
  const heights = React.useRef<number[]>([0])
  // Una ventana que se abre ya en una página de dentro solo sube: de lado se mueve lo que cambia después.
  const settled = React.useRef(false)

  React.useEffect(() => {
    const element = body.current
    const frame = window.requestAnimationFrame(() => {
      settled.current = true
    })
    const remember = () => {
      if (element) heights.current[trail.current.length] = element.scrollTop
    }
    element?.addEventListener("scroll", remember, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      element?.removeEventListener("scroll", remember)
    }
  }, [body])

  React.useLayoutEffect(() => {
    const before = trail.current.length
    trail.current = nextTrail(trail.current, page)
    const depth = trail.current.length
    if (depth === before) return
    const element = body.current
    element?.scrollTo?.({ top: depth > before ? 0 : (heights.current[depth] ?? 0), behavior: "instant" })
    if (settled.current) slideInnerPage(element, depth > before ? "forward" : "back")
  }, [page, body])

  return null
}
