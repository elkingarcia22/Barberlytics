import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { useCompactViewport } from "@/lib/viewport"

import "./select.css"
import { FluidHighlight } from "@/components/ui/fluid-highlight"
import { ChevronDownIcon } from "@/icons/glyphs/ChevronDownIcon";
import { CheckIcon } from "@/icons/glyphs/CheckIcon";
import { ChevronUpIcon } from "@/icons/glyphs/ChevronUpIcon";

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      // No padding of its own: SelectContent already insets its viewport, and
      // stacking both would double the gutter around a grouped list.
      className={cn("scroll-my-1", className)}
      {...props}
    />
  )
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        // `group` existe para que el chevron pueda reaccionar al estado del
        // trigger: sin él la flecha se queda quieta y el panel parece abrirse
        // solo, sin que nada en el control anuncie el cambio.
        "group flex h-10 w-full items-center justify-between rounded-md border border-input bg-surface dark:bg-muted px-3.5 py-2 text-[13px] text-foreground ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:cursor-not-allowed disabled:opacity-50 transition-all data-[state=open]:border-primary/70 [&>span]:line-clamp-1",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground transition-transform duration-300 ease-out-expo group-data-[state=open]:rotate-180 group-data-[state=open]:text-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

/**
 * Por debajo de 1024 px la lista sube desde abajo, a lo ancho y con filas de 48: junto al campo queda
 * lejos del pulgar y con filas de 36. `[data-compact-select]` la fija abajo en select.css, porque
 * Radix coloca su envoltorio con estilos en línea.
 */
const SHEET_CLASS =
  "flex !max-h-[70dvh] w-full !min-w-0 !max-w-none flex-col !rounded-b-none !rounded-t-3xl !border-x-0 !border-b-0 !p-2 !pb-[max(1rem,env(safe-area-inset-bottom))] !transform-none data-[state=open]:!zoom-in-100 data-[state=closed]:!zoom-out-100 data-[state=open]:!slide-in-from-bottom motion-reduce:animate-none"

function SelectContent({
  className,
  children,
  position: positionProp = "item-aligned",
  align = "center",
  collisionPadding = 16,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const compact = useCompactViewport()
  const position = compact ? "popper" : positionProp
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-compact-select={compact || undefined}
        data-align-trigger={position === "item-aligned"}
        collisionPadding={collisionPadding}
        className={cn(
          // rounded-md is 14px here (rounded-xl would be 28px): at that radius
          // the first and last items collide with the curve. The p-1.5 inset is
          // what lets a highlighted item read as a pill instead of a full-bleed bar.
          "relative z-50 max-h-[var(--radix-select-content-available-height)] min-w-[8rem] max-w-[min(24rem,var(--radix-select-content-available-width))] overflow-hidden rounded-md border border-border bg-popover p-1.5 text-popover-foreground shadow-drawer data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          position === "popper" &&
            !compact &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          className,
          compact && SHEET_CLASS
        )}
        position={position}
        {...props}
      >
        {compact ? <span aria-hidden className="mx-auto mb-2 mt-1 h-1 w-9 shrink-0 rounded-full bg-border-strong" /> : null}
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          data-position={position}
          className={cn(
            // `relative` es el bloque contenedor de la píldora, y va en el
            // viewport (no en el Content) porque el viewport ya excluye el
            // p-1.5: medido contra él, el ancho de la píldora coincide con el
            // de los ítems sin restar padding a mano.
            // `popup-cascade` escalona la entrada de los ítems (globals.css).
            "popup-cascade relative data-[position=popper]:w-full data-[position=popper]:min-w-[var(--radix-select-trigger-width)]",
            position === "popper" && ""
          )}
        >
          <FluidHighlight />
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground max-lg:px-3 max-lg:pt-3", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        // The check indicator below is positioned on the RIGHT, so the room for
        // it belongs to pr-, not pl-. Reserving it on the left left every label
        // pushed in behind an empty gutter with the check jammed at the edge.
        // Sin `focus:bg-accent`: el fondo del ítem activo lo pinta la píldora
        // compartida (FluidHighlight), que se desplaza entre ítems. Si el ítem
        // también se pintara el suyo, el destino ya estaría relleno antes de
        // que la píldora llegue y el recorrido no se vería.
        // `z-[1]` mantiene el texto por encima de esa píldora.
        "relative z-[1] flex w-full cursor-default select-none items-center rounded-sm py-2 pl-2.5 pr-8 text-sm outline-none transition-colors duration-150 focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 max-lg:min-h-12 max-lg:pl-3 max-lg:pr-10 max-lg:text-base",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="pointer-events-none motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in-0 motion-safe:duration-200" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
