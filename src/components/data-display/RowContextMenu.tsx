import * as React from "react"
import { Slot } from "radix-ui"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Sheet } from "@/components/ui/sheet"
import { useCompactViewport } from "@/lib/viewport"
import type { RowAction } from "./RowActionsMenu"
import { RowActionsSheetContent } from "./RowActionsSheet"

/** Cuánto se deja el dedo quieto para abrir las acciones, y cuánto puede temblar mientras tanto. */
const HOLD_MS = 450
const HOLD_SLOP_PX = 10

export interface RowContextMenuProps {
  actions: readonly RowAction[]
  /** Qué se está operando: encabeza el menú, para saber sobre qué se hizo clic. */
  rowLabel?: string
  /** Se abre o se cierra. Al abrir, quien lo usa suele marcar la fila: las acciones operan sobre lo marcado. */
  onOpenChange?: (open: boolean) => void
  /** El menú no se abre: la tarjeta se está arrastrando o editando con el dedo. */
  disabled?: boolean
  /**
   * En pantalla chica, dejar el dedo quieto abre las acciones. Apágalo si quien lo usa ya tiene su propio gesto de
   * mantener (la tarjeta de la agenda, que también se arrastra) y avisa él con un `contextmenu`.
   */
  holdToOpen?: boolean
  /** El elemento sobre el que se hace clic derecho. Tiene que aceptar ref y props (fila, tarjeta). */
  children: React.ReactElement
}

/**
 * RowContextMenu
 *
 * El clic derecho sobre un registro —una fila, una tarjeta de la agenda—: el
 * mismo menú de acciones que el botón «⋮» (`RowActionsMenu`), sin tener que
 * apuntarle. Es un atajo: todo lo que ofrece tiene que existir también a la
 * vista, porque en táctil y con teclado el clic derecho no se descubre.
 *
 * Lo destructivo va al final y separado. Lo que no se puede ahora sale
 * apagado con su motivo, igual que en el menú de la fila. Sin acciones no
 * envuelve nada: el clic derecho vuelve a ser el del navegador.
 *
 * En pantalla chica no hay clic derecho: mantener el dedo abre las mismas
 * acciones en la hoja de abajo, la que abre el «⋮».
 *
 * @example
 * <RowContextMenu rowLabel={row.name} actions={acciones}>
 *   <TableRow>…</TableRow>
 * </RowContextMenu>
 */
export function RowContextMenu({ actions, rowLabel, onOpenChange, disabled, holdToOpen = true, children }: RowContextMenuProps) {
  const compact = useCompactViewport()
  if (actions.length === 0) return children

  const regular = actions.filter((action) => action.tone !== "danger")
  const danger = actions.filter((action) => action.tone === "danger")

  if (compact) {
    return (
      <HoldActions actions={[...regular, ...danger]} rowLabel={rowLabel} onOpenChange={onOpenChange} disabled={disabled} holdToOpen={holdToOpen}>
        {children}
      </HoldActions>
    )
  }

  return (
    <ContextMenu onOpenChange={onOpenChange}>
      <ContextMenuTrigger asChild disabled={disabled}>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-56" onClick={(event) => event.stopPropagation()}>
        {rowLabel && <ContextMenuLabel className="truncate text-ui text-text-muted">{rowLabel}</ContextMenuLabel>}
        {regular.map((action) => (
          <RowContextMenuItem key={action.id} action={action} />
        ))}
        {regular.length > 0 && danger.length > 0 && <ContextMenuSeparator />}
        {danger.map((action) => (
          <RowContextMenuItem key={action.id} action={action} />
        ))}
      </ContextMenuContent>
    </ContextMenu>
  )
}

/** Mantener el dedo sobre la fila abre sus acciones en la hoja de abajo. */
function HoldActions({ actions, rowLabel, onOpenChange, disabled, holdToOpen, children }: RowContextMenuProps) {
  const [open, setOpen] = React.useState(false)
  const press = React.useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null)
  const change = (next: boolean) => {
    setOpen(next)
    onOpenChange?.(next)
  }
  const drop = () => {
    window.clearTimeout(press.current?.timer)
    press.current = null
  }
  React.useEffect(() => () => window.clearTimeout(press.current?.timer), [])

  const hold: React.HTMLAttributes<HTMLElement> = {
    onTouchStart: (event) => {
      drop()
      if (disabled || event.touches.length !== 1) return
      const [touch] = Array.from(event.touches)
      const timer = window.setTimeout(() => {
        if (press.current) press.current.held = true
        navigator.vibrate?.(10)
        change(true)
      }, HOLD_MS)
      press.current = { x: touch.clientX, y: touch.clientY, timer, held: false }
    },
    onTouchMove: (event) => {
      const [touch] = Array.from(event.touches)
      // Se movió: era para desplazar la lista.
      if (press.current && Math.hypot(touch.clientX - press.current.x, touch.clientY - press.current.y) > HOLD_SLOP_PX) drop()
    },
    onTouchEnd: (event) => {
      if (press.current?.held) {
        // Soltar después de mantener no es tocar la fila.
        event.preventDefault()
        event.stopPropagation()
      }
      drop()
    },
    onTouchCancel: drop,
  }
  return (
    <>
      <Slot.Root
        {...(holdToOpen ? hold : {})}
        onContextMenu={(event: React.MouseEvent<HTMLElement>) => {
          if (disabled) return
          event.preventDefault()
          // Android avisa además con su propio `contextmenu` cuando la hoja ya está abierta.
          if (!open) change(true)
        }}
        // Mantener no debe seleccionar el texto ni abrir el menú del navegador.
        style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
      >
        {children}
      </Slot.Root>
      <Sheet open={open} onOpenChange={change}>
        <RowActionsSheetContent actions={actions} rowLabel={rowLabel} />
      </Sheet>
    </>
  )
}

function RowContextMenuItem({ action }: { action: RowAction }) {
  return (
    <ContextMenuItem
      disabled={Boolean(action.blockedReason)}
      title={action.blockedReason ?? undefined}
      onSelect={() => action.onSelect?.()}
      variant={action.tone === "danger" ? "destructive" : "default"}
      data-testid={`row-context-${action.id}`}
    >
      {action.icon}
      {action.label}
    </ContextMenuItem>
  )
}
