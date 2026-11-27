import * as React from 'react'
import { CalendarIcon } from 'lucide-react'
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
}, ref) => {
  const [open, setOpen] = React.useState(false)
  // Sin `locale` propio manda el idioma de la aplicación.
  const { current, t } = useLocale()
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
  const displayText = hasRange && isFromSelectable && isToSelectable
    ? formatDateRange(value?.from, value?.to, intlLocale)
    : (placeholder ?? t('date.selectRange'))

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
              !hasRange && 'text-muted-foreground',
              hasError && 'border-destructive text-destructive focus-visible:ring-destructive'
            )}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-describedby={[descriptionId, errorId].filter(Boolean).join(' ') || undefined}
            aria-labelledby={labelId}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {displayText}
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-auto p-0 data-open:animate-in data-open:fade-in data-open:slide-in-from-top-2 data-open:zoom-in-100 data-open:duration-200 data-open:[animation-timing-function:ease-out]"
          align="start"
          sideOffset={8}
        >
          <Calendar
            mode="range"
            selected={
              value?.from || value?.to
                ? { from: value.from, to: value.to }
                : undefined
            }
            onSelect={handleRangeChange}
            disabled={(date: any) => {
              // Disable dates outside min/max range
              if (minDate && date < minDate) return true
              if (maxDate && date > maxDate) return true
              return false
            }}
            numberOfMonths={2}
          />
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
