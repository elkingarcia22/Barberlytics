import * as React from "react"
import { useT } from "@/i18n"
import { ConfirmDialog } from "./ConfirmDialog"

/**
 * En el teléfono una hoja se cierra con el dedo, y un dedo se va: si hay algo escrito, antes de perderlo
 * pregunta en su propio pie, sin abrir otra ventana (`ConfirmDialog`). `guard` envuelve el `onOpenChange` de la ventana y `dialog` se pinta a su lado.
 */
export function useDiscardGuard(active: boolean, onOpenChange: ((open: boolean) => void) | undefined, blocked = false): { guard: (open: boolean) => void; dialog: React.ReactNode; asking: boolean } {
  const t = useT()
  const [asking, setAsking] = React.useState(false)
  const guard = (open: boolean) => {
    // Se está guardando: ni deslizar, ni tocar fuera, ni «atrás» la cierran.
    if (!open && blocked) return
    // Con la pregunta ya abierta, el cierre es suyo: en un equipo lento, un segundo «atrás» le llega al formulario
    // antes de que la pregunta empiece a escuchar. Se responde a la pregunta y no se pierde lo escrito.
    if (!open && active) return setAsking((isAsking) => !isAsking)
    onOpenChange?.(open)
  }
  const dialog = (
    <ConfirmDialog
      open={asking && active}
      onOpenChange={setAsking}
      variant="destructive"
      title={t("overlays.discard.title")}
      description={t("overlays.discard.body")}
      confirmLabel={t("overlays.discard.confirm")}
      cancelLabel={t("overlays.discard.keep")}
      onConfirm={() => {
        setAsking(false)
        onOpenChange?.(false)
      }}
    />
  )
  return { guard, dialog, asking: asking && active }
}
