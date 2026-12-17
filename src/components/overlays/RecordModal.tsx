import * as React from "react"
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useT } from "@/i18n"
import { Button } from "@/components/ui/button"
import { ModalShell } from "./ModalShell"

export interface RecordModalProps {
  /** Los registros en el orden en que se ven en la lista (con sus filtros y su orden): las flechas los recorren. */
  ids: readonly string[]
  /** El registro abierto, o `null` con el modal cerrado. */
  openId: string | null
  /** Abre otro registro (flechas, ← →) o cierra con `null`. Guárdalo en la URL para poder compartir el enlace. */
  onOpenChange: (id: string | null) => void
  /** Nombre del registro abierto. Mientras carga, algo como «Cargando…». */
  title: string
  /** Antes del título: el avatar de la persona o el icono del registro. */
  titleLeading?: React.ReactNode
  /** Una línea bajo el título: contacto, sede, estado. */
  description?: string
  /**
   * Las acciones del registro en la cabecera, a la izquierda de las flechas (botones sueltos: la cabecera los separa). Si la pantalla usa la barra flotante,
   * no las pases aquí: pon una `ShellRailSlot` dentro del cuerpo y se ancla abajo del modal.
   */
  actions?: React.ReactNode
  /** Texto accesible de las flechas: «Cliente anterior», «Cliente siguiente». Por defecto, «Anterior» y «Siguiente». */
  prevLabel?: string
  nextLabel?: string
  /** El cuerpo: la ficha completa del registro. */
  children: React.ReactNode
  className?: string
}

/** Si la tecla se escribió en un campo o en un menú: entonces las flechas mueven el cursor, no el registro. */
const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
    target.closest("[role='combobox'], [role='listbox'], [role='menu']") !== null)

/**
 * La ficha completa de un registro en un modal a pantalla completa, sobre su lista: se abre al hacer clic en una fila y
 * se pasa al anterior o al siguiente con las flechas de la cabecera o con ← → del teclado, sin volver a la lista.
 * Encima de `ModalShell size="full"`: cabecera fija (avatar, nombre, acciones, «3 de 40», X) y cuerpo con scroll.
 */
export function RecordModal({ ids, openId, onOpenChange, title, titleLeading, description, actions, prevLabel, nextLabel, children, className }: RecordModalProps) {
  const t = useT()
  const index = openId === null ? -1 : ids.indexOf(openId)
  const prevId = index > 0 ? ids[index - 1] : null
  const nextId = index >= 0 && index < ids.length - 1 ? ids[index + 1] : null

  React.useEffect(() => {
    if (openId === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return
      if (event.key === "ArrowLeft" && prevId) onOpenChange(prevId)
      if (event.key === "ArrowRight" && nextId) onOpenChange(nextId)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openId, prevId, nextId, onOpenChange])

  return (
    <ModalShell
      size="full"
      open={openId !== null}
      onOpenChange={(open) => !open && onOpenChange(null)}
      title={title}
      titleLeading={titleLeading}
      description={description}
      className={className}
      headerActions={
        <>
          {actions}
          {index >= 0 && (
            <div className="flex items-center gap-1 md:border-l md:border-border md:pl-3" data-slot="record-modal-nav" data-testid="record-modal-nav">
              <Button variant="outline" size="icon-sm" disabled={!prevId} onClick={() => prevId && onOpenChange(prevId)} aria-label={prevLabel ?? t("common.previous")}>
                <ChevronLeft />
              </Button>
              <span className="min-w-16 text-center text-xs tabular-nums text-text-muted" aria-live="polite">
                {index + 1} {t("common.of")} {ids.length}
              </span>
              <Button variant="outline" size="icon-sm" disabled={!nextId} onClick={() => nextId && onOpenChange(nextId)} aria-label={nextLabel ?? t("common.next")}>
                <ChevronRight />
              </Button>
            </div>
          )}
        </>
      }
    >
      {children}
    </ModalShell>
  )
}
