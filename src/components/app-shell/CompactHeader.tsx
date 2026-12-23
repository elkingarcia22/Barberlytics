import { PanelLeft } from "@/icons/glyphs/PanelLeft";
import { CurrentScreenMenu } from "@/components/action-rail";
import { GlobalSearch } from "@/components/search";
import { useT } from "@/i18n";
import { AccountSheet } from "./AccountSheet";
import { useShellConfig } from "./shellConfig";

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
 * La cabecera por debajo de 1024 px: «Atrás» si hay de dónde volver, el título entero y un solo «⋯» con todo lo de la
 * pantalla. En las pantallas de las pestañas va además el avatar, que abre la cuenta. La acción principal no va aquí:
 * es el botón redondo de abajo. Si el título es largo pasa a dos líneas; nunca se corta.
 */
export function CompactHeader({ onOpenMenu, onSlotRef, onTitleRef, title }: CompactHeaderProps) {
  const t = useT();
  const { chrome, search, mobileTabs } = useShellConfig();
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
      <div className="flex min-w-0 flex-1 items-center">
        <div ref={onSlotRef} className="flex min-w-0 items-center gap-2 empty:hidden" />
        <div ref={onTitleRef} data-shell-title className="min-w-0 flex-1 empty:hidden" />
        {title && <h1 className="text-lg font-semibold leading-tight tracking-tight text-foreground">{title}</h1>}
      </div>
      {/* Con «Atrás» se está dentro de algo: la cuenta queda en la pestaña, un toque más arriba. */}
      {(chrome.profile || chrome.company) && (
        <div className="flex shrink-0 group-has-[[data-shell-back]]/compact-header:hidden">
          <AccountSheet />
        </div>
      )}
      <CurrentScreenMenu />
      {/* Sin botón: se abre desde la hoja de la cuenta (o con ⌘K). Sin cuenta, con su propio botón. */}
      {chrome.search && search && <GlobalSearch {...search} className={chrome.profile || chrome.company ? "hidden" : "shrink-0"} />}
    </header>
  );
}
