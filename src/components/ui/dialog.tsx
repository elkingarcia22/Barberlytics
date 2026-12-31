"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { useT } from "@/i18n"
import { BackCloses } from "@/components/ui/back-button"
import { COMPACT_DIALOG_CLASS, CompactSheetMember, focusSheetNotField } from "@/components/ui/compact-sheet"
import { SheetGrip } from "@/components/ui/sheet-grip"
import { useCompactViewport } from "@/lib/viewport"
import { usePortalContainer } from "@/components/ui/portal-container"
import { Button } from "@/components/ui/button"
import { XIcon } from "@/icons/glyphs/XIcon";

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  // Dentro de un PortalContainerProvider se abre ahí y no en el body.
  const container = usePortalContainer()
  return <DialogPrimitive.Portal data-slot="dialog-portal" container={container ?? undefined} {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-dialog bg-black/10 supports-[backdrop-filter]:backdrop-blur-[2px] data-open:animate-overlay-in data-closed:animate-overlay-out data-closed:!pointer-events-none",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  compactAs,
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  /**
   * Qué es por debajo de 1024 px cuando no se usa `ModalShell`: `sheet`, una hoja con asa; `page`, la pantalla
   * entera (un buscador). El cuerpo tiene que traer su propio scroll. Sin esto se queda como está: un visor de fotos.
   */
  compactAs?: "sheet" | "page"
}) {
  const t = useT()
  const compact = useCompactViewport()
  const shape = compact ? compactAs : undefined
  const gripCloseRef = React.useRef<HTMLButtonElement>(null)
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-dialog grid max-h-[calc(100dvh-1.5rem)] w-full max-w-[calc(100%-2rem)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground shadow-drawer ring-1 ring-foreground/10 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-open:duration-moderate data-open:[animation-timing-function:cubic-bezier(0.16,1,0.3,1)] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-closed:duration-moderate",
          className,
          shape && COMPACT_DIALOG_CLASS
        )}
        data-compact-sheet={shape && (shape === "page" ? "page" : "step")}
        onOpenAutoFocus={onOpenAutoFocus ?? (shape === "sheet" ? focusSheetNotField : undefined)}
        {...props}
      >
        {shape ? <CompactSheetMember /> : compact && !("data-compact-sheet" in props) && <BackCloses />}
        {shape === "sheet" && (
          <>
            <SheetGrip onDismiss={() => gripCloseRef.current?.click()} />
            <DialogPrimitive.Close ref={gripCloseRef} tabIndex={-1} aria-hidden className="sr-only" />
          </>
        )}
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button
              variant={shape ? "secondary" : "ghost"}
              className={cn("absolute top-2 right-2", shape && "right-4 top-5")}
              size="icon-sm"
            >
              <XIcon
              />
              <span className="sr-only">{t("common.close")}</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  const t = useT()
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/40 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">{t("common.close")}</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground [&>a]:underline [&>a]:underline-offset-[3px] [&>a:hover]:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
