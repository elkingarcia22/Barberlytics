import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { useT } from "@/i18n"
import { usePortalContainer } from "@/components/ui/portal-container"
import { Button } from "@/components/ui/button"
import { CompactSheetMember, focusSheetNotField, type CompactSheetKind } from "@/components/ui/compact-sheet"
import { SheetGrip } from "@/components/ui/sheet-grip"
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft"
import { useCompactViewport } from "@/lib/viewport"
import { XIcon } from "@/icons/glyphs/XIcon";

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  // Dentro de un PortalContainerProvider se abre ahí y no en el body.
  const container = usePortalContainer()
  return <SheetPrimitive.Portal data-slot="sheet-portal" container={container ?? undefined} {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        // El velo solo se funde: cualquier movimiento aquí competiría con el
        // del panel, que es lo que la persona sigue con la vista.
        // Mientras se va ya no recibe toques: tarda más que el panel y se comía el siguiente.
        // Con `!` porque Radix le pone `pointer-events: auto` en línea.
        "fixed inset-0 z-dialog bg-black/10 supports-[backdrop-filter]:backdrop-blur-[2px] data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out data-[state=closed]:!pointer-events-none",
        className
      )}
      {...props}
    />
  )
}

/**
 * Dónde se ancla el panel según el lado del que sale. No va pegado a la
 * ventana: flota a `3` (12 px, `OVERLAY_INSET` del panel de IA) de los tres
 * bordes que toca, con las cuatro esquinas redondeadas y borde completo. Es un
 * margen exterior: el relleno de dentro no cambia.
 */
const sidePositionClasses = {
  right: "inset-y-3 right-3 w-[calc(100%-1.5rem)] sm:w-[calc(75%-0.75rem)] border sm:max-w-sm rounded-2xl",
  left: "inset-y-3 left-3 w-[calc(100%-1.5rem)] sm:w-[calc(75%-0.75rem)] border sm:max-w-sm rounded-2xl",
  top: "inset-x-3 top-3 h-auto max-h-[calc(100dvh-1.5rem)] border rounded-2xl",
  bottom: "inset-x-3 bottom-3 h-auto max-h-[calc(100dvh-1.5rem)] border rounded-2xl",
} as const

/**
 * El movimiento de entrada y salida, por lado.
 *
 * El panel recorre su ancho completo desde fuera de la pantalla, no los 40px
 * de antes: un desplazamiento corto se lee como un salto, uno completo se lee
 * como que el panel viene de algún sitio. La curva de entrada frena al final
 * (expo-out) y la de salida arranca despacio, así abrir se siente atendido y
 * cerrar se siente rápido.
 */
const sideMotionClasses = {
  right: "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right data-[state=open]:duration-slow data-[state=closed]:duration-normal transition ease-in-out",
  left: "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left data-[state=open]:duration-slow data-[state=closed]:duration-normal transition ease-in-out",
  top: "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top data-[state=open]:duration-slow data-[state=closed]:duration-normal transition ease-in-out",
  bottom: "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom data-[state=open]:duration-slow data-[state=closed]:duration-normal transition ease-in-out",
} as const

let bodyScrollLocks = 0

/**
 * Radix solo bloquea el scroll de fondo cuando el diálogo es modal. Un drawer
 * no modal sigue siendo la única cosa con la que se está trabajando, así que
 * el fondo tampoco debería poder moverse detrás del velo.
 *
 * Se lleva la cuenta de cuántos lo piden en vez de guardar y restaurar el
 * valor de antes: quien se monte segundo guardaría el "hidden" del primero y
 * lo dejaría puesto al irse, con la página de atrás trabada para siempre.
 */
export function useBodyScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active) return
    bodyScrollLocks += 1
    document.body.style.overflow = "hidden"
    return () => {
      bodyScrollLocks = Math.max(0, bodyScrollLocks - 1)
      if (bodyScrollLocks === 0) document.body.style.overflow = ""
    }
  }, [active])
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  modal = true,
  overlayClassName,
  overlayStyle,
  grip,
  compactKind = "step",
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  /** Debe coincidir con el `modal` del `Sheet`: decide quién dibuja el velo. */
  modal?: boolean
  /** Recorta el velo. Lo usa un panel que convive con algo fuera del drawer
   *  —el del Agente IA— para no taparlo. */
  overlayClassName?: string
  /** Para que el recorte del velo se mueva con el cajón en vez de saltar. */
  overlayStyle?: React.CSSProperties
  /** El asa para arrastrar hacia abajo y cerrar. Por defecto, solo en la hoja de abajo. */
  grip?: boolean
  /** Qué es en pantalla chica: un paso (hoja), una pantalla entera (`page`) o la hoja de acciones (`menu`). */
  compactKind?: CompactSheetKind
}) {
  // Por debajo de 1024 px todo cajón sube desde abajo, pegado al borde, como en la app. Una pantalla (`page`) entra de
  // lado: lo pone `compact-sheets.css`.
  const compact = useCompactViewport()
  const isPage = compact && compactKind === "page"
  if (compact && side !== "top") side = "bottom"
  const showGrip = !isPage && (grip ?? side === "bottom")
  const isCompactSheet = compact && side === "bottom"
  const [nested, setNested] = React.useState(false)
  const goesBack = isPage || nested
  const gripCloseRef = React.useRef<HTMLButtonElement>(null)
  const t = useT()
  return (
    <SheetPortal>
      {modal ? (
        <SheetOverlay className={overlayClassName} style={overlayStyle} />
      ) : (
        /* Radix no dibuja velo cuando el diálogo no es modal —su Overlay
           devuelve null—, así que lo ponemos nosotros. Sin él, el drawer
           flotaría sobre una pantalla que sigue viva y clicable detrás: la
           modalidad se apaga para dejar hablar a un panel concreto de al
           lado, no para devolverle la página entera a quien está a mitad de
           una edición. Va por debajo del panel (z-overlay contra el z-dialog del
           contenido) y `overlayClassName` es lo que le abre el hueco. */
        <div
          data-slot="sheet-overlay"
          aria-hidden
          className={cn(
            "fixed inset-y-0 left-0 right-0 z-overlay bg-black/10 supports-[backdrop-filter]:backdrop-blur-[2px] animate-overlay-in",
            overlayClassName
          )}
          style={overlayStyle}
        />
      )}
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        data-compact-sheet={isCompactSheet ? compactKind : undefined}
        onOpenAutoFocus={onOpenAutoFocus ?? (isCompactSheet ? focusSheetNotField : undefined)}
        className={cn(
          "fixed z-dialog flex flex-col gap-4 overflow-hidden bg-popover bg-clip-padding text-sm text-popover-foreground shadow-drawer will-change-transform",
          sidePositionClasses[side],
          sideMotionClasses[side],
          className
        )}
        {...props}
      >
        {isCompactSheet && <CompactSheetMember onNested={setNested} />}
        {showGrip && (
          <>
            <SheetGrip onDismiss={() => gripCloseRef.current?.click()} />
            {/* El asa cierra por el mismo camino que el botón: Radix avisa a onOpenChange. */}
            <SheetPrimitive.Close ref={gripCloseRef} tabIndex={-1} aria-hidden className="sr-only" />
          </>
        )}
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close data-slot="sheet-close" asChild>
            {/* Cerrar es un botón secundario, igual en todos los drawers: se ve sin competir con las acciones del pie. */}
            <Button
              variant={isCompactSheet && goesBack ? "ghost" : "secondary"}
              className={cn("absolute top-3 right-3", isCompactSheet && (goesBack ? "left-2 right-auto top-4 z-raised" : "right-4 top-5 z-raised"))}
              size="icon-sm"
            >
              {isCompactSheet && goesBack ? <ChevronLeft /> : <XIcon />}
              <span className="sr-only">{t(isCompactSheet && goesBack ? "common.back" : "common.close")}</span>
            </Button>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
