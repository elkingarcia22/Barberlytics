import * as React from "react"
import { ChevronDown } from "@/icons/glyphs/ChevronDown"
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"
import { useCompactViewport } from "@/lib/viewport"

export interface FooterAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** `danger`: no se puede deshacer. Va en rojo y, salvo que sea la principal, siempre en el menú. */
  tone?: "danger"
  onSelect?: () => void
  /** Se elige una variante antes: el botón abre su menú. */
  options?: readonly { id: string; label: string; onSelect: () => void }[]
  /** Nunca como botón: solo en «⋮». */
  menuOnly?: boolean
  disabled?: boolean
  testId?: string
}

const variantOf = (action: FooterAction, primary: boolean, quiet: "outline" | "ghost" = "outline"): React.ComponentProps<typeof Button>["variant"] => (action.tone === "danger" ? "destructive" : primary ? "default" : quiet)

function OptionItems({ action }: { action: FooterAction }) {
  return action.options?.map((option) => (
    <DropdownMenuItem key={option.id} onSelect={option.onSelect}>
      {option.label}
    </DropdownMenuItem>
  ))
}

function ActionButton({ action, primary = false, busy, size, className, variant }: { action: FooterAction; primary?: boolean; busy?: boolean; size?: "default" | "sm" | "lg"; className?: string; variant?: "ghost" }) {
  const shared = { size, className, variant: variantOf(action, primary, variant), disabled: busy || action.disabled, "data-testid": action.testId }
  if (action.options)
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" {...shared}>
            {action.icon} {action.label} <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <OptionItems action={action} />
        </DropdownMenuContent>
      </DropdownMenu>
    )
  return (
    <Button type="button" {...shared} onClick={action.onSelect}>
      {action.icon} {action.label}
    </Button>
  )
}

export interface ActionMenuProps {
  actions: readonly FooterAction[]
  /** El nombre del «⋮» para el lector de pantalla. */
  label?: string
  /** Un menú con una sola opción no ayuda: sale como botón. `menu` lo deja siempre detrás de «⋮». */
  single?: "button" | "menu"
  /** `ghost` al lado de un botón grande; `outline` en una fila de botones. */
  variant?: "ghost" | "outline"
  align?: "start" | "end"
  busy?: boolean
  className?: string
  testId?: string
}

/** Lo que no tiene sitio a la vista, en «⋮». Lo que no se puede deshacer va al final, en rojo y aparte. */
export function ActionMenu({ actions, label, single = "button", variant = "outline", align = "end", busy, className, testId }: ActionMenuProps) {
  const t = useT()
  if (actions.length === 0) return null
  if (actions.length === 1 && single === "button") return <ActionButton action={actions[0]} busy={busy} className={className} {...(variant === "ghost" ? { variant, size: "sm" as const } : {})} />
  const safe = actions.filter((action) => action.tone !== "danger")
  const ordered = [...safe, ...actions.filter((action) => action.tone === "danger")]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant={variant} size={variant === "ghost" ? "icon-sm" : "icon"} disabled={busy} className={className} aria-label={label ?? t("blocks.moreActions")} data-testid={testId}>
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-56">
        {ordered.map((action, index) => (
          <React.Fragment key={action.id}>
            {index > 0 && index === safe.length && <DropdownMenuSeparator />}
            {action.options ? (
              <>
                <DropdownMenuLabel>{action.label}</DropdownMenuLabel>
                <OptionItems action={action} />
              </>
            ) : (
              <DropdownMenuItem variant={action.tone === "danger" ? "destructive" : undefined} disabled={action.disabled} onSelect={action.onSelect} data-testid={action.testId}>
                {action.icon} {action.label}
              </DropdownMenuItem>
            )}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Lo que cabe en una línea a 320 px, entre los textos de los dos botones. */
const MAX_TWO_BUTTONS_CHARS = 24

export interface ActionFooterProps {
  /** En orden de importancia: la primera es la recomendada y la única con color. */
  actions: readonly FooterAction[]
  /** Cuántas se ven como botón, contando la principal. El resto va en «⋮». */
  maxVisible?: number
  /** `end`: a la derecha, la principal al final (un cajón). `stretch`: la principal ocupa el ancho y «⋮» va al lado (un panel). */
  layout?: "end" | "stretch"
  /** Una acción está en curso: ninguna responde. */
  busy?: boolean
  moreLabel?: string
  /** `data-testid` del pie; el del «⋮» es el mismo con `-more`. */
  testId?: string
  className?: string
}

/**
 * ACTION FOOTER
 *
 * El pie de un caso con varias salidas: la recomendada es el botón principal, caben una o dos más y lo
 * demás va en «⋮». Quien lo usa solo ordena las acciones; el bloque decide cuáles se ven.
 */
export function ActionFooter({ actions, maxVisible = 3, layout = "end", busy, moreLabel, testId, className }: ActionFooterProps) {
  const compact = useCompactViewport()
  const [primary] = actions
  if (!primary) return null
  if (compact) {
    // En pantalla chica, una línea: la recomendada se lleva el ancho y lo demás va en «⋮».
    const others = actions.slice(1)
    const fits = others.length === 1 && !others[0].menuOnly && others[0].label.length + primary.label.length <= MAX_TWO_BUTTONS_CHARS
    return (
      <div className={cn("flex w-full items-center gap-2 [&_[data-slot=button]]:min-h-12 [&_[data-slot=button]]:text-base", className)} data-slot="action-footer" data-testid={testId}>
        <ActionMenu actions={others} label={moreLabel} busy={busy} align="start" single={fits ? "button" : "menu"} className={fits ? undefined : "size-12"} testId={testId && `${testId}-more`} />
        <ActionButton action={primary} primary busy={busy} className="min-w-0 flex-1" />
      </div>
    )
  }
  const stretch = layout === "stretch"
  const visible = actions.filter((action, index) => index === 0 || (!action.menuOnly && action.tone !== "danger")).slice(0, maxVisible)
  const rest = actions.filter((action) => !visible.includes(action))
  const menu = <ActionMenu actions={rest} label={moreLabel} busy={busy} align={stretch ? "end" : "start"} variant={stretch ? "ghost" : "outline"} testId={testId && `${testId}-more`} />
  const buttons = visible.map((action) => <ActionButton key={action.id} action={action} primary={action === primary} busy={busy} size={stretch ? "lg" : undefined} className={cn(stretch && action === primary && "min-w-0 flex-1")} />)
  return (
    <div className={cn("flex w-full flex-wrap items-center gap-2", stretch ? "flex-nowrap" : "justify-end", className)} data-slot="action-footer" data-testid={testId}>
      {stretch ? (
        <>
          {buttons}
          {menu}
        </>
      ) : (
        <>
          {menu}
          {[...buttons].reverse()}
        </>
      )}
    </div>
  )
}
