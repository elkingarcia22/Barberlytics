import * as React from "react"
import { cn } from "@/lib/utils"
import { GlassIcon, type GlassTone, type IconName } from "@/icons"
import { Card } from "@/components/ui/card"

/**
 * Tres formas de decir «aquí no hay nada», según dónde pase:
 * - `default`: la pantalla o la sección entera está vacía. Tarjeta punteada, ilustración y qué hacer.
 * - `filtered`: hay datos, pero nada pasa los filtros o la búsqueda. Sin tarjeta ni ilustración
 *   —el contenedor (la tabla, la lista) ya está— y la acción es quitar los filtros.
 * - `inline`: un hueco dentro de una tarjeta o un panel. Una línea punteada con la acción al lado.
 */
export type EmptyStateVariant = "default" | "filtered" | "inline"

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  /** Concepto del registro de iconos; se pinta como ilustración Glass sobre el título. Solo en `default`. */
  icon?: IconName
  /** Tono del cristal; `brand` sigue al gradiente de marca del tema. */
  iconTone?: GlassTone
  action?: React.ReactNode
  variant?: EmptyStateVariant
}

export function EmptyState({
  title,
  description,
  icon,
  iconTone = "brand",
  action,
  variant = "default",
  className,
  ...props
}: EmptyStateProps) {
  if (variant === "inline") {
    return (
      <div
        data-slot="empty-state"
        data-variant="inline"
        className={cn("flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border px-3 py-2.5", className)}
        {...props}
      >
        <div className="min-w-0">
          <p className="text-sm text-text-muted">{title}</p>
          {description && <p className="text-xs text-text-muted">{description}</p>}
        </div>
        {action}
      </div>
    )
  }

  if (variant === "filtered") {
    return (
      <div
        data-slot="empty-state"
        data-variant="filtered"
        className={cn("flex flex-col items-center gap-3 py-6 text-center", className)}
        {...props}
      >
        <div className="space-y-1">
          <p className="text-sm text-text-muted">{title}</p>
          {description && <p className="max-w-sm text-xs text-text-muted">{description}</p>}
        </div>
        {action}
      </div>
    )
  }

  return (
    <Card
      data-slot="empty-state"
      data-variant="default"
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center border-dashed border-2 bg-surface-subtle",
        className
      )}
      {...props}
    >
      {icon && <GlassIcon name={icon} tone={iconTone} size={64} className="mb-3" />}
      <h3 className="text-lg font-bold text-text-primary mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-text-secondary max-w-sm mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </Card>
  )
}
