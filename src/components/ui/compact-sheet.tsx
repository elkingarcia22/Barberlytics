import * as React from "react"

import { closeOnBack } from "@/components/ui/back-button"
import { Button } from "@/components/ui/button"
import { SheetGrip } from "@/components/ui/sheet-grip"
import { useT } from "@/i18n"
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft"
import { XIcon } from "@/icons/glyphs/XIcon"

/**
 * Lo que comparten todas las hojas de la web chica (`docs/movil/REGLAS.md`, regla 5), venga la ventana
 * de un cajón, de un modal, de un globo o de un menú. Se marcan con `data-compact-sheet`:
 *
 * - `step`: una hoja: una tarea aparte. Sube desde abajo. Si se abre sobre otra, la reemplaza: la de debajo se esconde y esta trae «Atrás».
 * - `page`: ocupa la pantalla (el detalle). Es bajar un nivel, así que entra de lado. Una hoja puede salir encima.
 * - `menu`: la hoja de acciones. Dura un toque, así que no esconde lo que tiene debajo.
 *
 * El aspecto está en `src/styles/compact-sheets.css`.
 */
export type CompactSheetKind = "step" | "page" | "menu"

/** Un diálogo centrado como hoja: abajo, a todo el ancho, sube en vez de crecer. */
export const COMPACT_DIALOG_CLASS =
  "flex translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden p-0 data-open:zoom-in-100 data-closed:zoom-out-100 data-open:slide-in-from-bottom data-closed:slide-out-to-bottom data-open:duration-normal"

const members = new Set<HTMLElement>()

const isOpen = (sheet: HTMLElement) => sheet.dataset.state !== "closed"
const openSteps = () => [...members].filter((sheet) => sheet.dataset.compactSheet === "step" && isOpen(sheet))

/** Solo se ve el último paso. */
function syncCovered() {
  const steps = openSteps()
  steps.forEach((sheet, index) => sheet.toggleAttribute("data-covered", index < steps.length - 1))
}

/** Una hoja más baja que esto no tiene dónde poner la pregunta. */
const MIN_CONFIRM_HOST_PX = 280

/**
 * La ventana de encima, si puede hacer ella misma una pregunta («¿Descartar los cambios?») en su pie en vez de
 * abrir otra ventana sobre ella. `null`: no hay ninguna abierta, o la de encima no sirve (un globo, una muy baja).
 */
export function confirmHost(): HTMLElement | null {
  const top = [...members].filter((sheet) => isOpen(sheet) && sheet.dataset.compactSheet !== "menu").at(-1)
  if (!top || (top.dataset.slot !== "sheet-content" && top.dataset.slot !== "dialog-content")) return null
  // Si se desplaza entera, la pregunta se iría con el scroll.
  if (/auto|scroll/.test(getComputedStyle(top).overflowY)) return null
  const height = top.offsetHeight
  return height > 0 && height < MIN_CONFIRM_HOST_PX ? null : top
}

/** Menos que esto es la barra del navegador que aparece o se esconde, no el teclado. */
const MIN_KEYBOARD_PX = 80

/**
 * El teclado no encoge la ventana (ni en iOS ni en Android): tapa lo de abajo. Se mide cuánto tapa y las
 * hojas suben eso, así «Guardar» queda siempre encima del teclado.
 */
function syncKeyboard() {
  const viewport = window.visualViewport
  const root = document.documentElement.style
  // Con el zoom puesto, lo que falta de ventana no es el teclado.
  const hidden = viewport && viewport.scale <= 1.01 ? window.innerHeight - viewport.height - viewport.offsetTop : 0
  if (!viewport || hidden < MIN_KEYBOARD_PX) {
    root.removeProperty("--keyboard-inset")
    root.removeProperty("--visible-height")
    return
  }
  root.setProperty("--keyboard-inset", `${Math.round(hidden)}px`)
  root.setProperty("--visible-height", `${Math.round(viewport.height)}px`)
  const field = document.activeElement
  if (field instanceof HTMLElement && field.closest("[data-compact-sheet]")) field.scrollIntoView({ block: "nearest" })
}

function join(sheet: HTMLElement): () => void {
  if (members.size === 0) {
    window.visualViewport?.addEventListener("resize", syncKeyboard)
    window.visualViewport?.addEventListener("scroll", syncKeyboard)
    syncKeyboard()
  }
  members.add(sheet)
  // Al cerrarse sigue montada mientras sale: la de debajo vuelve desde ya, no al final.
  const observer = new MutationObserver(syncCovered)
  observer.observe(sheet, { attributes: true, attributeFilter: ["data-state"] })
  const releaseBack = closeOnBack(sheet)
  syncCovered()
  return () => {
    observer.disconnect()
    releaseBack()
    members.delete(sheet)
    syncCovered()
    if (members.size > 0) return
    window.visualViewport?.removeEventListener("resize", syncKeyboard)
    window.visualViewport?.removeEventListener("scroll", syncKeyboard)
    document.documentElement.style.removeProperty("--keyboard-inset")
    document.documentElement.style.removeProperty("--visible-height")
  }
}

/**
 * Va dentro de la ventana y la apunta en la pila. `onNested` dice si se abrió desde otra hoja: entonces
 * su cierre es «Atrás» y mide al menos lo mismo, para leerse como el paso siguiente.
 */
export function CompactSheetMember({ onNested }: { onNested?: (nested: boolean) => void }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const notify = React.useRef(onNested)
  React.useLayoutEffect(() => {
    const sheet = ref.current?.closest<HTMLElement>("[data-compact-sheet]")
    if (!sheet) return
    const below = sheet.dataset.compactSheet === "step" ? openSteps().at(-1) : undefined
    if (below) {
      sheet.dataset.nested = ""
      sheet.style.setProperty("--below-height", `${Math.round(below.getBoundingClientRect().height)}px`)
    }
    notify.current?.(Boolean(below))
    return join(sheet)
  }, [])
  return <span ref={ref} hidden />
}

/**
 * En el teléfono, abrir la hoja no levanta el teclado: el foco va a la hoja (el lector lee su
 * título) y no al primer campo. Quien sí lo quiera, pasa su propio `onOpenAutoFocus`.
 */
export function focusSheetNotField(event: Event) {
  event.preventDefault()
  if (event.target instanceof HTMLElement) event.target.focus({ preventScroll: true })
}

/** Cómo se llama la ventana si nadie lo dice: lo que dice el control que la abrió. */
export function labelOfTrigger(trigger: Element | null): string {
  if (!(trigger instanceof HTMLElement)) return ""
  const field = trigger.id ? document.querySelector(`label[for="${CSS.escape(trigger.id)}"]`) : null
  const text = field?.textContent || trigger.getAttribute("aria-label") || trigger.innerText || trigger.textContent || ""
  return text.replace(/\s*\*\s*$/, "").split("\n")[0].trim()
}

/** La cabecera de una hoja que nació como globo: asa, título y cierre. */
export function CompactSheetHeader({ title, nested, onDismiss }: { title: string; nested: boolean; onDismiss: () => void }) {
  const t = useT()
  return (
    <>
      <SheetGrip onDismiss={onDismiss} />
      <div data-slot="sheet-header" className="flex shrink-0 items-center gap-1 px-4 pb-2 pt-5">
        {nested && (
          <Button type="button" variant="ghost" size="icon" className="-ml-2.5" onClick={onDismiss} aria-label={t("common.back")}>
            <ChevronLeft />
          </Button>
        )}
        <p className="min-w-0 flex-1 truncate font-heading text-base font-medium text-text-primary">{title}</p>
        {!nested && (
          <Button type="button" variant="secondary" size="icon-sm" onClick={onDismiss} aria-label={t("common.close")}>
            <XIcon />
          </Button>
        )}
      </div>
    </>
  )
}
