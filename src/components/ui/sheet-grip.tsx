import * as React from "react"

/**
 * El asa de la hoja inferior (ola A, `bottom-sheet` en la web chica). Se arrastra hacia abajo para
 * cerrar, como en iOS y Android. El arrastre sale del asa y de la cabecera, no del contenido, para no pelear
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

/** La hoja que se arrastra: un cajón, un modal, un globo o un menú, y también una hoja de escritorio (`side="bottom"`). */
const SHEET_SELECTOR = '[data-compact-sheet], [data-slot="sheet-content"], [data-slot="dialog-content"]'
/** Desde dónde se arrastra: el asa y la cabecera, menos sus botones. */
const HANDLE_SELECTOR = '[data-slot="sheet-grip"], [data-slot="sheet-header"], [data-slot="dialog-header"]'
const CONTROL_SELECTOR = "button, a, input, select, textarea, [role='tab']"

interface Drag {
  pointerId: number
  startY: number
  startTime: number
}

export function SheetGrip({ onDismiss }: { onDismiss: () => void }) {
  const gripRef = React.useRef<HTMLDivElement>(null)
  const dismiss = React.useRef(onDismiss)
  React.useEffect(() => {
    dismiss.current = onDismiss
  }, [onDismiss])

  // Los avisos se escuchan en la hoja y no en el asa: la cabecera también arrastra, y es de quien la pone.
  React.useEffect(() => {
    const sheet = gripRef.current?.closest<HTMLElement>(SHEET_SELECTOR)
    if (!sheet) return
    let drag: Drag | null = null

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element
      const handle = target.closest(HANDLE_SELECTOR)
      if (!handle || !sheet.contains(handle) || target.closest(CONTROL_SELECTOR)) return
      handle.setPointerCapture?.(event.pointerId)
      drag = { pointerId: event.pointerId, startY: event.clientY, startTime: event.timeStamp }
      sheet.style.transition = "none"
    }
    const onPointerMove = (event: PointerEvent) => {
      if (drag?.pointerId !== event.pointerId) return
      // Hacia arriba no se estira: la hoja ya está en su altura.
      sheet.style.transform = `translateY(${Math.max(0, event.clientY - drag.startY)}px)`
    }
    const finish = (event: PointerEvent) => {
      if (drag?.pointerId !== event.pointerId) return
      const offset = event.type === "pointercancel" ? 0 : Math.max(0, event.clientY - drag.startY)
      const elapsed = Math.max(1, event.timeStamp - drag.startTime)
      drag = null
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
      const flick = offset >= MIN_FLICK_DISTANCE_PX && offset / elapsed > DISMISS_VELOCITY
      const closes = offset > DISMISS_DISTANCE_PX || flick
      // Vuelve a su sitio también al cerrar: si hay cambios sin guardar, la ventana pregunta y se queda.
      sheet.style.transition = reduced ? "none" : SNAP_BACK
      sheet.style.transform = ""
      if (closes) dismiss.current()
    }

    sheet.addEventListener("pointerdown", onPointerDown)
    sheet.addEventListener("pointermove", onPointerMove)
    sheet.addEventListener("pointerup", finish)
    sheet.addEventListener("pointercancel", finish)
    return () => {
      sheet.removeEventListener("pointerdown", onPointerDown)
      sheet.removeEventListener("pointermove", onPointerMove)
      sheet.removeEventListener("pointerup", finish)
      sheet.removeEventListener("pointercancel", finish)
    }
  }, [])

  return (
    <div ref={gripRef} data-slot="sheet-grip" aria-hidden className="absolute inset-x-0 top-0 z-raised flex h-6 cursor-grab touch-none items-start justify-center pt-2 active:cursor-grabbing">
      <span className="h-1 w-9 rounded-full bg-border-strong" />
    </div>
  )
}
