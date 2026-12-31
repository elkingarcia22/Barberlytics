import * as React from 'react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface PeriodSelectorOption {
  label: string
  value: string
  description?: string
}

export interface PeriodSelectorProps {
  /** Selected period value */
  value?: string
  /** Callback when period changes */
  onChange?: (value: string) => void
  /** Predefined period options */
  options?: PeriodSelectorOption[]
  /** Whether the selector is disabled */
  disabled?: boolean
  /** Label for accessibility and UI */
  label?: string
  /** El nombre del campo cuando la etiqueta está fuera del componente. */
  'aria-labelledby'?: string
  /** Helper text below the input */
  description?: string
  /** Error message - shows error state if present */
  error?: string
  /** Placeholder text when no value is selected */
  placeholder?: string
  /** Additional CSS classes */
  className?: string
}

/** Los periodos de siempre; el rótulo sale del idioma activo. */
const DEFAULT_PERIODS = [
  { value: 'today', key: 'date.period.today' },
  { value: 'yesterday', key: 'date.period.yesterday' },
  { value: 'last_7_days', key: 'date.period.last7Days' },
  { value: 'last_30_days', key: 'date.period.last30Days' },
  { value: 'this_month', key: 'date.period.thisMonth' },
  { value: 'last_month', key: 'date.period.lastMonth' },
  { value: 'this_quarter', key: 'date.period.thisQuarter' },
  { value: 'this_year', key: 'date.period.thisYear' },
  { value: 'custom', key: 'date.period.custom' },
] as const

/**
 * PeriodSelector - Thema component for selecting predefined time periods.
 * Uses a Select component for B2B enterprise style.
 */
export function PeriodSelector({
  value,
  onChange,
  options,
  disabled = false,
  label,
  description,
  error,
  placeholder,
  className,
  'aria-labelledby': labelledBy,
}: PeriodSelectorProps) {
  const t = useT()
  const id = React.useId()
  const hasError = !!error
  const items = options ?? DEFAULT_PERIODS.map((period) => ({ value: period.value, label: t(period.key) }) as PeriodSelectorOption)

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className={cn('text-sm font-medium text-foreground', disabled && 'opacity-50')}>
          {label}
        </label>
      )}

      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          aria-labelledby={labelledBy}
          aria-label={label || labelledBy ? undefined : (placeholder ?? t('date.selectPeriod'))}
          aria-invalid={hasError || undefined}
          className={cn(
            'h-10 px-3 w-full',
            hasError && 'border-destructive ring-destructive/20',
            className
          )}
        >
          <SelectValue placeholder={placeholder ?? t('date.selectPeriod')} />
        </SelectTrigger>
        <SelectContent>
          {items.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex flex-col gap-0.5">
                <span>{option.label}</span>
                {option.description && (
                  <span className="text-micro text-muted-foreground leading-none lg:line-clamp-1">
                    {option.description}
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {description && !error && (
        <p className="text-xs text-muted-foreground lg:line-clamp-1">{description}</p>
      )}
      {error && (
        <p className="text-xs text-destructive font-medium">{error}</p>
      )}
    </div>
  )
}
