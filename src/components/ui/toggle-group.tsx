import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import { type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

/*
 * El grupo fija `variant` y `size` una vez y cada ítem los hereda por
 * contexto (patrón shadcn): así una barra de formato no repite las props en
 * cada botón y no puede quedar con tamaños mezclados.
 */
const ToggleGroupContext = React.createContext<VariantProps<typeof toggleVariants>>({
  size: "default",
  variant: "default",
})

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/toggle-group flex w-fit items-center rounded-lg data-[variant=outline]:shadow-card",
        // `segmented`: la pista del segmentado; las fichas van sueltas para que dos elegidas seguidas no se fundan.
        "data-[variant=segmented]:gap-1 data-[variant=segmented]:bg-tab-track data-[variant=segmented]:p-1",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)
  const resolvedVariant = context.variant ?? variant
  const resolvedSize = context.size ?? size

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        toggleVariants({ variant: resolvedVariant, size: resolvedSize }),
        /*
         * Dentro del grupo los ítems se pegan: sin radio en el medio, con
         * radio solo en los extremos, y con los bordes de `outline` solapados
         * un píxel para que la línea entre dos ítems no se vea doble.
         */
        "min-w-0 flex-1 shrink-0 rounded-none shadow-none first:rounded-l-lg last:rounded-r-lg focus-visible:z-raised data-[variant=outline]:[&:not(:first-child)]:-ml-px",
        // En el segmentado cada ficha conserva su radio y la medida de las del `SegmentedControl`.
        // Con dedo crecen de verdad: van pegados y la zona invisible de 44 px taparía al vecino.
        "pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:after:content-none",
        "data-[variant=segmented]:rounded-md data-[variant=segmented]:first:rounded-md data-[variant=segmented]:last:rounded-md data-[variant=segmented]:flex-initial data-[variant=segmented]:px-3 data-[size=sm]:data-[variant=segmented]:text-caption",
        className
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
