import * as React from "react"
import { ThemaTabs } from "@/components/navigation/ThemaTabs"
import { useCompactViewport } from "@/lib/viewport"
import { cn } from "@/lib/utils"
import { DashboardPartContext } from "./dashboardPartContext"

export interface DashboardPart {
  id: string
  /** Una o dos palabras: es lo que dice la pestaña. */
  label: string
  content: React.ReactNode
}

export interface DashboardPartsProps {
  /** En orden. Una que no toca (`false`: no hay permiso) se salta. */
  parts: readonly (DashboardPart | false | null | undefined)[]
  /** La parte con la que abre en el teléfono; por defecto, la primera. */
  defaultPart?: string
  /** La parte abierta, si la decide quien lo monta: un enlace que lleva a una de ellas. Va con `onPartChange`. */
  part?: string
  onPartChange?: (id: string) => void
  className?: string
  testId?: string
}

/**
 * DASHBOARD PARTS
 *
 * Un tablero largo, por partes. En computador salen todas, una debajo de otra, como siempre. Por debajo de 1024 px se
 * ve una a la vez, con una tira de pestañas encima: cambiar de tema es un toque y no diez pantallas de scroll. Las
 * cifras que responden de un vistazo van antes, fuera de las partes.
 */
export function DashboardParts(props: DashboardPartsProps) {
  const compact = useCompactViewport()
  if (compact) return <DashboardPartTabs {...props} />
  return (
    <>
      {props.parts.map((part) => part && <React.Fragment key={part.id}>{part.content}</React.Fragment>)}
    </>
  )
}

/** La cara de `DashboardParts` en pantalla chica. Suelta, solo para la documentación: en una pantalla va `DashboardParts`. */
export function DashboardPartTabs({ parts, defaultPart, part, onPartChange, className, testId }: DashboardPartsProps) {
  const [picked, setPicked] = React.useState<string | null>(null)
  const shown = parts.filter((item): item is DashboardPart => Boolean(item))
  if (shown.length === 0) return null
  if (shown.length === 1) return <>{shown[0].content}</>
  const pick = (id: string) => {
    setPicked(id)
    onPartChange?.(id)
  }
  // Una parte que deja de estar (cambió el permiso o el filtro) no deja la pantalla en blanco.
  const current = shown.find((item) => item.id === (part ?? picked ?? defaultPart)) ?? shown[0]
  return (
    <div className={cn("flex min-w-0 flex-col gap-stack", className)} data-slot="dashboard-parts" data-testid={testId}>
      {/* La tira recorta la zona de toque invisible de las pestañas: con el dedo crecen de verdad. */}
      <ThemaTabs scrollable className="mb-0 pointer-coarse:[&_[role=tab]]:h-9 pointer-coarse:[&_[role=tablist]]:h-11" tabs={shown.map(({ id, label }) => ({ id, label }))} activeTabId={current.id} onTabChange={pick} />
      <DashboardPartContext.Provider value>{current.content}</DashboardPartContext.Provider>
    </div>
  )
}
