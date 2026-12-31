import * as React from "react";
import { Button } from "@/components/ui/button";
import { Search } from "@/icons/glyphs/Search";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { pressAction } from "./ActionFab";
import { railActionGroups } from "./railGroups";
import { railScreenTiers, type RailActionSpec } from "./railActions";
import { ScreenMenu } from "./ScreenMenu";
import { useScreenActionsPlace, useScreenMenu, type ScreenActionsPlace } from "./screenMenuStore";

export interface CompactSearch {
  /** Qué se busca: «Buscar por nombre o celular». Es el nombre del icono. */
  label: string;
  /** Hay algo escrito: el campo se queda a la vista. */
  isActive: boolean;
  onClear: () => void;
  /** El campo, que sale debajo al tocar el icono. `onClose` es su «Cancelar»; `autoFocus`, si se acaba de abrir. */
  field: (options: { onClose: () => void; autoFocus: boolean }) => React.ReactNode;
}

export interface CompactActionsRowProps {
  actions: readonly RailActionSpec[];
  /** El buscador: un icono que abre su campo debajo de la fila. */
  search?: CompactSearch;
  /** El botón de filtros. */
  filters?: React.ReactNode;
  /** Con `contents`, los iconos y el campo se reparten en la fila de quien la monta: así van al lado del título de la lista. */
  className?: string;
}

const isBlocked = (action: RailActionSpec) => (action.blockedReason ? true : undefined);

/** Una acción en su icono de 44 px. Su nombre lo lee el lector de pantalla y sale al pasar por encima. */
function ActionIcon({ action, isPrimary = false }: { action: RailActionSpec; isPrimary?: boolean }) {
  return (
    <Button
      type="button"
      variant={isPrimary ? "default" : "outline"}
      size="icon"
      className="size-11 aria-disabled:opacity-50 [&_svg]:size-5"
      aria-label={action.label}
      aria-disabled={isBlocked(action)}
      aria-pressed={action.filter ? Boolean(action.active) : undefined}
      title={action.blockedReason ?? action.label}
      onClick={() => pressAction(action)}
      data-testid={isPrimary ? "screen-primary" : undefined}
    >
      {action.icon}
    </Button>
  );
}

/** El campo, en su propia línea debajo de los iconos. */
function SearchPanel({ search, onClose, autoFocus }: { search: CompactSearch; onClose: () => void; autoFocus: boolean }) {
  return <div className="flex w-full min-w-0 basis-full">{search.field({ onClose, autoFocus })}</div>;
}

/**
 * COMPACT ACTIONS ROW
 *
 * Las acciones de una pantalla por debajo de 1024 px, juntas, en iconos y a la derecha. De derecha a izquierda: la
 * principal, con color; «⋮» con las demás; los filtros; y el buscador, que abre su campo debajo. Si aparte de la
 * principal hay una sola acción, va directa en vez del «⋮».
 *
 * Una pantalla no la monta a mano: declara sus acciones con `ScreenActions` o `PageActions` y la fila sale en su lista
 * (`DataListBlock` con `hostsScreenActions`) o, sin lista, arriba (`ModuleShell`, `PageHeader`).
 */
export function CompactActionsRow({ actions, search, filters, className }: CompactActionsRowProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const searchButton = React.useRef<HTMLButtonElement>(null);
  const { primary } = railScreenTiers(actions);
  const rest = railActionGroups(actions).flatMap((group) => group.actions);
  if (!primary && rest.length === 0 && !search && !filters) return null;

  const showsField = Boolean(search && (isOpen || search.isActive));
  const closeSearch = () => {
    search?.onClear();
    setIsOpen(false);
    searchButton.current?.focus();
  };

  return (
    <div className={cn("flex w-full min-w-0 flex-wrap items-center gap-2", className)} data-slot="compact-actions-row">
      <div className="ml-auto flex shrink-0 items-center gap-2">
        {search && (
          <Button ref={searchButton} type="button" variant="outline" size="icon" className="size-11 [&_svg]:size-5" aria-label={search.label} aria-expanded={showsField} title={search.label} onClick={() => (showsField ? closeSearch() : setIsOpen(true))} data-testid="screen-search">
            <Search />
          </Button>
        )}
        {filters}
        {rest.length === 1 ? <ActionIcon action={rest[0]} /> : <ScreenMenu actions={actions} />}
        {primary && <ActionIcon action={primary} isPrimary />}
      </div>
      {search && showsField && <SearchPanel search={search} onClose={closeSearch} autoFocus={isOpen} />}
    </div>
  );
}

/** La fila con lo que haya publicado la pantalla abierta, si a este sitio le toca pintarla. */
export function ScreenActionsRow({ place, enabled = true, className }: { place: ScreenActionsPlace; enabled?: boolean; className?: string }) {
  const compact = useCompactViewport();
  const actions = useScreenMenu();
  const hosts = useScreenActionsPlace(place, compact && enabled);
  if (!hosts || actions.length === 0) return null;
  return <CompactActionsRow actions={actions} className={className} />;
}
