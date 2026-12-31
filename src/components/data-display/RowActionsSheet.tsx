import { Button } from "@/components/ui/button"
import { SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"
import type { RowAction } from "./RowActionsMenu"

/**
 * La hoja de acciones de abajo en pantalla chica: la misma para el «⋮» de una fila y para mantener el dedo sobre
 * ella. Va dentro de un `Sheet`, que decide cuándo se abre.
 */
export function RowActionsSheetContent({ actions, rowLabel }: { actions: readonly RowAction[]; rowLabel?: string }) {
  const t = useT()
  return (
    <SheetContent side="bottom" compactKind="menu" showCloseButton={false} className="gap-0 px-4 pb-[calc(0.75rem+var(--sheet-safe-bottom))] pt-6" onClick={(event) => event.stopPropagation()}>
      <SheetTitle className="pb-2 text-sm font-medium text-text-secondary">{rowLabel ?? t("common.actions")}</SheetTitle>
      <SheetDescription className="sr-only">{t("blocks.rowActionsHint")}</SheetDescription>
      <ul className="-mx-3 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        {actions.map((action) => (
          <li key={action.id}>
            <SheetClose asChild>
              <button
                type="button"
                disabled={Boolean(action.blockedReason)}
                onClick={() => action.onSelect?.()}
                className={cn(
                  "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-base transition-colors [&>svg]:size-5 [&>svg]:shrink-0 active:bg-surface-subtle disabled:opacity-50",
                  action.tone === "danger" ? "text-destructive" : "text-text-primary"
                )}
              >
                {action.icon}
                <span className="flex flex-col">
                  {action.label}
                  {action.blockedReason && <span className="text-ui text-text-muted">{action.blockedReason}</span>}
                </span>
              </button>
            </SheetClose>
          </li>
        ))}
      </ul>
      <SheetClose asChild>
        <Button variant="secondary" className="mt-3 h-12 w-full shrink-0 rounded-2xl bg-muted text-base">
          {t("common.cancel")}
        </Button>
      </SheetClose>
    </SheetContent>
  )
}
