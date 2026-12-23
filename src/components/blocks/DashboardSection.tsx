import * as React from "react"
import { LoadingRegion } from "@/components/feedback/Skeletons"
import { SectionHeader } from "@/components/utility/SectionHeader"
import { cn } from "@/lib/utils"
import { DashboardPartContext } from "./dashboardPartContext"

export interface DashboardSectionProps {
  /** Qué pregunta responde este grupo de gráficas. */
  title: string
  description?: string
  /** A la derecha del título: un filtro o un enlace que vale para toda la sección. */
  actions?: React.ReactNode
  /** Para llegar con un enlace: `#ritmo`. */
  id?: string
  className?: string
  testId?: string
  children: React.ReactNode
}

/**
 * DASHBOARD SECTION
 *
 * Un grupo de gráficas que responden lo mismo, con su título liviano encima. No es una tarjeta: las
 * tarjetas son las de dentro.
 */
export function DashboardSection({ title, description, actions, id, className, testId, children }: DashboardSectionProps) {
  const titled = React.useContext(DashboardPartContext)
  return (
    <section id={id} className={cn("flex min-w-0 scroll-mt-24 flex-col gap-stack", className)} aria-label={title} data-slot="dashboard-section" data-testid={testId}>
      {titled ? (
        actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : (
        <SectionHeader
          title={title}
          description={description}
          actions={actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : undefined}
          className="flex-col items-start gap-2 border-0 pb-0 sm:flex-row sm:items-end"
        />
      )}
      {children}
    </section>
  )
}

export interface DashboardGridProps {
  /** Mientras llegan las gráficas, lo de dentro son sus siluetas: se anuncia una sola vez. */
  loading?: boolean
  className?: string
  testId?: string
  children: React.ReactNode
}

/** La rejilla de un tablero: doce columnas en computador, una en celular. Cada tarjeta dice cuántas ocupa con `lg:col-span-*`. */
export function DashboardGrid({ loading = false, className, testId, children }: DashboardGridProps) {
  const classes = cn("grid min-w-0 grid-cols-1 gap-stack lg:grid-cols-12", className)
  if (loading)
    return (
      <LoadingRegion className={classes} data-testid={testId}>
        {children}
      </LoadingRegion>
    )
  return (
    <div className={classes} data-slot="dashboard-grid" data-testid={testId}>
      {children}
    </div>
  )
}
