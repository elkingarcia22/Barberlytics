import * as React from "react"
import type { Locale } from "date-fns"
import { Calendar as CalendarIcon } from "@/icons/glyphs/Calendar"
import { ChevronDown } from "@/icons/glyphs/ChevronDown"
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
  /**
   * La fecha solo abre y cierra; el calendario lo pinta quien monta, debajo de la fila, y empuja el contenido.
   * `id` es el de ese panel. Sin esto, el calendario sale flotando.
   */
  panel?: { id: string; open: boolean; onOpenChange: (open: boolean) => void }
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
  /** `touch`: botones de 44 px, para la fila de control de una pantalla en el teléfono. Con `spread` y `picker`. */
  size?: "default" | "touch"
  className?: string
  testId?: string
}

/**
 * Las flechas y el periodo: la parte de moverse en el tiempo, sin elegir el grano. `PeriodNavigator`
 * la monta con su selector de día, semana y mes; una pantalla con sus propias vistas la usa sola.
 */
export function PeriodStepper({ label, caption, badge, onStep, previousLabel, nextLabel, nextDisabled = false, picker, today, variant = "chip", size = "default", className, testId }: PeriodStepperProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const isToolbar = variant === "toolbar"
  const isTouch = size === "touch"
  const arrow = isToolbar ? ({ variant: "outline", size: "icon" } as const) : ({ variant: "ghost", size: "icon-sm" } as const)
  const arrowClass = cn(isTouch && "size-11 shrink-0 rounded-full")

  const panel = picker?.panel
  const trigger = picker && (
    <Button type="button" variant={isToolbar ? "outline" : "ghost"} className={cn("justify-between", isToolbar && "min-w-[10.5rem]", isTouch && "h-11 min-w-0 flex-1 justify-center px-1 text-sm max-[399px]:[&:has([data-badge]:not(:empty))>svg]:hidden")} aria-label={isTouch ? `${label}. ${picker.ariaLabel}` : picker.ariaLabel} data-testid={picker.testId} {...(panel && { "aria-expanded": panel.open, "aria-controls": panel.id, onClick: () => panel.onOpenChange(!panel.open) })}>
      <span className="flex min-w-0 items-center gap-1.5">
        <span className={cn("font-semibold", isTouch && "truncate")}>{label}</span>
        {/* Con marca, en un teléfono estrecho la flecha cede su sitio: si no, se corta la fecha. */}
        <span data-badge className="contents">{badge}</span>
      </span>
      {isTouch ? <ChevronDown className={cn("shrink-0 text-text-muted transition-transform duration-moderate motion-reduce:transition-none", (panel?.open ?? pickerOpen) && "rotate-180")} /> : <CalendarIcon className="text-text-muted" />}
    </Button>
  )

  const period = panel ? (
    trigger
  ) : picker ? (
    <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={isTouch ? "center" : "start"} className="w-auto p-0">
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
        // Con el dedo, separados: a 4 px la zona de toque de un botón tapa la del vecino y no llega a 44 px.
        isToolbar && "gap-1 pointer-coarse:gap-3",
        variant === "spread" && "w-full justify-between gap-2",
        isTouch && "min-w-0 flex-1 gap-0"
      )}
    >
      <Button type="button" {...arrow} className={arrowClass} aria-label={previousLabel} onClick={() => onStep(-1)}>
        <ChevronLeft />
      </Button>
      {period}
      <Button type="button" {...arrow} className={arrowClass} aria-label={nextLabel} disabled={nextDisabled} onClick={() => onStep(1)}>
        <ChevronRight />
      </Button>
    </div>
  )

  return (
    <div className={cn("flex items-center", isToolbar ? "gap-1 pointer-coarse:gap-3" : "gap-inline", className)} data-testid={testId}>
      {steps}
      {today && (
        <Button type="button" variant="outline" size={isToolbar ? "default" : "sm"} className={cn(isTouch && "h-11 shrink-0 px-3")} onClick={today.onSelect} data-testid={today.testId}>
          {today.label}
        </Button>
      )}
    </div>
  )
}
