import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useT } from "@/i18n"
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft"
import { useCompactViewport } from "@/lib/viewport"
import { LoadingRegion, SkeletonPanel } from "@/components/feedback/Skeletons"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  useBodyScrollLock,
} from "@/components/ui/sheet"
import { InnerPageMotion } from "./innerPageMotion"
import { useDiscardGuard } from "./useDiscardGuard"
import { PanelAncestorsProvider, useExclusivePanel } from "./exclusivePanel"
import { PANEL_FOOTER_SLOT_CLASS, PanelFooterSlotProvider, usePanelFooterSlot } from "./PanelFooter"
import { PANEL_HEAD_LINE_SLOT_CLASS, PANEL_HEAD_TITLE_CLASS, PanelHeadLineSlotProvider, usePanelHeadLineSlot } from "./PanelHeadLine"

export interface DrawerShellProps {
  /** Controlled open state */
  open?: boolean
  /** Event handler for open state changes */
  onOpenChange?: (open: boolean) => void
  /** The element that triggers the drawer */
  trigger?: React.ReactNode
  /** Main title of the drawer */
  title?: string
  /** Brief description or subtitle */
  description?: string
  /** Avatar o icono a la izquierda del título: quién o qué es lo que se abre. */
  leading?: React.ReactNode
  /** Botones de icono en la cabecera, antes del cierre (terciarios, con su tooltip). */
  headerActions?: React.ReactNode
  /** Pestañas del cajón, fijas bajo el título: al bajar por el contenido siguen a la vista. */
  tabs?: React.ReactNode
  /** Drawer body content */
  children?: React.ReactNode
  /**
   * Mientras llega lo que muestra: la cabecera se queda y el cuerpo es el skeleton del panel. Para una
   * silueta distinta, pon tu propio skeleton en `children` en vez de usar esto.
   */
  loading?: boolean
  /** Custom footer content (replaces actions) */
  footer?: React.ReactNode
  /** Action buttons (usually Primary and Cancel) */
  actions?: React.ReactNode
  /** Side from which the drawer appears */
  side?: "left" | "right" | "top" | "bottom"
  /** Enterprise size variants */
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" | "full"
  /** Custom classes for the sheet content */
  className?: string
  /** Whether to show the close button (default: true) */
  showCloseButton?: boolean
  /** Whether to disable default padding in the content area (default: false) */
  disablePadding?: boolean
  /** Whether to disable scrollbar-gutter: stable (default: false) */
  disableScrollbarGutter?: boolean
  /** Prevent closing on outside interaction */
  onInteractOutside?: (e: Event) => void
  /**
   * Dónde cae el foco al abrir. Por defecto, en lo primero enfocable: si eso
   * es un buscador, en un celular sube el teclado y tapa la lista. Quien no
   * lo quiera lo cancela aquí y pone el foco donde toca.
   */
  onOpenAutoFocus?: (e: Event) => void
  /**
   * Si el drawer acapara la pantalla (por defecto sí).
   *
   * En modo modal Radix apaga los eventos de puntero del `body` y marca como
   * `aria-hidden` todo lo que no sea el drawer: nada de fuera se puede tocar
   * ni leer. Un drawer que convive con un panel propio fuera de su caja —el
   * del Agente IA, que vive en la concha de la app y no en el portal— tiene
   * que apagarlo mientras ese panel esté abierto, o el panel queda muerto.
   * El velo sigue estando: lo dibuja `SheetContent` por su cuenta.
   */
  modal?: boolean
  /** Recorta el velo para dejar a la vista —y clicable— lo que convive con el
   *  drawer, como el panel del Agente IA. */
  overlayClassName?: string
  /**
   * Qué forma toma por debajo de 1024 px: `fit`, una hoja al alto de su contenido (por defecto); `full`, la hoja
   * completa de un formulario; `page`, una pantalla con «Volver», para un detalle. Las hojas suben; la pantalla entra de lado.
   */
  compactAs?: "fit" | "full" | "page"
  /** En pantalla chica, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. */
  compactCancelLabel?: string
  /** El cierre no responde: se está guardando. */
  closeDisabled?: boolean
  /** Hay algo escrito sin guardar: en pantalla chica, deslizar, tocar fuera o cancelar pregunta antes de cerrar. */
  confirmDiscard?: boolean
  /** En pantalla chica, «Volver» de una página de dentro: sustituye al cierre mientras está abierta. La página entra de lado y, al volver, sale por donde vino. */
  compactBack?: () => void
  /**
   * Estilo en línea del cajón y de su velo.
   *
   * Existe para el movimiento: un drawer que se corre para hacerle sitio a
   * otra cosa tiene que ir con la misma curva y la misma duración que ella, y
   * las clases de Tailwind no pueden garantizarlo aquí —la animación de
   * entrada del `Sheet` trae su propia `duration-slow` con una variante que
   * pesa más—. En línea gana siempre y el número se lee donde se decide.
   */
  contentStyle?: React.CSSProperties
  overlayStyle?: React.CSSProperties
}

const sideSizeClasses = {
  right: {
    sm: "sm:max-w-sm", // 384px
    md: "sm:max-w-md", // 448px
    lg: "sm:max-w-lg", // 512px
    xl: "sm:max-w-xl", // 576px
    "2xl": "sm:max-w-2xl", // 672px
    "3xl": "sm:max-w-3xl", // 768px
    "4xl": "sm:max-w-4xl", // 896px
    "5xl": "sm:max-w-5xl", // 1024px
    "6xl": "sm:max-w-6xl", // 1152px
    "7xl": "sm:max-w-7xl", // 1280px
    "full": "sm:max-w-[calc(100%-1.5rem)]",
  },
  left: {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
    "2xl": "sm:max-w-2xl",
    "3xl": "sm:max-w-3xl",
    "4xl": "sm:max-w-4xl",
    "5xl": "sm:max-w-5xl",
    "6xl": "sm:max-w-6xl",
    "7xl": "sm:max-w-7xl",
    "full": "sm:max-w-[calc(100%-1.5rem)]",
  },
  top: {
    sm: "", md: "", lg: "", xl: "", "2xl": "", "3xl": "", "4xl": "", "5xl": "", "6xl": "", "7xl": "", full: "",
  },
  bottom: {
    sm: "", md: "", lg: "", xl: "", "2xl": "", "3xl": "", "4xl": "", "5xl": "", "6xl": "", "7xl": "", full: "",
  },
}

export function DrawerShell({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  leading,
  headerActions,
  tabs,
  children,
  loading = false,
  footer,
  actions,
  side = "right",
  size = "md",
  className,
  showCloseButton = true,
  disablePadding = false,
  disableScrollbarGutter = false,
  onInteractOutside,
  onOpenAutoFocus,
  modal = true,
  overlayClassName,
  compactAs = "fit",
  compactCancelLabel,
  closeDisabled = false,
  confirmDiscard = false,
  compactBack,
  contentStyle,
  overlayStyle,
}: DrawerShellProps) {
  const t = useT()
  // Por debajo de 1024 px el cajón lateral sube desde abajo, pegado al borde, como la hoja de la
  // app (ola A). Lo hace solo: ninguna pantalla tiene que pedirlo.
  const compact = useCompactViewport()
  const effectiveSide = compact && (side === "right" || side === "left") ? "bottom" : side
  const sizeClass = sideSizeClasses[effectiveSide][size]
  // El cierre propio de la cabecera: «Cancelar» en un formulario, «Volver» en una página de dentro.
  const ownClose = compact && Boolean(compactBack || compactCancelLabel)
  const { guard, dialog, asking } = useDiscardGuard(compact && confirmDiscard, onOpenChange, compact && closeDisabled)
  // Con «Cancelar» al lado del título, la descripción (o cómo va quedando, `PanelHeadLine`) va debajo y a todo el ancho: en una columna se partía en cuatro líneas.
  const wideLine = compact && Boolean(compactCancelLabel && !compactBack && !leading)
  const wideDescription = wideLine && Boolean(description)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const [footerSlot, setFooterSlot] = usePanelFooterSlot()
  const [headLineSlot, setHeadLineSlot] = usePanelHeadLineSlot()

  // Un drawer no modal tapa la página igual que uno modal, pero Radix ya no le
  // congela el fondo, así que lo pide por su cuenta mientras está abierto.
  useBodyScrollLock(open === true && !modal)

  const { covered, lineage } = useExclusivePanel(open === true, "over", () => onOpenChange?.(false))
  // Con otro cajón encima se esconde y vuelve al cerrarlo. En pantalla chica no: allí las hojas se apilan a propósito.
  const coveredStyle: React.CSSProperties | undefined = covered && !compact ? { visibility: "hidden", transition: "visibility 0s linear var(--duration-slow)" } : undefined

  return (
    <Sheet open={open} onOpenChange={compact ? guard : onOpenChange} modal={modal}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent 
        side={effectiveSide} 
        className={cn(sizeClass, compact && "gap-0", className)}
        compactKind={compactAs === "page" ? "page" : "step"}
        data-sheet-size={compact && compactAs === "full" ? "full" : undefined}
        showCloseButton={showCloseButton && !ownClose}
        modal={modal}
        style={compact ? undefined : { ...contentStyle, ...coveredStyle }}
        overlayClassName={overlayClassName}
        overlayStyle={overlayStyle}
        aria-describedby={undefined}
        onInteractOutside={onInteractOutside}
        onOpenAutoFocus={onOpenAutoFocus}
        onEscapeKeyDown={(event) => {
          // El «atrás» del teléfono hace lo mismo que «Volver»: con una página de dentro abierta, regresa un paso.
          // Con la pregunta de descartar abierta, el «atrás» es de ella.
          if (!compact || !compactBack || asking) return
          event.preventDefault()
          compactBack()
        }}
      >
        {compact && <InnerPageMotion page={compactBack ? (title ?? "") : null} body={bodyRef} />}
        {(title || description) && (
          <SheetHeader className={cn("group/panel-head border-b bg-muted/30", (leading || headerActions || ownClose) && "flex-row items-center gap-3", wideLine && "flex-wrap gap-y-1")}>
            {compact && compactBack && (
              <Button type="button" variant="ghost" size="icon" className="-ml-2 shrink-0" onClick={compactBack} aria-label={t("common.back")}>
                <ChevronLeft />
              </Button>
            )}
            {leading && <div className="shrink-0">{leading}</div>}
            {/* La X de la hoja va en la esquina: sin acciones, el texto le deja su sitio. */}
            <div className={cn("min-w-0", leading || headerActions || ownClose ? "flex-1 space-y-1.5" : "flex flex-col gap-0.5", showCloseButton && !compact && !headerActions && "pr-10")}>
              {title && <SheetTitle className={PANEL_HEAD_TITLE_CLASS}>{title}</SheetTitle>}
              {description && !wideDescription && <SheetDescription className="lg:line-clamp-1">{description}</SheetDescription>}
              {!wideLine && <div ref={setHeadLineSlot} className={PANEL_HEAD_LINE_SLOT_CLASS} />}
            </div>
            {/* El cierre de la hoja va en la esquina: las acciones le dejan su sitio. */}
            {headerActions && <div className={cn("flex shrink-0 items-center gap-1", showCloseButton && !compact && "mr-8")}>{headerActions}</div>}
            {compact && compactCancelLabel && !compactBack && (
              <Button type="button" variant="ghost" className="-my-1 -mr-2 shrink-0 self-start text-base text-text-secondary" disabled={closeDisabled} onClick={() => guard(false)}>
                {compactCancelLabel}
              </Button>
            )}
            {wideDescription && <SheetDescription className="basis-full lg:line-clamp-1">{description}</SheetDescription>}
            {wideLine && <div ref={setHeadLineSlot} className={cn(PANEL_HEAD_LINE_SLOT_CLASS, "basis-full")} />}
          </SheetHeader>
        )}
        {tabs && <div className="shrink-0 px-4 pt-4">{tabs}</div>}
        <div
          ref={bodyRef}
          className={cn(
            // `scrollbar-gutter: stable` reserves the scrollbar's space even
            // when nothing overflows yet — without it, switching to content
            // tall enough to need a scrollbar shifts every row a few pixels
            // narrower, which can flip a borderline-length line from one
            // line to two (or back) depending on what's selected above.
            "flex-1 overflow-y-auto flex flex-col",
            !disableScrollbarGutter && "[scrollbar-gutter:stable]",
            !disablePadding && "p-4"
          )}
        >
          <PanelHeadLineSlotProvider value={headLineSlot}>
          <PanelFooterSlotProvider value={footerSlot}>
            {loading ? (
              <LoadingRegion>
                <SkeletonPanel />
              </LoadingRegion>
            ) : (
              <PanelAncestorsProvider value={lineage}>{children}</PanelAncestorsProvider>
            )}
          </PanelFooterSlotProvider>
          </PanelHeadLineSlotProvider>
        </div>
        <div ref={setFooterSlot} className={PANEL_FOOTER_SLOT_CLASS} />

        {/* Las acciones en una fila, a la derecha: la secundaria y luego la principal, sin estirarse a lo ancho. */}
        {footer ? (
          footer
        ) : actions ? (
          <SheetFooter className="flex-row flex-wrap items-center justify-end border-t bg-muted/30">
            {actions}
          </SheetFooter>
        ) : null}
        {dialog}
      </SheetContent>
    </Sheet>
  )
}
