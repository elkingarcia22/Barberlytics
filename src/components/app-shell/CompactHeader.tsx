import { PanelLeft } from "@/icons/glyphs/PanelLeft";
import { Search } from "@/icons/glyphs/Search";
import { GlobalSearch, openGlobalSearch } from "@/components/search";
import { useT } from "@/i18n";
import { AccountSheet } from "./AccountSheet";
import { CompactNotifications } from "./CompactNotifications";
import { useShellConfig } from "./shellConfig";
import { COMPACT_ICON_BUTTON } from "./shellPanel";

export interface CompactHeaderProps {
  /** Abre el menú entero. Solo sale si el marco no tiene pestañas: con ellas ya está «Más». */
  onOpenMenu: () => void;
  /** El hueco donde la pantalla pinta su camino, que aquí es «Atrás» y su nombre. */
  onSlotRef: (element: HTMLDivElement | null) => void;
  /** El hueco del título de la página (`PageHeader`). */
  onTitleRef: (element: HTMLDivElement | null) => void;
  /** Un título del propio marco, cuando lo que se ve no es una pantalla: el chat de Clipper. */
  title?: string;
}

/**
 * La cabecera por debajo de 1024 px: «Atrás» si hay de dónde volver, y el título entero.
 * En las pantallas de las pestañas van además la búsqueda, los avisos y el chip de la cuenta: el avatar con la
 * sucursal y el rol activos. Lo demás de la cabecera ancha va en el pie del menú (`ShellMenuRows`). Las acciones
 * de la pantalla no van aquí: van en su fila, dentro de ella (`CompactActionsRow`). Si el título es largo pasa a dos líneas; nunca se corta.
 */
export function CompactHeader({ onOpenMenu, onSlotRef, onTitleRef, title }: CompactHeaderProps) {
  const t = useT();
  const { chrome, search, mobileTabs } = useShellConfig();
  const hasAccount = chrome.profile || chrome.company;
  const hasSearch = chrome.search && search !== undefined;
  const hasTabs = Boolean(mobileTabs?.length);

  return (
    <header className="group/compact-header flex min-h-14 shrink-0 items-center gap-1 border-b border-border/60 py-1.5 pl-4 pr-2">
      {!hasTabs && (
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label={t("shell.menu")}
          className="-ml-3 flex size-11 shrink-0 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PanelLeft className="size-5" strokeWidth={2} />
        </button>
      )}
      {/* El título manda: si no caben los dos, el chip de la cuenta se estrecha antes de partir una palabra del título. */}
      <div className="flex min-w-min flex-1 items-center [&_*]:[overflow-wrap:break-word]">
        <div ref={onSlotRef} className="flex min-w-0 items-center gap-2 empty:hidden" />
        <div ref={onTitleRef} data-shell-title className="min-w-0 flex-1 empty:hidden" />
        {title && <h1 className="text-lg font-semibold leading-tight tracking-tight text-foreground">{title}</h1>}
      </div>
      {/* Con «Atrás» se está dentro de algo: la cuenta queda en la pestaña, un toque más arriba. */}
      {hasAccount && (
        <div className="flex min-w-0 items-center gap-1 group-has-[[data-shell-back]]/compact-header:hidden">
          {hasSearch && (
            <button type="button" data-testid="shell-search" aria-label={t("shell.search")} onClick={openGlobalSearch} className={COMPACT_ICON_BUTTON}>
              <Search className="size-5" strokeWidth={2} />
            </button>
          )}
          {chrome.notifications && <CompactNotifications />}
          <div className="flex min-w-11 max-w-60">
            <AccountSheet />
          </div>
        </div>
      )}
      {/* La ventana de búsqueda. Sin cuenta al lado, con su propio botón. */}
      {hasSearch && <GlobalSearch {...search} className={hasAccount ? "hidden" : "shrink-0"} />}
    </header>
  );
}
