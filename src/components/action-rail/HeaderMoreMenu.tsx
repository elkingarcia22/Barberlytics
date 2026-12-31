import * as React from "react";
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { withTextIcon } from "./textIcon";

/** Lo que el menú necesita de una acción, venga de `ScreenHeaderActions` o de `PageActions`. */
export interface HeaderMenuAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  tone?: "default" | "danger";
  blockedReason?: string | null;
  disabled?: boolean;
  /** Un filtro rápido: en el menú se marca si está puesto. */
  filter?: boolean;
  active?: boolean;
  testId?: string;
  onSelect?: () => void;
}

function MenuEntry({ action }: { action: HeaderMenuAction }) {
  const shared = { disabled: Boolean(action.blockedReason) || action.disabled, title: action.blockedReason ?? undefined, onSelect: () => action.onSelect?.(), "data-testid": action.testId };
  const content = (
    <>
      {withTextIcon(action.icon)}
      <span className="leading-tight">{action.label}</span>
    </>
  );
  if (action.filter) {
    return (
      <DropdownMenuCheckboxItem {...shared} checked={Boolean(action.active)}>
        {content}
      </DropdownMenuCheckboxItem>
    );
  }
  return (
    <DropdownMenuItem {...shared} variant={action.tone === "danger" ? "destructive" : undefined}>
      {content}
    </DropdownMenuItem>
  );
}

/** El «⋮» de una cabecera: lo que no es la principal ni la secundaria a la vista, por grupos. Vacío no pinta nada. */
export function HeaderMoreMenu({ groups, label, align = "start", size = "icon" }: { groups: readonly (readonly HeaderMenuAction[])[]; label: string; align?: "start" | "end"; size?: "icon" | "icon-sm" }) {
  const filled = groups.filter((group) => group.length > 0);
  if (filled.length === 0) return null;
  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size={size} aria-label={label}>
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      {/* Las terciarias traen etiquetas largas —son reglas, no verbos—, así que el menú se declara ancho en vez de recortarlas. */}
      <DropdownMenuContent align={align} className="min-w-[19rem]">
        {filled.map((group, index) => (
          <React.Fragment key={group[0].id}>
            {index > 0 && <DropdownMenuSeparator />}
            {group.map((action) => (
              <MenuEntry key={action.id} action={action} />
            ))}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
