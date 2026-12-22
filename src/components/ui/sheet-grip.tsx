import * as React from "react"

/**
 * El asa de la hoja inferior (ola A, `bottom-sheet` en la web chica). Se arrastra hacia abajo para
 * cerrar, como en iOS y Android. El arrastre sale solo del asa y no del contenido, para no pelear
 * con el scroll de un formulario largo; quien no puede arrastrar tiene el botón «Cerrar». Para
 * el lector de pantalla no existe: el cierre de verdad es ese botón.
 */

/** Cuánto hay que bajar la hoja para que se cierre al soltar. */
const DISMISS_DISTANCE_PX = 96
/** O lo rápido: un tirón corto también cierra (px por ms)… */
const DISMISS_VELOCITY = 0.6
/** …si baja al menos esto: un temblor del dedo al tocar el asa no la cierra. */
const MIN_FLICK_DISTANCE_PX = 32
const SNAP_BACK = "transform var(--duration-normal, 240ms) var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1))"

/** La hoja que se arrastra: un cajón (`Sheet`) o un modal que en pantalla chica es hoja (`Dialog`). */
const SHEET_SELECTOR = '[data-slot="sheet-content"], [data-slot="dialog-content"]'

interface Drag {
  pointerId: number
  startY: number
  startTime: number
  sheet: HTMLElement
}

export function SheetGrip({ onDismiss }: { onDismiss: () => void }) {
  const drag = React.useRef<Drag | null>(null)

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const sheet = event.currentTarget.closest<HTMLElement>(SHEET_SELECTOR)
    if (!sheet) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointerId: event.pointerId, startY: event.clientY, startTime: event.timeStamp, sheet }
    sheet.style.transition = "none"
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    // Hacia arriba no se estira: la hoja ya está en su altura.
    const offset = Math.max(0, event.clientY - current.startY)
    current.sheet.style.transform = `translateY(${offset}px)`
  }

  const finish = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    drag.current = null
    const offset = Math.max(0, event.clientY - current.startY)
    const elapsed = Math.max(1, event.timeStamp - current.startTime)
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
    const flick = offset >= MIN_FLICK_DISTANCE_PX && offset / elapsed > DISMISS_VELOCITY
    if (offset > DISMISS_DISTANCE_PX || flick) {
      current.sheet.style.transition = ""
      current.sheet.style.transform = ""
      onDismiss()
      return
    }
    current.sheet.style.transition = reduced ? "none" : SNAP_BACK
    current.sheet.style.transform = ""
  }

  return (
    <div
      data-slot="sheet-grip"
      aria-hidden
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      className="absolute inset-x-0 top-0 z-10 flex h-6 cursor-grab touch-none items-start justify-center pt-2 active:cursor-grabbing"
    >
      <span className="h-1 w-9 rounded-full bg-border-strong" />
    </div>
  )
}
