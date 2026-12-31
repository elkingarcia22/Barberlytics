import * as React from "react"
import { useT } from "@/i18n";
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { confirmHost } from "@/components/ui/compact-sheet"
import { Input } from "@/components/ui/input"
import { Loader2 } from "@/icons/glyphs/Loader2";

export interface ConfirmDialogProps {
  /** Controlled open state */
  open?: boolean
  /** Event handler for open state changes */
  onOpenChange?: (open: boolean) => void
  /** The element that triggers the dialog */
  trigger?: React.ReactNode
  /** Main title of the confirmation */
  title: string
  /** Brief description or warning */
  description?: string
  /** Label for the confirmation button */
  confirmLabel?: string
  /** Label for the cancellation button */
  cancelLabel?: string
  /** Visual style variant */
  variant?: "default" | "warning" | "destructive"
  /** When set, the confirm button stays disabled until the reader types this
   * text back exactly — the extra friction a truly irreversible action (like
   * deleting a named record) needs, that a plain "¿Estás seguro?" doesn't. */
  confirmationText?: string
  /** Callback when confirmed */
  onConfirm?: () => void
  /** Callback when cancelled */
  onCancel?: () => void
  /** Whether the confirm action is loading */
  loading?: boolean
  /** Whether the dialog is disabled */
  disabled?: boolean
  /** Custom classes for the dialog content */
  className?: string
  /** Label for an optional third button, rendered between cancel and confirm
   *  — e.g. a destructive "Salir sin guardar" alongside a primary "Guardar y
   *  salir" `confirmLabel`. Omit for the plain two-button dialog. */
  secondaryLabel?: string
  /** Visual style for the secondary button. Defaults to "outline". */
  secondaryVariant?: "default" | "destructive" | "outline"
  /** Callback for the secondary button. Required when `secondaryLabel` is set. */
  onSecondary?: () => void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  variant = "default",
  confirmationText,
  onConfirm,
  onCancel,
  loading = false,
  disabled = false,
  className,
  secondaryLabel,
  secondaryVariant = "outline",
  onSecondary,
}: ConfirmDialogProps) {
  const t = useT();
  const confirmLabel = confirmLabelProp ?? t("common.confirm");
  const cancelLabel = cancelLabelProp ?? t("common.cancel");
  // Map variant to button variant
  const actionVariant = variant === "destructive" ? "destructive" : "default"

  // For now, warning and default use the same button variant but could be extended

  const [typedConfirmation, setTypedConfirmation] = React.useState("")
  const confirmationInputRef = React.useRef<HTMLInputElement>(null)

  // The typed text is a one-time gate for this open — leaving it behind for
  // the next confirmation (of a different record, most of the time) would
  // either pre-arm an unrelated delete or block one that no longer applies.
  const [wasOpen, setWasOpen] = React.useState(open)
  // En el teléfono, si se pregunta desde una hoja, la pregunta sale en el pie de esa hoja y no como otra ventana
  // encima. Se decide al abrirse: después manda la hoja que la hizo.
  const [host, setHost] = React.useState(() => (open ? confirmHost() : null))
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) setHost(confirmHost())
    else setTypedConfirmation("")
  }

  const typedConfirmationMismatch = Boolean(confirmationText) && typedConfirmation !== confirmationText
  
  /**
   * PATRÓN Thema: Cierre manual tras éxito
   * 
   * Debido al uso de e.preventDefault() en la acción de confirmación para soportar
   * procesos asíncronos (loading), el diálogo NO se cerrará automáticamente si el
   * componente se usa de forma controlada.
   * 
   * El consumidor debe establecer open={false} una vez que la operación
   * asíncrona haya finalizado exitosamente.
   */
  
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (next) setHost(confirmHost())
        onOpenChange?.(next)
      }}
    >
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent
        className={className}
        within={host}
        aria-describedby={undefined}
        // Radix focuses the dialog surface itself on open, which wins over
        // the input's own `autoFocus` — so redirect that focus explicitly
        // when there's a confirmation field, straight to where typing starts.
        onOpenAutoFocus={
          confirmationText
            ? (event) => {
                event.preventDefault()
                confirmationInputRef.current?.focus()
              }
            : undefined
        }
      >
        <AlertDialogHeader>
          <AlertDialogTitle className={cn(
            variant === "destructive" && "text-destructive"
          )}>
            {title}
          </AlertDialogTitle>
          {description && (
            <AlertDialogDescription>
              {description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>

        {confirmationText && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm-dialog-typed-confirmation" className="text-sm text-muted-foreground">
              {t("dialog.typeToConfirmBefore")} <span className="font-semibold text-foreground">{confirmationText}</span> {t("dialog.typeToConfirmAfter")}
            </label>
            <Input
              ref={confirmationInputRef}
              id="confirm-dialog-typed-confirmation"
              value={typedConfirmation}
              onChange={(e) => setTypedConfirmation(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !typedConfirmationMismatch && !loading && !disabled) {
                  onConfirm?.()
                }
              }}
              // No placeholder: the label right above already spells out
              // the exact text, so echoing it here would read as if it were
              // already typed — indistinguishable from what the person is
              // about to enter themselves.
              autoComplete="off"
            />
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={onCancel}
            disabled={loading || disabled}
          >
            {cancelLabel}
          </AlertDialogCancel>
          {secondaryLabel && (
            <AlertDialogAction
              variant={secondaryVariant}
              onClick={(e) => {
                if (onSecondary) {
                  e.preventDefault()
                  onSecondary()
                }
              }}
              disabled={loading || disabled}
            >
              {secondaryLabel}
            </AlertDialogAction>
          )}
          <AlertDialogAction
            variant={actionVariant}
            onClick={(e) => {
              if (onConfirm) {
                e.preventDefault()
                onConfirm()
              }
            }}
            disabled={loading || disabled || typedConfirmationMismatch}
            className="min-w-[100px]"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {confirmLabel}
              </>
            ) : (
              confirmLabel
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
