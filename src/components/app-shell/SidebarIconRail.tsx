import * as React from "react";
import { ClipperIcon } from "@/components/ai-interaction";
import { LayoutGrid } from "@/icons/glyphs/LayoutGrid";
import { MessageSquare } from "@/icons/glyphs/MessageSquare";
import { PanelLeftOpen } from "@/icons/glyphs/PanelLeftOpen";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type NavEntry, type NavRoot } from "./appShellData";
import { useShellConfig } from "./shellConfig";
import { WorkspaceMenu } from "./WorkspaceMenu";
import type { ShellMode } from "./shellTypes";

/**
 * El rail de iconos: la capa que siempre está.
 *
 * No es "el sidebar encogido": es un elemento propio, de ancho fijo, que no
 * se mueve ni reflowa nunca. El panel ancho se desliza por encima cuando se
 * expande y el rail se desvanece debajo. Así los iconos se quedan quietos en
 * el mismo píxel en los dos estados, que es justo lo que se rompía cuando un
 * solo elemento animaba su ancho de 240 a 64: cada icono viajaba y las
 * etiquetas se estrujaban durante la transición.
 */

export interface SidebarIconRailProps {
  navigation: readonly NavEntry[];
  /** Nodo activo, en cualquier nivel del árbol. */
  currentNodeId: string;
  /** El icono de una raíz se enciende también si el activo cuelga de ella. */
  holdsCurrent: (item: NavRoot, currentNodeId: string) => boolean;
  /** Raíz sin hijos: navega directo. */
  onSelectRoot: (item: NavRoot) => void;
  /** Cualquier nodo elegido desde el desplegable de una sección. */
  onSelectNode: (id: string) => void;
  mode: ShellMode;
  onModeChange: (mode: ShellMode) => void;
  onExpand: () => void;
  onOpenFeedback: () => void;
  /** Marca de la empresa; la pinta el sidebar para no duplicar su lógica. */
  brandMark: React.ReactNode;
  brandLabel: string;
  className?: string;
}

/** Botón de icono del rail, con su etiqueta como tooltip a la derecha. */
const railButtonClass = (active?: boolean) =>
  cn(
    // Con dedo crece de verdad: los botones del rail van pegados y el rail recorta lo que se salga.
    "relative flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors pointer-coarse:size-11",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
    active ? "bg-surface-muted text-primary" : "text-text-muted hover:bg-background hover:text-text-primary"
  );

function RailButton({
  label,
  active,
  onClick,
  children,
  badge,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  badge?: boolean;
}) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button type="button" onClick={onClick} aria-label={label} aria-current={active ? "page" : undefined} className={railButtonClass(active)}>
          {children}
          {badge && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" />}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Abre al pasar el puntero y cierra con un respiro.
 *
 * El retardo al salir no es un capricho: entre el icono y el panel hay un
 * hueco de 10px, y sin esa ventana el menú se cerraría justo al cruzarlo.
 * Sigue siendo un DropdownMenu, así que el clic y el teclado funcionan igual.
 */
function useHoverOpen(delayMs = 160) {
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  const cancel = React.useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  React.useEffect(() => cancel, [cancel]);

  return {
    open,
    setOpen,
    hoverProps: {
      onMouseEnter: () => {
        cancel();
        setOpen(true);
      },
      onMouseLeave: () => {
        cancel();
        timer.current = window.setTimeout(() => setOpen(false), delayMs);
      },
    },
  };
}

/**
 * Una sección con hijos no cabe en 64px, así que su icono abre el árbol a la
 * derecha al pasar el puntero: los hijos como ítems y los que a su vez tienen
 * hijos como submenú. Sin esto, plegado, esas secciones eran un callejón sin
 * salida.
 */
/** Clases del ítem del desplegable que corresponde a donde estás. */
const menuItemCurrent = "bg-surface-muted font-semibold text-primary data-[highlighted]:text-primary";

function RailSectionMenu({
  item,
  active,
  currentNodeId,
  onSelectNode,
}: {
  item: NavRoot;
  active: boolean;
  /** Para marcar dentro del menú el nodo en el que estás, no solo su sección. */
  currentNodeId: string;
  onSelectNode: (id: string) => void;
}) {
  const { open, setOpen, hoverProps } = useHoverOpen();
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          className={railButtonClass(active)}
          {...hoverProps}
        >
          <item.icon className="size-[18px]" strokeWidth={2} />
          {item.badge && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={10}
        className="min-w-56"
        {...hoverProps}
      >
        <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
        {/*
          El menú también dice dónde estás: plegado el sidebar, esta lista es
          la única navegación que se ve, y sin marcar el ítem actual no había
          forma de saber en qué página estabas dentro de la sección.
        */}
        {(item.children ?? []).map((child) =>
          child.children?.length ? (
            <DropdownMenuSub key={child.id}>
              <DropdownMenuSubTrigger
                className={cn(child.children.some((leaf) => leaf.id === currentNodeId) && menuItemCurrent)}
              >
                {child.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-52">
                <DropdownMenuLabel>{child.label}</DropdownMenuLabel>
                {child.children.map((leaf) => (
                  <DropdownMenuItem
                    key={leaf.id}
                    data-nav-id={leaf.id}
                    aria-current={leaf.id === currentNodeId ? "page" : undefined}
                    className={cn(leaf.id === currentNodeId && menuItemCurrent)}
                    onSelect={() => onSelectNode(leaf.id)}
                  >
                    {leaf.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : (
            <DropdownMenuItem
              key={child.id}
              data-nav-id={child.id}
              aria-current={child.id === currentNodeId ? "page" : undefined}
              className={cn(child.id === currentNodeId && menuItemCurrent)}
              onSelect={() => onSelectNode(child.id)}
            >
              {child.label}
            </DropdownMenuItem>
          )
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** El mismo separador corto y centrado que marca los grupos del panel. */
function RailDivider() {
  return <span aria-hidden className="my-1 w-8 shrink-0 border-t border-border/60" />;
}

/** Una mitad del conmutador plegado, con el mismo relleno de elegido que el panel abierto. */
function RailModeButton({ label, selected, onSelect, children }: { label: string; selected: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onSelect}
          aria-label={label}
          aria-pressed={selected}
          className="group/mode relative flex size-8 items-center justify-center rounded-md text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
        >
          {selected && <span className="absolute inset-0 rounded-md bg-primary/15 ring-1 ring-primary/40" />}
          <span className="relative flex">{children}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export function SidebarIconRail({
  navigation,
  currentNodeId,
  holdsCurrent,
  onSelectRoot,
  onSelectNode,
  mode,
  onModeChange,
  onExpand,
  onOpenFeedback,
  brandMark,
  brandLabel,
  className,
}: SidebarIconRailProps) {
  const t = useT();
  const { chrome, brand, settings, settingsAll, workspaceMenuExtra, brandAction, onNavigate } = useShellConfig();
  const hasWorkspaceMenu = !brandAction && chrome.settings && settings.length > 0;
  return (
    <nav
      aria-label={t("shell.compactNav")}
      className={cn(
        "flex h-full w-16 flex-col items-center gap-1 overflow-y-auto border-r border-border/60 bg-surface px-2 py-4",
        className
      )}
    >
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-sidebar-toggle
            onClick={onExpand}
            aria-label={t("shell.expandMenu")}
            aria-expanded={false}
            className="mb-2 flex size-7 shrink-0 items-center justify-center rounded-lg pointer-coarse:size-11 text-text-muted transition-colors hover:bg-background hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <PanelLeftOpen className="size-4" strokeWidth={2} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">{t("shell.expandMenu")}</TooltipContent>
      </Tooltip>

      {/* La marca del producto: está siempre, también en la documentación.
          Con `brandAction`, tocarla hace eso. Con ajustes que ofrecer, es el mismo disparador de WorkspaceMenu que
          la fila expandida del panel; sin ellos, se queda en tooltip. */}
      {hasWorkspaceMenu ? (
        <WorkspaceMenu
          side="right"
          align="start"
          trigger={
            <button
              type="button"
              aria-label={brandLabel}
              data-testid="workspace-menu-trigger-rail"
              className="mb-2 flex size-8 shrink-0 items-center justify-center rounded-lg pointer-coarse:size-11 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {brandMark}
            </button>
          }
          productName={brand.productName}
          tagline={brand.tagline}
          groups={settings}
          all={settingsAll}
          onNavigate={onNavigate}
          extra={workspaceMenuExtra}
        />
      ) : (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={brandAction ? `${brandLabel}: ${brandAction.label}` : brandLabel}
              data-testid={brandAction ? "brand-action-rail" : undefined}
              onClick={brandAction?.onSelect}
              className={cn(
                "mb-2 flex size-8 shrink-0 items-center justify-center rounded-lg pointer-coarse:size-11",
                brandAction && "transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              )}
            >
              {brandMark}
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{brandAction?.label ?? brandLabel}</TooltipContent>
        </Tooltip>
      )}

      {/* Workspace / Agente IA: el mismo conmutador del panel, apilado. */}
      {chrome.modeSwitch && (
        <div className="mb-1 flex shrink-0 flex-col gap-1 rounded-lg bg-tab-track p-1 pointer-coarse:p-0">
          <RailModeButton label={t("shell.mode.workspace")} selected={mode === "workspace"} onSelect={() => onModeChange("workspace")}>
            <LayoutGrid className={cn("size-4", mode === "workspace" && "text-primary")} strokeWidth={2} />
          </RailModeButton>
          <RailModeButton label={t("shell.mode.agent")} selected={mode === "agent"} onSelect={() => onModeChange("agent")}>
            {/* A todo color parecía el elegido aunque no lo fuera: en reposo va apagado. */}
            <ClipperIcon className={cn("size-5 transition", mode !== "agent" && "opacity-60 grayscale group-hover/mode:opacity-100 group-hover/mode:grayscale-0")} />
          </RailModeButton>
        </div>
      )}

      <RailDivider />

      {/* Los títulos de grupo no caben en 64px: se vuelven separadores. */}
      {navigation.map((entry, index) =>
        entry.kind === "group" ? (
          <RailDivider key={`group-${index}`} />
        ) : entry.children?.length ? (
          <RailSectionMenu
            currentNodeId={currentNodeId}
            key={entry.id}
            item={entry}
            active={holdsCurrent(entry, currentNodeId)}
            onSelectNode={onSelectNode}
          />
        ) : (
          <RailButton
            key={entry.id}
            label={entry.label}
            active={holdsCurrent(entry, currentNodeId)}
            badge={Boolean(entry.badge)}
            onClick={() => onSelectRoot(entry)}
          >
            <entry.icon className="size-[18px]" strokeWidth={2} />
          </RailButton>
        )
      )}

      <div className="mt-auto flex w-full flex-col items-center gap-1 pt-2">
        <RailDivider />
        <RailButton label={t("common.comments")} onClick={onOpenFeedback}>
          <MessageSquare className="size-4" strokeWidth={2} />
        </RailButton>
      </div>
    </nav>
  );
}
