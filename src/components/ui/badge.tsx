import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-[[data-icon=inline-end]]:pr-1.5 has-[[data-icon=inline-start]]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:!size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a&]:hover:bg-muted [a&]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        neutral: "bg-muted/50 text-muted-foreground border-border/50 [a&]:hover:bg-muted",
        /*
         * Variantes semánticas, con el mismo tinte al 10-15 % que usa el resto
         * del sistema para un estado (ver AttentionStrip y lib/tone). Existen
         * porque `StatusBadge` las pedía desde el principio: al no estar, sus
         * chips salían sin fondo ni color y un `any` en su mapa lo tapaba.
         */
        positive: "bg-status-positive/10 text-success-text border-status-positive/20 [a&]:hover:bg-status-positive/15",
        /* Un aviso leve (amarillo), un escalón por debajo de `warning` (naranja) y `negative` (rojo). */
        caution: "bg-status-caution/15 text-caution-text border-status-caution/25 [a&]:hover:bg-status-caution/20",
        warning: "bg-status-warning/15 text-warning-text border-status-warning/25 [a&]:hover:bg-status-warning/20",
        negative: "bg-status-negative/10 text-destructive-text border-status-negative/20 [a&]:hover:bg-status-negative/15",
        info: "bg-status-info/10 text-info-text border-status-info/20 [a&]:hover:bg-status-info/15",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
