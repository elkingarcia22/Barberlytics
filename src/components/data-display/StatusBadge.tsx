import * as React from "react"
import type { GlyphIcon } from "@/icons/glyphs/glyph"
import { Badge } from "@/components/ui/badge"
import { useTapTooltip } from "@/hooks/useTapTooltip"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"

export type StatusType = 
  | "active" 
  | "inactive" 
  | "pending" 
  | "completed" 
  | "warning" 
  | "error" 
  | "info" 
  | "neutral"

export type StatusBadgeVariant = NonNullable<React.ComponentProps<typeof Badge>["variant"]>;

/** Cómo se pinta un estado: su color y, si lo tiene, el icono, el nombre y la explicación. */
export interface StatusStyle {
  variant: StatusBadgeVariant
  icon?: GlyphIcon
  label?: string
  /** Por qué está así, en un tooltip: la regla no se escribe en pantalla. */
  hint?: string
}

/**
 * Los estados propios de un módulo, declarados una vez y en un solo archivo: valor → estilo, o solo
 * el color cuando no hace falta más.
 */
export type StatusVocabulary<V extends string> = Readonly<Record<V, StatusStyle | StatusBadgeVariant>>

/** Tipado a las variantes reales de `Badge`: el `any` de antes dejó pasar
 *  cuatro variantes que no existían y los chips salían sin color. */
const DEFAULT_VOCABULARY = {
  active: { variant: "positive" },
  inactive: { variant: "neutral" },
  pending: { variant: "warning" },
  completed: { variant: "positive" },
  warning: { variant: "warning" },
  error: { variant: "negative" },
  info: { variant: "info" },
  neutral: { variant: "neutral" },
} as const satisfies Record<StatusType, StatusStyle>

export interface StatusBadgeProps<V extends string = StatusType> extends React.HTMLAttributes<HTMLDivElement> {
  status: V
  /** Los estados del módulo; sin él, los ocho del sistema. */
  vocabulary?: StatusVocabulary<V>
  /** El nombre ya traducido; gana al del vocabulario. */
  label?: string
  /** La explicación ya traducida; gana a la del vocabulario. */
  hint?: string
  /** Corta el nombre con elipsis si su columna se estrecha, en vez de ensancharla. */
  truncate?: boolean
}

export function StatusBadge<V extends string = StatusType>({ status, vocabulary, label, hint, truncate = false, className, ...props }: StatusBadgeProps<V>) {
  const t = useT()
  const source = (vocabulary ?? DEFAULT_VOCABULARY) as Readonly<Partial<Record<string, StatusStyle | StatusBadgeVariant>>>
  const entry = source[status] ?? DEFAULT_VOCABULARY.neutral
  const style: StatusStyle = typeof entry === "string" ? { variant: entry } : entry
  const Icon = style.icon
  // Los ocho del sistema se nombran en el idioma de la app; los de un módulo, como los declare su vocabulario.
  const ownName = !vocabulary && status in DEFAULT_VOCABULARY ? t(`statusBadge.${status as StatusType}`) : undefined
  const text = label || style.label || ownName || status
  const help = hint ?? style.hint

  const tap = useTapTooltip()

  const badge = (
    <Badge variant={style.variant} className={cn("font-medium", truncate && "max-w-full", className)} {...props}>
      {Icon && <Icon className="size-3" aria-hidden />}
      {truncate ? <span className="min-w-0 truncate">{text}</span> : text}
    </Badge>
  )
  if (!help) return badge
  return (
    <TooltipProvider>
      <Tooltip {...tap.rootProps}>
        <TooltipTrigger asChild>
          <span className="inline-flex" tabIndex={0} {...tap.triggerProps}>
            {badge}
          </span>
        </TooltipTrigger>
        <TooltipContent>{help}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
