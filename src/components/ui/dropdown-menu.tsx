import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { dismissTopLayer } from "@/components/ui/back-button"
import { CompactSheetHeader, CompactSheetMember, labelOfTrigger } from "@/components/ui/compact-sheet"
import { SheetGrip } from "@/components/ui/sheet-grip"
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"
import { useCompactViewport } from "@/lib/viewport"
import { FluidHighlight } from "@/components/ui/fluid-highlight"
import { CheckIcon } from "@/icons/glyphs/CheckIcon";
import { ChevronRightIcon } from "@/icons/glyphs/ChevronRightIcon";

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  )
}

const MENU_SHEET_CLASS =
  "relative z-popover flex w-full flex-col overflow-hidden bg-popover px-4 pb-[calc(0.75rem+var(--sheet-safe-bottom))] text-popover-foreground shadow-drawer outline-none data-open:animate-in data-open:slide-in-from-bottom data-open:duration-normal data-open:ease-out-expo data-closed:animate-out data-closed:slide-out-to-bottom data-closed:duration-moderate"

/** El menú en pantalla chica: la hoja de acciones de la app. Asa, de qué son las acciones, filas de 48 px y «Cancelar». */
function MenuSheetBody({ children }: { children: React.ReactNode }) {
  const t = useT()
  const ref = React.useRef<HTMLDivElement>(null)
  const [title, setTitle] = React.useState("")
  React.useLayoutEffect(() => {
    const menu = ref.current?.closest<HTMLElement>("[data-compact-sheet]")
    setTitle(menu?.getAttribute("aria-label") ?? labelOfTrigger(document.getElementById(menu?.getAttribute("aria-labelledby") ?? "")))
  }, [])
  return (
    <>
      <CompactSheetMember />
      <SheetGrip onDismiss={dismissTopLayer} />
      {title && <p className="shrink-0 truncate pb-2 pt-6 text-sm font-medium text-text-secondary">{title}</p>}
      <div ref={ref} className={cn("relative -mx-3 min-h-0 flex-1 overflow-y-auto overscroll-contain", !title && "pt-6")}>
        <FluidHighlight />
        {children}
      </div>
      <Button type="button" variant="secondary" className="mt-3 h-12 w-full rounded-2xl bg-muted text-base" onClick={dismissTopLayer}>
        {t("common.cancel")}
      </Button>
    </>
  )
}

function DropdownMenuContent({
  className,
  children,
  align = "start",
  sideOffset = 4,
  collisionPadding = 16,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  // Por debajo de 1024 px el menú anclado es la hoja de acciones. Pasa solo: quien lo usa no pregunta.
  if (useCompactViewport()) {
    return (
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content data-slot="dropdown-menu-content" data-compact-sheet="menu" className={MENU_SHEET_CLASS} {...props}>
          <MenuSheetBody>{children}</MenuSheetBody>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    )
  }
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        collisionPadding={collisionPadding}
        // A corner rounded this much needs padding to match — p-1 sat every
        // item's text right against the curve, on every menu built from this
        // component. p-2 with a proportionally wider radius (rounded-xl) is
        // the fix, applied once, here.
        // `relative` + `popup-cascade`: lo primero da bloque contenedor a la
        // píldora de resaltado, lo segundo escalona la entrada de los ítems
        // (ambos definidos en globals.css).
        className={cn("popup-cascade relative z-popover max-h-[var(--radix-dropdown-menu-content-available-height)] w-max min-w-[max(10rem,var(--radix-dropdown-menu-trigger-width))] max-w-[min(24rem,var(--radix-dropdown-menu-content-available-width))] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-x-hidden overflow-y-auto rounded-xl bg-popover p-2 text-popover-foreground shadow-drawer ring-1 ring-foreground/10 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=left]:data-open:slide-in-from-right-2 data-[side=right]:data-open:slide-in-from-left-2 data-[side=top]:data-open:slide-in-from-bottom-2 data-[state=closed]:overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-open:duration-moderate data-open:[animation-timing-function:cubic-bezier(0.16,1,0.3,1)] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-closed:duration-moderate data-closed:[animation-timing-function:cubic-bezier(0.4,0,1,1)]", className )}
        {...props}
      >
        <FluidHighlight />
        {children}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        // Sin `focus:bg-accent` (ni su variante destructiva): el fondo del ítem
        // activo lo pinta la píldora compartida (FluidHighlight), que se
        // desplaza de ítem en ítem y lee `data-variant` para teñirse. Si el
        // ítem también pintara el suyo, el destino ya estaría relleno antes de
        // que la píldora llegue y el recorrido no se vería.
        // `z-[1]` mantiene texto e iconos por encima de esa píldora.
        "group/dropdown-menu-item relative z-[1] flex cursor-default items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none transition-colors duration-fast focus:text-accent-foreground data-inset:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "relative z-[1] flex cursor-default items-center gap-2 rounded-lg py-1.5 pr-8 pl-2.5 text-sm outline-none select-none transition-colors duration-fast focus:text-accent-foreground data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in-0 motion-safe:duration-moderate" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "relative z-[1] flex cursor-default items-center gap-2 rounded-lg py-1.5 pr-8 pl-2.5 text-sm outline-none select-none transition-colors duration-fast focus:text-accent-foreground data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in-0 motion-safe:duration-moderate" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-2.5 py-1.5 text-xs font-medium text-muted-foreground data-inset:pl-8",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-2 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "group/sub-trigger relative z-[1] flex cursor-default items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none transition-colors duration-fast focus:text-accent-foreground data-inset:pl-8 data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto transition-transform duration-moderate ease-out-expo group-data-[state=open]/sub-trigger:translate-x-0.5" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  children,
  collisionPadding = 16,
  /* El submenú se ancla al ítem, que vive dentro del `p-2` del panel padre.
     12px = esos 8 de padding más 4 de aire, así queda al lado y no encima. */
  sideOffset = 12,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [title, setTitle] = React.useState("")
  const compact = useCompactViewport()
  if (compact) {
    // «Volver» cierra solo el submenú: es lo que hace la flecha izquierda.
    const back = () => contentRef.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }))
    return (
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.SubContent
          ref={(node) => {
            contentRef.current = node
            if (node) setTitle(labelOfTrigger(document.getElementById(node.getAttribute("aria-labelledby") ?? "")))
          }}
          data-slot="dropdown-menu-sub-content"
          data-compact-sheet="menu"
          className={MENU_SHEET_CLASS}
          {...props}
        >
          <CompactSheetMember />
          <CompactSheetHeader title={title} nested onDismiss={back} />
          <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </DropdownMenuPrimitive.SubContent>
      </DropdownMenuPrimitive.Portal>
    )
  }
  return (
    /*
     * El portal no es opcional: sin él, el submenú se renderiza dentro del
     * menú padre y floating-ui lo coloca contra ese contenedor en vez de
     * contra el viewport, así que aterriza encima del padre en lugar de a su
     * lado. `DropdownMenuContent` ya se portaba; esto lo iguala.
     */
    <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      collisionPadding={collisionPadding}
      sideOffset={sideOffset}
      className={cn("popup-cascade relative z-popover w-max min-w-40 max-w-[min(24rem,var(--radix-dropdown-menu-content-available-width))] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-x-hidden rounded-xl bg-popover p-2 text-popover-foreground shadow-drawer ring-1 ring-foreground/10 duration-instant data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className )}
      {...props}
    >
      <FluidHighlight />
      {children}
    </DropdownMenuPrimitive.SubContent>
    </DropdownMenuPrimitive.Portal>
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
