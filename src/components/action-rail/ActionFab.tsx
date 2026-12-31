import { toast } from "sonner"
import { X } from "@/icons/glyphs/X"
import { cn } from "@/lib/utils"
import { useT } from "@/i18n"
import { TooltipProvider } from "@/components/ui/tooltip"
import { RailOverflowMenu } from "./RailOverflowMenu"
import {
  railActionLabel,
  railScreenTiers,
  railSelectionTiers,
  selectionLabel,
  type RailActionSpec,
} from "./railActions"

export interface ActionFabProps {
  actions: readonly RailActionSpec[]
  selectedCount: number
  onClearSelection: () => void
  gender?: "f" | "m"
  className?: string
}

/** Con el recuento y la salida, a 320 px caben tres iconos de 44 y el resto se pliega. */
const SELECTION_INLINE_LIMIT = 3

/** Bloqueada no se apaga del todo: el dedo no abre un `title`, así que tocarla dice el motivo. */
export const pressAction = (action: RailActionSpec) => (action.blockedReason ? toast.info(action.blockedReason) : action.onSelect?.())

/**
 * ActionFab
 *
 * Un botón redondo abajo a la derecha con la acción principal y nada más, para una pantalla que lo llena todo y no
 * tiene dónde poner una fila: la agenda. Tocarlo la hace; no despliega un abanico. Sin acción principal no hay botón.
 * En las demás pantallas chicas la principal va en la fila de acciones (`CompactActionsRow`).
 *
 * Con filas marcadas el botón se va y manda la barra de selección: cuántas hay, cómo soltarlas y qué se puede hacer
 * con ellas. El reparto es el mismo de la barra de escritorio (`railTiers`).
 *
 * @example
 * <ActionFab actions={acciones} selectedCount={selected.size} onClearSelection={limpiar} />
 */
export function ActionFab({ actions, selectedCount, onClearSelection, gender = "m", className }: ActionFabProps) {
  if (selectedCount > 0) {
    return <SelectionBar actions={actions} count={selectedCount} onClear={onClearSelection} gender={gender} className={className} />
  }
  const { primary } = railScreenTiers(actions)
  if (!primary) return null

  return (
    <div data-action-fab className={cn("pointer-events-none relative z-rail flex w-full justify-end p-4", className)}>
      <button
        type="button"
        onClick={() => pressAction(primary)}
        aria-disabled={primary.blockedReason ? true : undefined}
        title={primary.blockedReason ?? undefined}
        aria-label={primary.label}
        className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-rail transition-transform duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95 aria-disabled:opacity-50 motion-reduce:transition-none [&_svg]:size-6 [&_svg]:text-current"
      >
        {primary.icon}
      </button>
    </div>
  )
}

/** Lo que se puede hacer con lo marcado, a lo ancho y sobre las pestañas. */
export function SelectionBar({ actions, count, onClear, gender, className }: { actions: readonly RailActionSpec[]; count: number; onClear: () => void; gender: "f" | "m"; className?: string }) {
  const t = useT()
  const { inline, folded } = railSelectionTiers(actions, count, SELECTION_INLINE_LIMIT)
  // `railSelectionTiers` deja a la vista un único sobrante; aquí no cabe un cuarto icono.
  const shown = inline.slice(0, SELECTION_INLINE_LIMIT)
  const rest = [...inline.slice(SELECTION_INLINE_LIMIT), ...folded]
  const iconButton = "flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-nav-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nav-foreground/30 aria-disabled:opacity-40 [&_svg]:size-5 [&_svg]:text-current"

  return (
    <TooltipProvider>
      <div className={cn("pointer-events-none relative z-rail w-full p-4", className)}>
        <div role="toolbar" aria-label={selectionLabel(count, gender)} className="pointer-events-auto flex items-center rounded-2xl bg-nav p-1.5 text-nav-foreground shadow-rail animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none">
          <button type="button" onClick={onClear} aria-label={t("shell.selection.clear")} className={iconButton}>
            <X />
          </button>
          <span className="min-w-0 flex-1 px-1 text-sm font-semibold leading-tight tabular-nums" aria-live="polite">
            {selectionLabel(count, gender)}
          </span>
          {shown.map((action) => (
            <button
              key={action.id}
              type="button"
              aria-label={railActionLabel(action, count)}
              title={action.blockedReason ?? undefined}
              aria-disabled={action.blockedReason ? true : undefined}
              onClick={() => pressAction(action)}
              className={cn(iconButton, action.tone === "danger" && "text-status-negative")}
            >
              {action.icon}
            </button>
          ))}
          {rest.length > 0 && (
            <RailOverflowMenu
              items={rest.map((action) => ({
                id: action.id,
                label: railActionLabel(action, count),
                icon: action.icon,
                tone: action.tone,
                blockedReason: action.blockedReason,
                onClick: () => action.onSelect?.(),
              }))}
            />
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
