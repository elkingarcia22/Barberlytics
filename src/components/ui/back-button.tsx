import * as React from "react"

/**
 * El «atrás» del teléfono cierra la ventana de encima en vez de sacar a la persona de la pantalla.
 *
 * No toca el historial: el navegador avisa por `CloseWatcher` (Chrome y Samsung 126, Firefox 149, Safari 27.3).
 * Meter una entrada falsa en el historial chocaría con el enrutador y con los cajones que viven en la URL.
 * Donde no existe, «atrás» hace lo de siempre.
 */
interface CloseWatcherLike extends EventTarget {
  destroy: () => void
}
type CloseWatcherClass = new () => CloseWatcherLike

/** Cierra la ventana de encima igual que la tecla Escape: con su pregunta de descartar y su «se está guardando». */
export function dismissTopLayer() {
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
}

/** Sin un toque en medio, el navegador junta varias ventanas en un mismo aviso: un «atrás» cierra solo la de encima. */
let isGroupAnswered = false
function answerGroup() {
  if (isGroupAnswered) return
  isGroupAnswered = true
  window.setTimeout(() => {
    isGroupAnswered = false
  })
  dismissTopLayer()
}

/** Mientras `layer` siga abierta, «atrás» es suyo. Devuelve cómo soltarlo. */
export function closeOnBack(layer: HTMLElement): () => void {
  const Watcher = (window as { CloseWatcher?: CloseWatcherClass }).CloseWatcher
  if (!Watcher) return () => {}

  let watcher: CloseWatcherLike | null = null
  const isOpen = () => layer.isConnected && layer.dataset.state !== "closed"

  const release = () => {
    watcher?.destroy()
    watcher = null
  }
  const watch = () => {
    if (watcher || !isOpen()) return
    const current = new Watcher()
    watcher = current
    // Quien cierra es la ventana, no el navegador: si pregunta o está guardando, sigue abierta y sigue atenta.
    current.addEventListener("cancel", (event) => {
      if (!event.cancelable) return
      event.preventDefault()
      dismissTopLayer()
    })
    // El navegador no deja frenar dos «atrás» seguidos sin un toque en medio: se vuelve a poner si hace falta.
    current.addEventListener("close", () => {
      if (watcher !== current) return
      watcher = null
      answerGroup()
      window.setTimeout(watch)
    })
  }

  // Al cerrarse sigue montada mientras sale: «atrás» ya no es suyo.
  const observer = new MutationObserver(() => (isOpen() ? watch() : release()))
  observer.observe(layer, { attributes: true, attributeFilter: ["data-state"] })
  watch()
  return () => {
    observer.disconnect()
    release()
  }
}

/** Para las ventanas que no son una hoja (una alerta, un visor): va dentro. Las hojas ya lo traen. */
export function BackCloses() {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    const layer = ref.current?.closest<HTMLElement>("[data-state]")
    return layer ? closeOnBack(layer) : undefined
  }, [])
  return <span ref={ref} hidden />
}
