import { CheckCircle2 } from "@/icons/glyphs/CheckCircle2";
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Field } from '@/components/forms/Field'
import type { SelectionOption, SelectionColumns } from './selectionTypes'

/**
 * En una sola columna la tarjeta se acuesta: icono, texto y badge en una fila, como en la app. De pie gastaba casi
 * el doble de alto y dejaba las demás opciones fuera de la pantalla. Una columna es: bajo 640 px siempre, y con
 * `columns={1}` en toda la pantalla chica.
 */
const LYING = {
  phone: { card: 'max-sm:flex-row max-sm:items-start max-sm:gap-3 max-sm:p-4', header: 'max-sm:contents', badge: 'max-sm:order-1 max-sm:mr-4', label: 'max-sm:whitespace-normal', description: 'max-sm:mt-0.5 max-sm:line-clamp-none' },
  compact: { card: 'max-lg:flex-row max-lg:items-start max-lg:gap-3 max-lg:p-4', header: 'max-lg:contents', badge: 'max-lg:order-1 max-lg:mr-4', label: 'max-lg:whitespace-normal', description: 'max-lg:mt-0.5 max-lg:line-clamp-none' },
}

export interface CardSelectionProps {
  /** Array of selectable options */
  options: SelectionOption[]
  /** Current selected value */
  value?: string
  /** Callback when selection changes */
  onChange?: (value: string) => void
  /** Number of columns in the grid */
  columns?: SelectionColumns
  /** Whether the entire control is disabled */
  disabled?: boolean
  /** Label for the control group */
  label?: string
  /** Description for the control group */
  description?: string
  /** Error message to display */
  error?: string
  /** Additional CSS classes for the container */
  className?: string
}

/**
 * CardSelection - Thema component for choosing one option from a set of cards.
 * Uses semantic button elements for accessibility.
 */
export function CardSelection({
  options,
  value,
  onChange,
  columns = 3,
  disabled = false,
  label,
  description,
  error,
  className,
}: CardSelectionProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns]
  const lying = columns === 1 ? LYING.compact : LYING.phone

  return (
    <Field
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      className={className}
    >
      <div className={cn('grid gap-4 mt-2', gridCols)}>
        {options.map((option) => {
          const isSelected = value === option.value
          const isDisabled = disabled || option.disabled
          const Icon = option.icon

          return (
            <button
              key={option.value}
              type="button"
              disabled={isDisabled}
              onClick={() => onChange?.(option.value)}
              className={cn(
                'group relative flex flex-col text-left p-0 rounded-xl outline-none transition duration-moderate focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                isDisabled && 'cursor-not-allowed'
              )}
              aria-checked={isSelected}
              role="radio"
            >
              <Card className={cn(
                'flex flex-col w-full h-full p-5 border transition duration-moderate',
                lying.card,
                isSelected 
                  ? 'border-primary bg-primary/[0.02] ring-1 ring-primary/20' 
                  : 'border-border/60 bg-surface hover:border-primary/30',
                isDisabled && 'opacity-50 grayscale-[0.5] hover:border-border/60'
              )}>
                {/* Header: Icon + Badge */}
                <div className={cn('flex items-start justify-between gap-3 mb-4', lying.header)}>
                  <div className={cn(
                    'p-2.5 rounded-xl border transition-colors',
                    isSelected 
                      ? 'bg-primary text-primary-foreground border-primary' 
                      : 'bg-muted/40 text-muted-foreground border-border/60 group-hover:bg-primary/5 group-hover:text-primary group-hover:border-primary/20'
                  )}>
                    {Icon ? <Icon className="h-5 w-5" /> : <CheckCircle2 className={cn('h-5 w-5', isSelected ? 'opacity-100' : 'opacity-20')} />}
                  </div>
                  {option.badge && (
                    <Badge variant={isSelected ? "default" : "outline"} className={cn('font-bold text-micro', lying.badge)}>
                      {option.badge}
                    </Badge>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-col min-w-0 flex-1">
                  {option.eyebrow && (
                    <span className="text-micro font-bold text-primary   mb-1">
                      {option.eyebrow}
                    </span>
                  )}
                  <h4 className={cn('text-sm font-bold truncate leading-snug', lying.label)}>
                    {option.label}
                  </h4>
                  {option.description && (
                    <p className={cn('text-ui text-muted-foreground mt-1.5 leading-relaxed line-clamp-2 lg:line-clamp-1', lying.description)}>
                      {option.description}
                    </p>
                  )}
                </div>

                {/* Selected Indicator (Sutil) */}
                {isSelected && (
                  <div className="absolute top-2 right-2 flex items-center justify-center h-5 w-5 bg-primary rounded-full text-primary-foreground shadow-card">
                    <CheckCircle2 className="h-3 w-3" />
                  </div>
                )}
              </Card>
            </button>
          )
        })}
      </div>
    </Field>
  )
}
