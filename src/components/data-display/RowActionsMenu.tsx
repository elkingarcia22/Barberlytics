import * as React from "react"
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useT } from "@/i18n"
import { Sheet, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useCompactViewport } from "@/lib/viewport"
import { RowActionsSheetContent } from "./RowActionsSheet"

/** Las acciones declaran su icono a 20 px (el de la barra); junto a un texto pequeño se lee a 14. */
const smallIcon = (icon: React.ReactNode): React.ReactNode =>
  React.isValidElement<{ className?: string }>(icon) ? React.cloneElement(icon, { className: cn("size-3.5") }) : icon

/** Una acción sobre una fila. Es el mismo contrato que usa la barra flotante. */
export interface RowAction {
  id: string
  label: string
  icon?: React.ReactNode
  tone?: "default" | "danger"
  /** Por qué no se puede ahora. La deja a la vista, apagada y explicada. */
  blockedReason?: string | null
  onSelect?: () => void
}

export interface RowActionsMenuProps {
  actions: readonly RowAction[]
  /** Qué fila se está operando, para que el botón no sea un «⋮» anónimo. */
  rowLabel?: string
  /** Se abre o se cierra; al abrir, quien lo usa suele marcar la fila para que la acción caiga sobre ella. */
  onOpenChange?: (open: boolean) => void
  className?: string
}

/**
 * RowActionsMenu
 *
 * El botón de acciones de una fila: lo que se puede hacer con ese registro, sin
 * pasar por marcarlo. Con varias acciones es un «⋮»; con una sola es esa acción.
 * DataListBlock lo pone en la columna «Acciones» de toda tabla que las tenga.
 *
 * Lo que no se puede hacer ahora se queda a la vista y apagado, con el motivo:
 * esconder una acción deja preguntándose si existe, y explicarla contesta.
 *
 * @example
 * <RowActionsMenu
 *   rowLabel={row.name}
 *   actions={[
 *     { id: "edit", label: "Editar", icon: <Pencil /> },
 *     { id: "delete", label: "Eliminar", icon: <Trash2 />, tone: "danger" },
 *   ]}
 * />
 */
export function RowActionsMenu({ actions, rowLabel, onOpenChange, className }: RowActionsMenuProps) {
  const compact = useCompactViewport()
  /* Los hooks van antes de cualquier `return`: si la fila pasa de una acción a dos, React no cambia de orden. */
  const t = useT()
  if (actions.length === 0) return null

  /* Con una sola acción no hay nada que elegir: se pinta ella, sin menú de por medio.
     Se avisa como si se abriera para que quien lo usa marque la fila antes del clic. */
  if (actions.length === 1) {
    const [only] = actions
    const focus = () => onOpenChange?.(true)
    return (
      <Button
        variant="ghost"
        size="xs"
        disabled={Boolean(only.blockedReason)}
        title={only.blockedReason ?? (rowLabel ? `${only.label} · ${rowLabel}` : undefined)}
        className={cn(only.tone === "danger" ? "text-destructive hover:text-destructive" : "text-text-secondary hover:text-text-primary", className)}
        onPointerDown={focus}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") focus()
        }}
        onClick={(event) => {
          event.stopPropagation()
          only.onSelect?.()
        }}
      >
        {smallIcon(only.icon)}
        {only.label}
      </Button>
    )
  }

  const triggerLabel = rowLabel ? t("table.actionsOf", { name: rowLabel }) : t("table.rowActions")

  /* En pantalla chica, la hoja de acciones de abajo, como en la app (ola D): filas de 48 px al
     alcance del pulgar en vez de un menú pequeño anclado al «⋮». */
  if (compact) {
    return (
      <Sheet onOpenChange={onOpenChange}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={triggerLabel}
            className={cn("text-text-muted hover:text-text-primary", className)}
            onClick={(event) => event.stopPropagation()}
          >
            <EllipsisVertical />
          </Button>
        </SheetTrigger>
        <RowActionsSheetContent actions={actions} rowLabel={rowLabel} />
      </Sheet>
    )
  }

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={rowLabel ? t("table.actionsOf", { name: rowLabel }) : t("table.rowActions")}
          className={cn("text-text-muted hover:text-text-primary", className)}
          // La fila entera puede ser clicable; el menú es suyo, no de la fila.
          onClick={(event) => event.stopPropagation()}
        >
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48" onClick={(event) => event.stopPropagation()}>
        {actions.map((action) => (
          <DropdownMenuItem
            key={action.id}
            disabled={Boolean(action.blockedReason)}
            title={action.blockedReason ?? undefined}
            onSelect={() => action.onSelect?.()}
            variant={action.tone === "danger" ? "destructive" : "default"}
          >
            {action.icon}
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
