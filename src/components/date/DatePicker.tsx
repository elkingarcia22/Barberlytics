import * as React from 'react'
import { CalendarIcon } from "@/icons/glyphs/CalendarIcon";
import { XIcon } from "@/icons/glyphs/XIcon";
import { cn } from '@/lib/utils'
import { useLocale } from '@/i18n'
import { calendarLocale } from './calendarLocale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { CalendarDropdown } from './CalendarDropdown'
import { formatDate, isValidDate, isDateInRange } from './dateUtils'

export interface DatePickerProps {
  /** Selected date value */
  value?: Date | null
  /** Callback when date selection changes */
  onChange?: (date: Date | undefined) => void
  /** Placeholder text when no date is selected */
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
  /** Cuando la fecha es opcional: una × en el campo para quitarla. */
  clearable?: boolean
  /** Mes y año se eligen de una lista: para fechas lejanas, como un nacimiento. */
  pickYear?: boolean
  /** Los pone `Field` al envolverlo: enlazan la etiqueta, la ayuda y el error con el botón. */
  id?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
  /** Additional CSS classes */
  className?: string
  /** Locale for date formatting (default: 'en-US') */
  locale?: string
}

/** Hasta dónde llega la lista de años cuando `minDate` o `maxDate` no la acotan. */
const YEARS_BACK = 100
const YEARS_AHEAD = 10

/**
 * DatePicker - Thema wrapper for single date selection.
 * Combines Popover and Calendar for a date input experience.
 * Uses native Date and Intl.DateTimeFormat.
 *
 * @example
 * ```tsx
 * const [date, setDate] = React.useState<Date>()
 * return (
 *   <DatePicker
 *     value={date}
 *     onChange={setDate}
 *     label="Pick a date"
 *     placeholder="Select a date"
 *   />
 * )
 * ```
 */
export const DatePicker = React.forwardRef<
  HTMLDivElement,
  DatePickerProps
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
  clearable = false,
  pickYear = false,
  id,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  className,
  locale,
}, ref) => {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  // Sin `locale` propio manda el idioma de la aplicación: un date picker que
  // se quedaba en inglés dentro de una interfaz en español era el síntoma más
  // visible de no tener un idioma único.
  const { current, locale: activeLocale, t } = useLocale()
  const intlLocale = locale ?? current.intl
  const dayPickerLocale = calendarLocale(activeLocale)

  // Determine if value is valid and selectable
  const isValidValue = value && isValidDate(value)
  const isValueSelectable = isValidValue
    ? isDateInRange(value, minDate, maxDate)
    : true

  // Format display text
  const displayText = isValidValue && isValueSelectable
    ? formatDate(value, intlLocale)
    : (placeholder ?? t('date.select'))

  // Generate unique ID for accessibility
  const ownId = React.useId()
  const pickerId = id ?? ownId
  const labelId = label ? `${pickerId}-label` : undefined
  const descriptionId = description ? `${pickerId}-description` : undefined
  const errorId = error ? `${pickerId}-error` : undefined

  const handleDateSelect = (date: Date | undefined) => {
    // Validate against min/max constraints
    if (date && !isDateInRange(date, minDate, maxDate)) {
      return
    }
    onChange?.(date)
    setOpen(false)
  }

  const hasError = !!error || ariaInvalid === true
  const isClearable = clearable && !!isValidValue && isValueSelectable && !disabled
  const today = new Date()
  // Abre en el mes de la fecha guardada; sin ella, en el de hoy o en el más cercano que se pueda elegir.
  const openingMonth = isValidValue && isValueSelectable ? value : maxDate && maxDate < today ? maxDate : minDate && minDate > today ? minDate : today
  const yearNavigation = pickYear
    ? {
        captionLayout: 'dropdown' as const,
        startMonth: minDate ?? new Date(today.getFullYear() - YEARS_BACK, 0),
        endMonth: maxDate ?? new Date(today.getFullYear() + YEARS_AHEAD, 11),
        components: { Dropdown: CalendarDropdown },
      }
    : undefined

  return (
    <div ref={ref} className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label
          id={labelId}
          htmlFor={pickerId}
          className={cn(
            'text-sm font-bold leading-none text-foreground',
            disabled && 'opacity-50'
          )}
        >
          {label}
        </label>
      )}

      <div className="relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={triggerRef}
            id={pickerId}
            variant="outline"
            disabled={disabled}
            className={cn(
              // La altura de un campo (Input, selects): en una fila de filtros todos miden lo mismo.
              'h-10 w-full justify-start text-left font-normal',
              !isValidValue && 'text-muted-foreground',
              isClearable && 'pr-10',
              hasError && 'border-destructive text-destructive focus-visible:ring-destructive'
            )}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-invalid={hasError || undefined}
            aria-describedby={[ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined}
            // Con la etiqueta sola, el lector decía «Fecha» sin decir cuál: el propio botón aporta el valor.
            aria-labelledby={labelId && `${labelId} ${pickerId}`}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {displayText}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0 data-open:animate-in data-open:fade-in data-open:slide-in-from-top-2 data-open:zoom-in-100 data-open:duration-moderate data-open:[animation-timing-function:ease-out]" align="start">
          <Calendar
            mode="single"
            defaultMonth={openingMonth}
            {...yearNavigation}
            // Without this the grid keeps react-day-picker's English month and
            // weekday names, so `locale` only reached the trigger text and the
            // popover contradicted it.
            locale={dayPickerLocale}
            selected={isValidValue ? value : undefined}
            onSelect={handleDateSelect}
            disabled={(date: Date) => {
              // Disable dates outside min/max range
              if (minDate && date < minDate) return true
              if (maxDate && date > maxDate) return true
              return false
            }}
          />
        </PopoverContent>
      </Popover>
      {isClearable && (
        <button
          type="button"
          aria-label={t('date.clearOne')}
          onClick={() => {
            onChange?.(undefined)
            triggerRef.current?.focus()
          }}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <XIcon className="size-4" />
        </button>
      )}
      </div>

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

DatePicker.displayName = 'DatePicker'
