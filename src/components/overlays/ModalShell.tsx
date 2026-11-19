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
} from "@/components/ui/dialog"

export interface ModalShellProps {
  /** Controlled open state */
  open?: boolean
  /** Event handler for open state changes */
  onOpenChange?: (open: boolean) => void
  /** The element that triggers the modal */
  trigger?: React.ReactNode
  /** Main title of the modal */
  title?: string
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
}: ModalShellProps) {
  const isFull = size === "full"
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent 
        className={cn(sizeClasses[size], className)}
        showCloseButton={showCloseButton}
        aria-describedby={undefined}
      >
        {(title || description) && (
          <DialogHeader className={cn(isFull && "shrink-0 flex-row items-center justify-between gap-4 border-b border-border px-4 py-4 pr-12 text-left sm:px-6 sm:pr-14")}>
            <div className={cn("flex min-w-0 flex-col", isFull ? "gap-1" : "gap-2")}>
              {title && <DialogTitle className={cn(isFull && "truncate text-lg")}>{title}</DialogTitle>}
              {description && <DialogDescription>{description}</DialogDescription>}
            </div>
            {headerActions && <div className="flex shrink-0 items-center gap-2">{headerActions}</div>}
          </DialogHeader>
        )}

        <div className={cn(isFull ? "min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6" : "py-2")}>
          {children}
        </div>

        {footer ? (
          footer
        ) : actions ? (
          <DialogFooter className={cn(isFull && "shrink-0 border-t border-border px-4 py-3 sm:px-6")}>
            {actions}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
