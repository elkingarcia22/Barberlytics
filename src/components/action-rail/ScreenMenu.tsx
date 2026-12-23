import * as React from "react";
import { Ellipsis } from "@/icons/glyphs/Ellipsis";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import type { RailActionSpec } from "./railActions";
import { railActionGroups, type RailActionGroup } from "./railGroups";
import { SheetActionGroup, SheetActionRow } from "./SheetActionRow";
import { useScreenMenu } from "./screenMenuStore";

export interface ScreenMenuProps {
  actions: readonly RailActionSpec[];
}

const TITLE_KEYS = { view: "shell.actions.view", do: "shell.actions.do", settings: "shell.actions.settings" } as const;

/**
 * SCREEN MENU
 *
 * El «⋯» de la cabecera en pantalla chica: abre una hoja con todo lo de la pantalla menos la principal, que va en el
 * botón redondo de abajo. Por grupos: lo que cambia la vista, lo que se hace, los ajustes y, al final, lo peligroso.
 * Sin nada que ofrecer no se pinta.
 */
export function ScreenMenu({ actions }: ScreenMenuProps) {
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
        <button
          type="button"
          aria-label={t("shell.actions.more")}
          data-testid="screen-menu"
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-muted"
        >
          <Ellipsis className="size-6" strokeWidth={2} />
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0">
        <SheetHeader>
          <SheetTitle>{t(hasTitles ? "shell.actions.screen" : "shell.actions.title")}</SheetTitle>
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

/** El «⋯» de la pantalla abierta: lo que haya publicado su barra. Lo monta la cabecera del marco. */
export function CurrentScreenMenu() {
  return <ScreenMenu actions={useScreenMenu()} />;
}
