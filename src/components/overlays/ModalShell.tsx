import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { COMPACT_DIALOG_CLASS, CompactSheetMember, focusSheetNotField } from "@/components/ui/compact-sheet"
import { SheetGrip } from "@/components/ui/sheet-grip"
import { useT } from "@/i18n"
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft"
import { useCompactViewport } from "@/lib/viewport"
import { X } from "@/icons/glyphs/X";
import { useDiscardGuard } from "./useDiscardGuard"
import { ShellRailSlotProvider } from "@/components/app-shell/shellRailSlot"

export interface ModalShellProps {
  /** Controlled open state */
  open?: boolean
  /** Event handler for open state changes */
  onOpenChange?: (open: boolean) => void
  /** The element that triggers the modal */
  trigger?: React.ReactNode
  /** Main title of the modal */
  title?: string
  /** Algo antes del título, como el avatar de la persona de una ficha. */
  titleLeading?: React.ReactNode
  /** Brief description or subtitle */
  description?: string
  /** Modal body content */
  children?: React.ReactNode
  /** Custom footer content (replaces actions) */
  footer?: React.ReactNode
  /** Action buttons (usually Primary and Cancel) */
  actions?: React.ReactNode
  /** Enterprise size variants. `full` ocupa casi toda la ventana: cabecera fija y cuerpo con su propio scroll. */
  size?: "sm" | "md" | "lg" | "xl" | "full"
  /** Controles a la derecha del título (p. ej. anterior / siguiente). Solo se pintan si hay título. */
  headerActions?: React.ReactNode
  /** Custom classes for the dialog content */
  className?: string
  /** Whether to show the close button (default: true) */
  showCloseButton?: boolean
  /**
   * Solo en `full`: quién hace scroll. `body` (por defecto), todo el cuerpo; `content`, el cuerpo queda fijo a la altura
   * del modal y el contenido reparte su propio scroll (p. ej. pestañas y lista fijas, solo el detalle se desplaza).
   */
  scroll?: "body" | "content"
  /** En pantalla chica, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. */
  compactCancelLabel?: string
  /** El cierre no responde: se está guardando. */
  closeDisabled?: boolean
  /** Hay algo escrito sin guardar: en pantalla chica, deslizar, tocar fuera o cancelar pregunta antes de cerrar. */
  confirmDiscard?: boolean
}

const sizeClasses = {
  sm: "sm:max-w-sm", // 384px
  md: "sm:max-w-md", // 448px
  lg: "sm:max-w-lg", // 512px
  xl: "sm:max-w-xl", // 576px
  // Casi a pantalla completa, con aire alrededor; el cuerpo hace scroll y la cabecera se queda.
  full: "flex h-[calc(100dvh-1.5rem)] max-h-none max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[calc(100%-3rem)]",
}

export function ModalShell({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  actions,
  size = "md",
  className,
  showCloseButton = true,
  headerActions,
  titleLeading,
  scroll = "body",
  compactCancelLabel,
  closeDisabled = false,
  confirmDiscard = false,
}: ModalShellProps) {
  const t = useT()
  const isFull = size === "full"
  // Por debajo de 1024 px el modal centrado es una hoja «fit» pegada abajo, con asa (ola A): Apple
  // no quiere diálogos centrados en anchos compactos. `full` es una pantalla con «Volver».
  const compact = useCompactViewport()
  const compactSheet = compact && !isFull
  const [nested, setNested] = React.useState(false)
  const { guard, dialog } = useDiscardGuard(compact && confirmDiscard, onOpenChange, compact && closeDisabled)
  const gripCloseRef = React.useRef<HTMLButtonElement>(null)
  // Un modal a pantalla completa es una pantalla: su barra flotante (`ShellRailSlot`) se ancla abajo del modal,
  // no en la del marco, que queda detrás del velo.
  const [railHost, setRailHost] = React.useState<HTMLElement | null>(null)
  return (
    <Dialog open={open} onOpenChange={compact ? guard : onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent 
        // También en `full`: sin esta clase conserva el corrimiento de la ventana centrada y sale media pantalla arriba.
        className={cn(sizeClasses[size], compact && COMPACT_DIALOG_CLASS, className)}
        // En `full` la X va en la cabecera, junto a sus controles, con el mismo tamaño y estilo que ellos.
        showCloseButton={showCloseButton && !isFull && !compact}
        data-compact-sheet={compact ? (isFull ? "page" : "step") : undefined}
        onOpenAutoFocus={compact ? focusSheetNotField : undefined}
        aria-describedby={undefined}
      >
        {compact && <CompactSheetMember onNested={setNested} />}
        {compactSheet && (
          <>
            <SheetGrip onDismiss={() => gripCloseRef.current?.click()} />
            <DialogClose ref={gripCloseRef} tabIndex={-1} aria-hidden className="sr-only" />
          </>
        )}
        {(title || description) && !compact && (
          <DialogHeader className={cn(isFull && "shrink-0 flex-col items-stretch gap-3 border-b border-border px-4 py-4 text-left sm:px-6 md:flex-row md:items-center md:justify-between md:gap-4")}>
            <div className="flex min-w-0 items-center gap-3">
              {titleLeading}
              <div className={cn("flex min-w-0 flex-col", isFull ? "gap-1" : "gap-2")}>
                {title && <DialogTitle className={cn(isFull && "truncate text-lg")}>{title}</DialogTitle>}
                {description && <DialogDescription className="lg:line-clamp-1">{description}</DialogDescription>}
              </div>
            </div>
            {(headerActions || (isFull && showCloseButton)) && (
              <div className={cn("flex min-w-0 shrink-0 flex-wrap items-center gap-2", isFull ? "md:justify-end" : "justify-end")}>
                {headerActions}
                {isFull && showCloseButton && (
                  <DialogClose asChild>
                    <Button variant="outline" size="icon-sm" aria-label={t("common.close")}>
                      <X />
                    </Button>
                  </DialogClose>
                )}
              </div>
            )}
          </DialogHeader>
        )}

        {compact && (
          <DialogHeader className="shrink-0 flex-row flex-wrap items-center gap-x-3 gap-y-2 border-b bg-muted/30 px-4 pb-4 pt-5">
            {(isFull || nested) && !compactCancelLabel && showCloseButton && (
              <DialogClose asChild>
                <Button variant="ghost" size="icon" className="-ml-2 shrink-0" aria-label={t("common.back")}>
                  <ChevronLeft />
                </Button>
              </DialogClose>
            )}
            {titleLeading}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {title && <DialogTitle className="leading-snug">{title}</DialogTitle>}
              {description && !compactCancelLabel && <DialogDescription className="lg:line-clamp-1">{description}</DialogDescription>}
            </div>
            {compactCancelLabel ? (
              <Button type="button" variant="ghost" className="-my-1 -mr-2 shrink-0 self-start text-base text-text-secondary" disabled={closeDisabled} onClick={() => guard(false)}>
                {compactCancelLabel}
              </Button>
            ) : (
              showCloseButton &&
              !isFull &&
              !nested && (
                <DialogClose asChild>
                  <Button variant="secondary" size="icon-sm" className="shrink-0 self-start" aria-label={t("common.close")}>
                    <X />
                  </Button>
                </DialogClose>
              )
            )}
            {description && compactCancelLabel && <DialogDescription className="basis-full lg:line-clamp-1">{description}</DialogDescription>}
            {headerActions && <div className="flex basis-full flex-wrap items-center gap-2">{headerActions}</div>}
          </DialogHeader>
        )}

        {isFull ? (
          <ShellRailSlotProvider value={railHost}>
            <div className={cn("min-h-0 flex-1 px-4 pt-5 sm:px-6", scroll === "content" ? "flex flex-col overflow-hidden pb-5" : "overflow-y-auto pb-28")}>{children}</div>
            <div ref={setRailHost} className="pointer-events-none absolute inset-x-0 bottom-0 z-raised flex justify-center" />
          </ShellRailSlotProvider>
        ) : (
          <div className={compactSheet ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4" : "py-2"}>{children}</div>
        )}

        {footer ? (
          footer
        ) : actions ? (
          <DialogFooter className={cn(isFull && "m-0 shrink-0 rounded-b-xl border-t border-border px-4 py-3 sm:px-6")}>
            {actions}
          </DialogFooter>
        ) : null}
        {dialog}
      </DialogContent>
    </Dialog>
  )
}
