import * as React from "react";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import type { RailActionSpec } from "./railActions";
import { railActionGroups, type RailActionGroup } from "./railGroups";
import { SheetActionGroup, SheetActionRow } from "./SheetActionRow";

export interface ScreenMenuProps {
  actions: readonly RailActionSpec[];
  /** Otro botón que la abre, en vez del «⋮» con borde. */
  trigger?: React.ReactElement;
  /** El título de la hoja, si no es el de siempre. */
  title?: string;
}

const TITLE_KEYS = { view: "shell.actions.view", do: "shell.actions.do", settings: "shell.actions.settings" } as const;

/**
 * SCREEN MENU
 *
 * El «⋮» de una pantalla chica: abre una hoja con todo lo de la pantalla menos la principal, que tiene su propio
 * botón al lado (`CompactActionsRow`). Por grupos: lo que cambia la vista, lo que se hace, los ajustes y, al final, lo peligroso.
 * Sin nada que ofrecer no se pinta.
 */
export function ScreenMenu({ actions, trigger, title }: ScreenMenuProps) {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const groups = railActionGroups(actions);
  if (groups.length === 0) return null;

  const run = (action: RailActionSpec) => {
    setOpen(false);
    // La hoja suelta el foco al cerrarse; lo que abra la acción lo toma después.
    window.setTimeout(() => action.onSelect?.(), 0);
  };
  // Lo peligroso va aparte, sin título. Con un solo bloque más, su título repetiría el de la hoja; con varios, la hoja cede «Acciones».
  const hasTitles = groups.filter((group) => group.id !== "danger").length > 1;
  const titleOf = (group: RailActionGroup<RailActionSpec>) => (group.id === "danger" || !hasTitles ? undefined : t(TITLE_KEYS[group.id]));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="icon" className="size-11" aria-label={t("shell.actions.more")} data-testid="screen-menu">
            <EllipsisVertical className="size-5" />
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0">
        <SheetHeader>
          <SheetTitle>{title ?? t(hasTitles ? "shell.actions.screen" : "shell.actions.title")}</SheetTitle>
          <SheetDescription className="sr-only">{t("shell.actions.hint")}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {groups.map((group) => (
            <SheetActionGroup key={group.id} title={titleOf(group)}>
              {group.actions.map((action) => (
                <SheetActionRow
                  key={action.id}
                  label={action.label}
                  icon={action.icon}
                  tone={action.tone}
                  description={action.blockedReason ?? undefined}
                  disabled={Boolean(action.blockedReason)}
                  value={action.value}
                  selected={action.active}
                  onSelect={() => run(action)}
                />
              ))}
            </SheetActionGroup>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
