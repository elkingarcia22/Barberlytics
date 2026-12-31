import * as React from "react"
import { cn } from "@/lib/utils"

interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  actions?: React.ReactNode
  eyebrow?: string
}

/**
 * SectionHeader
 * 
 * Standard header for internal sections of a page.
 * Provides clear hierarchy with support for titles, descriptions, eyebrows and action slots.
 */
export function SectionHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
  ...props
}: SectionHeaderProps) {
  return (
    // En el teléfono la descripción va debajo, a lo ancho: al lado de un botón quedaba en una columna de tres palabras.
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b pb-4 lg:grid",
        actions ? "lg:grid-cols-[minmax(0,1fr)_auto]" : "lg:grid-cols-1",
        className,
      )}
      {...props}
    >
      <div className="min-w-[min(10rem,100%)] flex-1 space-y-1">
        {eyebrow && <p className="text-xs font-semibold text-muted-foreground">{eyebrow}</p>}
        <h3 className="text-lg font-semibold tracking-tight text-foreground">{title}</h3>
      </div>
      {description && <p className="text-sm text-muted-foreground max-lg:order-last max-lg:w-full lg:col-start-1 lg:line-clamp-1">{description}</p>}
      {actions && (
        <div className={cn("flex items-center gap-2 lg:col-start-2 lg:row-start-1 lg:self-end", description && "lg:row-span-2")}>{actions}</div>
      )}
    </div>
  )
}
