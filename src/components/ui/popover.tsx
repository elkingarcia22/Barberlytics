import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { dismissTopLayer } from "@/components/ui/back-button"
import { CompactSheetHeader, CompactSheetMember, focusSheetNotField, labelOfTrigger } from "@/components/ui/compact-sheet"
import { cn } from "@/lib/utils"
import { useCompactViewport } from "@/lib/viewport"

interface PopoverSurface {
  /** En pantalla chica el globo es una hoja que sube desde abajo. */
  sheet: boolean
  /** Lo llama `PopoverAnchor`: un globo pegado a un campo donde se escribe no puede ser hoja. */
  keepAnchored: () => void
}
const PopoverSurfaceContext = React.createContext<PopoverSurface>({ sheet: false, keepAnchored: () => undefined })

/**
 * Un globo junto a su botón. Por debajo de 1024 px no cabe al lado: se abre como hoja desde abajo, con asa,
 * título y cierre. Pasa solo; `anchored` lo deja como globo (una pista de una línea). Con `PopoverAnchor`
 * también se queda anclado.
 */
function Popover({
  anchored = false,
  modal,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root> & { anchored?: boolean }) {
  const compact = useCompactViewport()
  const [hasAnchor, setHasAnchor] = React.useState(false)
  const sheet = compact && !anchored && !hasAnchor
  const surface = React.useMemo<PopoverSurface>(() => ({ sheet, keepAnchored: () => setHasAnchor(true) }), [sheet])
  return (
    <PopoverSurfaceContext.Provider value={surface}>
      <PopoverPrimitive.Root data-slot="popover" modal={sheet || modal} {...props} />
    </PopoverSurfaceContext.Provider>
  )
}

/** Lo que el globo traía para anclarse y flotar no aplica dentro de la hoja. */
const SHEET_BODY_CLASS =
  "!w-full !min-w-0 !max-w-none !max-h-none min-h-0 flex-1 !overflow-y-auto overscroll-contain !rounded-none !border-0 !bg-transparent !shadow-none !ring-0 !mt-0 !animate-none"

/** El globo como hoja: lo que trae dentro no cambia; la cabecera, el asa y el alto los pone la hoja. */
function PopoverSheetContent({
  className,
  children,
  sheetTitle,
  sheetClassName,
  onOpenAutoFocus,
  container,
  ...props
}: Omit<React.ComponentProps<typeof PopoverPrimitive.Content>, "side" | "align" | "sideOffset" | "collisionPadding"> &
  Pick<React.ComponentProps<typeof PopoverPrimitive.Portal>, "container"> & { sheetTitle?: string; sheetClassName?: string }) {
  const [nested, setNested] = React.useState(false)
  const [found, setFound] = React.useState("")
  const title = sheetTitle ?? props["aria-label"] ?? found
  // Esto se monta con la hoja: al abrirla ya se sabe qué título trae dentro y qué botón la abrió.
  const readTitle = React.useCallback((body: HTMLDivElement | null) => {
    const sheet = body?.closest("[data-compact-sheet]")
    if (!sheet) return
    const own = sheet.querySelector('[data-slot="popover-title"]')?.textContent
    setFound(own || labelOfTrigger(document.querySelector(`[aria-controls="${CSS.escape(sheet.id)}"]`)))
  }, [])
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        data-compact-sheet="step"
        aria-label={title || undefined}
        className={cn(
          "z-popover flex w-full flex-col overflow-hidden bg-popover pb-[var(--sheet-safe-bottom)] text-sm text-popover-foreground shadow-drawer outline-none data-open:animate-in data-open:slide-in-from-bottom data-open:duration-normal data-open:ease-out-expo data-closed:animate-out data-closed:slide-out-to-bottom data-closed:duration-moderate",
          sheetClassName
        )}
        onOpenAutoFocus={onOpenAutoFocus ?? focusSheetNotField}
        {...props}
      >
        <CompactSheetMember onNested={setNested} />
        <CompactSheetHeader title={title} nested={nested} onDismiss={dismissTopLayer} />
        <div ref={readTitle} className={cn("flex flex-col gap-2.5 px-4 pb-4 text-sm", className, SHEET_BODY_CLASS)}>
          {children}
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  collisionPadding = 16,
  container,
  liquid = false,
  onWheel,
  onTouchMove,
  sheetTitle,
  sheetClassName,
  ref,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> &
  Pick<React.ComponentProps<typeof PopoverPrimitive.Portal>, "container"> & {
    /**
     * Reserved for the shell header panels (Novedades, Notificaciones,
     * Avatar) — swaps the standard scale+fade for a circular clip-path
     * reveal centered on the trigger (`--reveal-x`/`--reveal-y`, set by the
     * caller from the trigger's measured position). The panel's own shape
     * never changes; only the visible mask expands from that point, so it
     * reads as a window opening from the button rather than a shape morphing
     * into place. Not the default: most popovers (filters, pickers, inline
     * menus) want the snappier standard motion.
     */
    liquid?: boolean
    /** El título de la hoja en pantalla chica. Sin él, el `PopoverTitle` de dentro o el nombre del botón que lo abre. */
    sheetTitle?: string
    /** Clases de la hoja en pantalla chica: solo para un globo con otra superficie, como los de la barra. */
    sheetClassName?: string
  }) {
  const { sheet } = React.useContext(PopoverSurfaceContext)
  const stopWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    onWheel?.(event)
    event.stopPropagation()
  }
  const stopTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    onTouchMove?.(event)
    event.stopPropagation()
  }
  if (sheet) return <PopoverSheetContent ref={ref} className={className} container={container} sheetTitle={sheetTitle} sheetClassName={sheetClassName} onWheel={stopWheel} onTouchMove={stopTouchMove} {...props} />
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        ref={ref}
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          // Base
          "z-popover flex w-72 origin-[var(--radix-popover-content-transform-origin)] flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-drawer ring-1 ring-foreground/10 outline-none",
          liquid
            ? "data-open:animate-shell-reveal-in data-closed:animate-shell-reveal-out"
            : [
                // Open: emerge suavemente
                "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
                "data-[side=bottom]:data-open:slide-in-from-top-2",
                "data-[side=top]:data-open:slide-in-from-bottom-2",
                "data-[side=left]:data-open:slide-in-from-right-2",
                "data-[side=right]:data-open:slide-in-from-left-2",
                // Open duration — smooth ease-out instead of bouncy
                "data-open:duration-moderate data-open:[animation-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                // Close: salida rápida y limpia
                "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
                "data-[side=bottom]:data-closed:slide-out-to-top-1",
                "data-[side=top]:data-closed:slide-out-to-bottom-1",
                "data-[side=left]:data-closed:slide-out-to-right-1",
                "data-[side=right]:data-closed:slide-out-to-left-1",
                "data-closed:[animation-duration:180ms] data-closed:[animation-timing-function:cubic-bezier(0.4,0,1,1)]",
              ],
          className
        )}
        // Un cajón o una ventana abiertos bloquean el desplazamiento de todo lo que esté fuera de
        // ellos, y este contenido se pinta fuera: sin esto, sus listas no responden a la rueda ni al dedo.
        onWheel={stopWheel}
        onTouchMove={stopTouchMove}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  const { keepAnchored } = React.useContext(PopoverSurfaceContext)
  React.useLayoutEffect(keepAnchored, [keepAnchored])
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <div
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
