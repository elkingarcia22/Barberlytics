import { CheckCircle2 } from "@/icons/glyphs/CheckCircle2";
import { Circle } from "@/icons/glyphs/Circle";
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { SelectionOption } from './selectionTypes'

export interface SelectableCardProps {
  /** The option data to display */
  option: SelectionOption
  /** Whether the card is currently selected */
  selected?: boolean
  /** Whether the card is disabled */
  disabled?: boolean
  /** Callback when the card is clicked */
  onSelect?: (value: string) => void
  /** Selection mode for visual indicator */
  mode?: 'single' | 'multiple'
  /** Additional CSS classes */
  className?: string
}

/**
 * SelectableCard - A reusable, low-level selectable card component.
 */
export function SelectableCard({
  option,
  selected = false,
  disabled = false,
  onSelect,
  mode = 'single',
  className,
}: SelectableCardProps) {
  const Icon = option.icon
  const isDisabled = disabled || option.disabled

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => onSelect?.(option.value)}
      className={cn(
        'group relative flex flex-col text-left p-0 rounded-xl outline-none transition duration-moderate focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        isDisabled && 'cursor-not-allowed',
        className
      )}
      aria-checked={selected}
      role={mode === 'single' ? 'radio' : 'checkbox'}
    >
      <Card className={cn(
        'flex flex-col w-full h-full p-5 border transition duration-moderate',
        selected 
          ? 'border-primary bg-primary/[0.02] ring-2 ring-primary/25' 
          : 'border-border/60 bg-surface hover:border-primary/30',
        isDisabled && 'opacity-50 grayscale-[0.5] hover:border-border/60'
      )}>
        {/* Header: Icon + Badge */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className={cn(
            'p-2.5 rounded-xl border transition-colors',
            selected 
              ? 'bg-primary text-primary-foreground border-primary' 
              : 'bg-muted/40 text-muted-foreground border-border/60 group-hover:bg-primary/5 group-hover:text-primary group-hover:border-primary/20'
          )}>
            {Icon ? <Icon className="h-5 w-5" /> : <CheckCircle2 className={cn('h-5 w-5', selected ? 'opacity-100' : 'opacity-20')} />}
          </div>
          {option.badge && (
            <Badge variant={selected ? "default" : "outline"} className="mr-3 font-bold text-micro">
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
          <h4 className="text-sm font-bold truncate leading-snug">
            {option.label}
          </h4>
          {option.description && (
            <p className="text-ui text-muted-foreground mt-1.5 leading-relaxed line-clamp-2 lg:line-clamp-1">
              {option.description}
            </p>
          )}
        </div>

        {/* Indicator */}
        <div className={cn(
          "absolute top-2 right-2 flex items-center justify-center h-5 w-5 rounded-full shadow-card transition duration-moderate",
          selected ? "bg-primary text-primary-foreground scale-100" : "bg-background border border-muted-foreground/70 text-transparent scale-90 opacity-0 group-hover:opacity-100 pointer-coarse:opacity-100 max-lg:opacity-100"
        )}>
          {mode === 'single' ? (
            <CheckCircle2 className="h-3 w-3" />
          ) : (
            selected ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3" />
          )}
        </div>
      </Card>
    </button>
  )
}
