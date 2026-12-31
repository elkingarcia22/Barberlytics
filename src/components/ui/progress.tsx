import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

type ProgressColor = "primary" | "success" | "warning" | "destructive"

const colorMap: Record<ProgressColor, string> = {
  primary: "bg-primary",
  success: "bg-[hsl(var(--success))]",
  warning: "bg-[hsl(var(--warning))]",
  destructive: "bg-destructive",
}

/** Una barra sin nombre se anuncia como «42 %» sin decir de qué: o lo lleva, o es decorativa junto a su cifra. */
type ProgressName = { "aria-label": string } | { "aria-labelledby": string } | { "aria-hidden": true | "true" }

function Progress({
  className,
  value,
  color = "primary",
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  color?: ProgressColor
} & ProgressName) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative flex h-2 w-full items-center overflow-x-hidden rounded-full bg-muted dark:bg-white/10",
        className
      )}
      {...props}
      /* Radix necesita el valor para dar `aria-valuenow`; sin él, la barra se anuncia como indeterminada. */
      value={value}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("size-full flex-1 rounded-full transition", colorMap[color])}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
