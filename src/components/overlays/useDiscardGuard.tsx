import * as React from "react"
import { useT } from "@/i18n"
import { ConfirmDialog } from "./ConfirmDialog"

/**
 * En el teléfono una hoja se cierra con el dedo, y un dedo se va: si hay algo escrito, antes de perderlo
 * pregunta. `guard` envuelve el `onOpenChange` de la ventana y `dialog` se pinta a su lado.
 */
export function useDiscardGuard(active: boolean, onOpenChange: ((open: boolean) => void) | undefined, blocked = false): { guard: (open: boolean) => void; dialog: React.ReactNode } {
  const t = useT()
  const [asking, setAsking] = React.useState(false)
  const guard = (open: boolean) => {
    // Se está guardando: ni deslizar, ni tocar fuera, ni «atrás» la cierran.
    if (!open && blocked) return
    if (!open && active) return setAsking(true)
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
  return { guard, dialog }
}
