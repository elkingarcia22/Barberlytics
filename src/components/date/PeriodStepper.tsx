import * as React from "react"
import type { Locale } from "date-fns"
import { Calendar as CalendarIcon } from "@/icons/glyphs/Calendar"
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft"
import { ChevronRight } from "@/icons/glyphs/ChevronRight"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/**
 * `chip`: un solo control con borde, para la barra de un tablero. `toolbar`: botones sueltos, para la
 * barra de una pantalla operativa. `spread`: las flechas a los extremos y el periodo al centro, a todo
 * el ancho de un cajón.
 */
export type PeriodStepperVariant = "chip" | "toolbar" | "spread"

export interface PeriodStepperPicker {
  selected: Date
  onSelect: (date: Date) => void
  /** Cómo se anuncia el botón de la fecha: «Ir a una fecha». */
  ariaLabel: string
  locale?: Locale
  testId?: string
}

export interface PeriodStepperProps {
  /** El periodo que se mira, ya escrito: «Mié 25 nov», «24 – 30 nov». */
  label: string
  /** Una línea apagada encima del periodo. Solo en `spread`. */
  caption?: string
  /** Una marca junto al periodo: festivo, cierre. */
  badge?: React.ReactNode
  /** Retrocede (-1) o avanza (1) un periodo. */
  onStep: (direction: 1 | -1) => void
  previousLabel: string
  nextLabel: string
  nextDisabled?: boolean
  /** Con esto el periodo es un botón que abre el calendario para saltar a una fecha. */
  picker?: PeriodStepperPicker
  /** «Hoy», que solo se pasa cuando no se está mirando hoy. */
  today?: { label: string; onSelect: () => void; testId?: string }
  variant?: PeriodStepperVariant
  className?: string
  testId?: string
}

/**
 * Las flechas y el periodo: la parte de moverse en el tiempo, sin elegir el grano. `PeriodNavigator`
 * la monta con su selector de día, semana y mes; una pantalla con sus propias vistas la usa sola.
 */
export function PeriodStepper({ label, caption, badge, onStep, previousLabel, nextLabel, nextDisabled = false, picker, today, variant = "chip", className, testId }: PeriodStepperProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const isToolbar = variant === "toolbar"
  const arrow = isToolbar ? ({ variant: "outline", size: "icon" } as const) : ({ variant: "ghost", size: "icon-sm" } as const)

  const period = picker ? (
    <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant={isToolbar ? "outline" : "ghost"} className={cn("justify-between", isToolbar && "min-w-[10.5rem]")} aria-label={picker.ariaLabel} data-testid={picker.testId}>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="font-semibold">{label}</span>
            {badge}
          </span>
          <CalendarIcon className="text-text-muted" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          locale={picker.locale}
          selected={picker.selected}
          onSelect={(next) => {
            if (!next) return
            picker.onSelect(next)
            setPickerOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  ) : (
    <span className={cn("flex min-w-0 flex-col items-center", variant === "spread" && "flex-1")}>
      {caption && <span className="text-xs text-text-muted">{caption}</span>}
      <span className={cn("flex items-center gap-1.5 whitespace-nowrap px-2 text-sm font-semibold text-text-primary", variant === "spread" && "first-letter:uppercase")} aria-live="polite">
        {label}
        {badge}
      </span>
    </span>
  )

  const steps = (
    <div
      className={cn(
        "flex items-center",
        variant === "chip" && "gap-0.5 rounded-lg border border-border/60 bg-surface p-0.5",
        isToolbar && "gap-1",
        variant === "spread" && "w-full justify-between gap-2"
      )}
    >
      <Button type="button" {...arrow} aria-label={previousLabel} onClick={() => onStep(-1)}>
        <ChevronLeft />
      </Button>
      {period}
      <Button type="button" {...arrow} aria-label={nextLabel} disabled={nextDisabled} onClick={() => onStep(1)}>
        <ChevronRight />
      </Button>
    </div>
  )

  return (
    <div className={cn("flex items-center", isToolbar ? "gap-1" : "gap-inline", className)} data-testid={testId}>
      {steps}
      {today && (
        <Button type="button" variant="outline" size={isToolbar ? "default" : "sm"} onClick={today.onSelect} data-testid={today.testId}>
          {today.label}
        </Button>
      )}
    </div>
  )
}
