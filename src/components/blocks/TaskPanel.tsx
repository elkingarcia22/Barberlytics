import type * as React from "react"
import { PanelFooter } from "@/components/overlays/PanelFooter"
import { SidePanelShell, type SidePanelShellProps } from "@/components/overlays/SidePanelShell"
import { PanelCard, PanelCardHead, type PanelCardTone } from "@/components/panel"
import { Spinner } from "@/components/feedback/Spinner"
import { Text } from "@/components/typography"
import { Button } from "@/components/ui/button"

export interface TaskHead {
  /** Qué se está haciendo: «Venta sin cita». */
  eyebrow: string
  /** Lo que va quedando, en grande: la hora, el total, cuántos faltan. Cambia al elegir. */
  title: React.ReactNode
  /** Una línea: qué falta o con quién. */
  lead?: React.ReactNode
  aside?: React.ReactNode
}

export interface TaskAction {
  /** Lo que va a pasar, con su dato: «Cobrar US$ 45». Si falta algo, dice qué. */
  label: string
  icon?: React.ReactNode
  onClick: () => void
  disabled?: boolean
  pending?: boolean
  /** `outline` cuando lo principal del panel es leer y esto lleva a otra pantalla. */
  variant?: "default" | "outline"
  testId?: string
}

export interface TaskCardProps {
  head: TaskHead
  /** El color del momento. */
  tone?: PanelCardTone
  /** Encima del botón: el total de lo que se va a hacer. `quiet` si es un dato menor (el impuesto). */
  summary?: { label: string; value: string; quiet?: boolean; testId?: string } | null
  /** El único botón principal. Sin él, el panel solo se lee. */
  action?: TaskAction | null
  /** Otra forma de terminar lo mismo («Agendar y cobrar»), debajo del principal y con menos peso. */
  secondary?: Omit<TaskAction, "variant"> | null
  testId?: string
  children?: React.ReactNode
}

/** La tarea sin su panel: la tarjeta con lo que va quedando, las preguntas y el botón fijo al pie. Para un panel que ya existe. */
export function TaskCard({ head, tone, summary, action, secondary, testId, children }: TaskCardProps) {
  return (
    <PanelCard tone={tone} testId={testId}>
      <PanelCardHead eyebrow={head.eyebrow} title={head.title} lead={head.lead} aside={head.aside} />
      {children}
      {(summary || action) && (
        <PanelFooter>
          {summary && (
            <div className="flex items-baseline justify-between gap-3" data-testid={summary.testId}>
              <Text size="sm" tone="muted">
                {summary.label}
              </Text>
              <Text size={summary.quiet ? "sm" : "lg"} weight={summary.quiet ? undefined : "semibold"} tabular>
                {summary.value}
              </Text>
            </div>
          )}
          {action && (
            <Button type="button" size="lg" variant={action.variant} className="w-full max-lg:h-auto max-lg:min-h-12 max-lg:whitespace-normal max-lg:py-2" onClick={action.onClick} disabled={action.disabled || action.pending} data-testid={action.testId}>
              {action.pending ? <Spinner /> : action.icon}
              {action.label}
            </Button>
          )}
          {secondary && (
            <Button type="button" size="lg" variant="outline" className="w-full max-lg:h-auto max-lg:min-h-12 max-lg:whitespace-normal max-lg:py-2" onClick={secondary.onClick} disabled={secondary.disabled || secondary.pending} data-testid={secondary.testId}>
              {secondary.pending ? <Spinner /> : secondary.icon}
              {secondary.label}
            </Button>
          )}
        </PanelFooter>
      )}
    </PanelCard>
  )
}

export interface TaskPanelProps extends Omit<TaskCardProps, "testId">, Pick<SidePanelShellProps, "open" | "onOpenChange" | "loading" | "size" | "compactAs" | "compactCancelLabel" | "closeDisabled" | "confirmDiscard"> {
  /** El nombre del panel, en su cabecera. */
  title: string
  /** Lo que se abrió desde dentro: ocupa el panel en lugar de la tarea. Con `PanelSubpage`. */
  subpage?: React.ReactNode
  /** `data-testid` del cuerpo y de la tarjeta. */
  testId?: string
  cardTestId?: string
}

/**
 * TASK PANEL
 *
 * Hacer una cosa al lado de la página: una tarjeta que va diciendo cómo queda, unas preguntas y un solo
 * botón al pie. Es la forma de «Crear cita», de las ventas, de los huecos y de la fila. En celular sube
 * desde abajo.
 */
export function TaskPanel({ open, onOpenChange, loading, size = "lg", title, subpage, testId, cardTestId, compactAs, compactCancelLabel, closeDisabled, confirmDiscard, ...card }: TaskPanelProps) {
  return (
    <SidePanelShell open={open} onOpenChange={onOpenChange} size={size} title={title} loading={loading} compactAs={compactAs} compactCancelLabel={compactCancelLabel} closeDisabled={closeDisabled} confirmDiscard={confirmDiscard}>
      {subpage ?? (
        <div data-testid={testId}>
          <TaskCard {...card} testId={cardTestId} />
        </div>
      )}
    </SidePanelShell>
  )
}
