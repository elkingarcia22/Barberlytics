import * as React from 'react'
import { CalendarIcon } from "@/icons/glyphs/CalendarIcon";
import type { DateRange } from 'react-day-picker'

import { cn } from '@/lib/utils'
import { useLocale } from '@/i18n'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { calendarLocale } from './calendarLocale'
import { formatDateRange, isValidDate, isDateInRange } from './dateUtils'

export interface DateRangePickerProps {
  /** Selected date range value */
  value?: { from?: Date; to?: Date } | null
  /** Callback when date range changes */
  onChange?: (range: { from?: Date; to?: Date } | undefined) => void
  /** Placeholder text when no range is selected */
  placeholder?: string
  /** Whether the picker is disabled */
  disabled?: boolean
  /** Label for accessibility and UI */
  label?: string
  /** Helper text below the input */
  description?: string
  /** Error message - shows error state if present */
  error?: string
  /** Minimum selectable date (inclusive) */
  minDate?: Date
  /** Maximum selectable date (inclusive) */
  maxDate?: Date
  /** Additional CSS classes */
  className?: string
  /** Locale for date formatting (default: 'en-US') */
  locale?: string
  /**
   * `sm` (32 px) para la cabecera de una tabla, donde todos los controles miden
   * lo mismo que el buscador; `default` (40 px), la altura de un campo.
   */
  size?: 'default' | 'sm'
  /**
   * Atajos de periodo dentro del mismo filtro («1 mes», «Trimestre», «Este año»…): una columna a la izquierda del
   * calendario. Elegir uno avisa por `onPresetChange` y cierra; elegir días en el calendario sigue avisando por
   * `onChange`. Así un solo control sirve para lo rápido y para lo personalizado.
   */
  presets?: readonly DateRangePreset[]
  /** El atajo puesto, si el periodo sale de uno; manda sobre `value` en el texto del botón. */
  preset?: string | null
  onPresetChange?: (id: string) => void
  /** El título de la columna de atajos. */
  presetsLabel?: string
}

export interface DateRangePreset {
  id: string
  label: string
}

/**
 * DateRangePicker - Thema wrapper for date range selection.
 * Combines Popover and Calendar for a date range input experience.
 * Uses native Date and Intl.DateTimeFormat.
 *
 * @example
 * ```tsx
 * const [range, setRange] = React.useState<{ from?: Date; to?: Date }>()
 * return (
 *   <DateRangePicker
 *     value={range}
 *     onChange={setRange}
 *     label="Pick a date range"
 *     placeholder="Select a range"
 *   />
 * )
 * ```
 */
export const DateRangePicker = React.forwardRef<
  HTMLDivElement,
  DateRangePickerProps
>(({
  value,
  onChange,
  placeholder,
  disabled = false,
  label,
  description,
  error,
  minDate,
  maxDate,
  className,
  locale,
  size = 'default',
  presets,
  preset = null,
  onPresetChange,
  presetsLabel,
}, ref) => {
  const [open, setOpen] = React.useState(false)
  // Sin `locale` propio manda el idioma de la aplicación.
  const { current, locale: activeLocale, t } = useLocale()
  const intlLocale = locale ?? current.intl

  // Validate range values
  const isValidFrom = value?.from ? isValidDate(value.from) : false
  const isValidTo = value?.to ? isValidDate(value.to) : false
  const hasRange = isValidFrom || isValidTo

  // Check if dates are selectable
  const isFromSelectable = isValidFrom && value?.from
    ? isDateInRange(value.from, minDate, maxDate)
    : true
  const isToSelectable = isValidTo && value?.to
    ? isDateInRange(value.to, minDate, maxDate)
    : true

  // Format display text
  const activePreset = presets?.find((item) => item.id === preset)
  const displayText = activePreset
    ? activePreset.label
    : hasRange && isFromSelectable && isToSelectable
      ? formatDateRange(value?.from, value?.to, intlLocale)
      : (placeholder ?? t('date.selectRange'))
  const pickPreset = (id: string) => {
    onPresetChange?.(id)
    setOpen(false)
  }

  // Generate unique ID for accessibility
  const pickerId = React.useId()
  const labelId = label ? `${pickerId}-label` : undefined
  const descriptionId = description ? `${pickerId}-description` : undefined
  const errorId = error ? `${pickerId}-error` : undefined

  const handleRangeChange = (next: DateRange | undefined, clicked?: Date) => {
    // Con un rango ya completo, el clic empieza uno nuevo en ese día en vez de mover un extremo y cerrarse: así se
    // elige «del 2 al 20» con dos clics aunque el campo ya trajera un periodo. Vacío, igual: el calendario devuelve
    // un rango de un día y el campo se cerraría sin dejar elegir el final.
    const restart = Boolean(clicked && (!isValidFrom || isValidTo))
    const range: DateRange | undefined = restart ? { from: clicked, to: undefined } : next
    // Validate dates against constraints
    if (range?.from && !isDateInRange(range.from, minDate, maxDate)) {
      return
    }
    if (range?.to && !isDateInRange(range.to, minDate, maxDate)) {
      return
    }

    onChange?.(range ? { from: range.from, to: range.to } : undefined)

    // Close popover only when both dates are selected
    if (range?.from && range?.to) {
      setOpen(false)
    }
  }

  const hasError = !!error

  return (
    <div ref={ref} className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label
          id={labelId}
          htmlFor={pickerId}
          className={cn(
            'text-sm font-medium text-foreground',
            disabled && 'opacity-50'
          )}
        >
          {label}
        </label>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={pickerId}
            variant="outline"
            disabled={disabled}
            className={cn(
              // La altura de un campo (Input, selects): en una fila de filtros todos miden lo mismo.
              'w-full justify-start text-left font-normal',
              size === 'sm' ? 'h-8 text-sm' : 'h-10',
              !hasRange && !activePreset && 'text-muted-foreground',
              hasError && 'border-destructive text-destructive focus-visible:ring-destructive'
            )}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-describedby={[descriptionId, errorId].filter(Boolean).join(' ') || undefined}
            // Con la etiqueta sola, el lector decía «Fecha» sin decir cuál: el propio botón aporta el valor.
            aria-labelledby={labelId && `${labelId} ${pickerId}`}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span className="truncate">{displayText}</span>
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-auto p-0 data-open:animate-in data-open:fade-in data-open:slide-in-from-top-2 data-open:zoom-in-100 data-open:duration-moderate data-open:[animation-timing-function:ease-out]"
          align="start"
          sideOffset={8}
        >
          <div className="flex flex-col sm:flex-row">
          {presets && presets.length > 0 && (
            <div role="group" aria-label={presetsLabel} className="flex flex-row gap-1 overflow-x-auto border-b border-border/60 p-2 sm:w-40 sm:flex-col sm:border-b-0 sm:border-r">
              {presetsLabel && <p className="hidden px-2 pb-1 pt-1 text-xs font-medium text-text-muted sm:block">{presetsLabel}</p>}
              {presets.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={item.id === preset ? 'secondary' : 'ghost'}
                  aria-pressed={item.id === preset}
                  className="shrink-0 justify-start"
                  onClick={() => pickPreset(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          )}
          <Calendar
            mode="range"
            locale={calendarLocale(activeLocale)}
            selected={
              value?.from || value?.to
                ? { from: value.from, to: value.to }
                : undefined
            }
            onSelect={handleRangeChange}
            disabled={(date: Date) => {
              // Disable dates outside min/max range
              if (minDate && date < minDate) return true
              if (maxDate && date > maxDate) return true
              return false
            }}
            numberOfMonths={2}
          />
          </div>
        </PopoverContent>
      </Popover>

      {description && (
        <p
          id={descriptionId}
          className="text-xs text-muted-foreground"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          className="text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
})

DateRangePicker.displayName = 'DateRangePicker'
