import * as React from "react";
import { WIDE_QUERY } from "@/lib/viewport";
import { createPortal } from "react-dom";
import { X } from "@/icons/glyphs/X";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { useShellSidePanelHost } from "@/components/app-shell/shellAgentPanelSlot";
import { AGENT_PANEL_WIDTH, OVERLAY_INSET, agentPanelTransition } from "@/components/ai/agentPanelMotion";
import { DrawerShell, type DrawerShellProps } from "./DrawerShell";
import { LoadingRegion, SkeletonPanel } from "@/components/feedback/Skeletons";
import { PanelAncestorsProvider, useExclusivePanel } from "./exclusivePanel";
import { PANEL_FOOTER_SLOT_CLASS, PanelFooterSlotProvider, usePanelFooterSlot } from "./PanelFooter";
import { PANEL_HEAD_LINE_SLOT_CLASS, PANEL_HEAD_TITLE_CLASS, PanelHeadLineSlotProvider, usePanelHeadLineSlot } from "./PanelHeadLine";

/**
 * SIDE PANEL SHELL
 *
 * Un panel de trabajo que se abre *al lado* del contenido en vez de encima:
 * entra por la derecha, empuja la página —que se estrecha— y la deja a la
 * vista y usable. No flota: es una columna más de la interfaz, pegada al
 * borde, debajo de la cabecera —que no se mueve— y separada de la página por
 * su propio tono de superficie, sin contorno. Es el mismo gesto del panel del Agente IA, para tareas que
 * se hacen mirando lo de atrás: el detalle de una cita con la agenda al lado,
 * un cobro, un bloqueo.
 *
 * Tiene la misma anatomía y las mismas props que `DrawerShell` —cabecera con
 * título y descripción, cuerpo con scroll, pie con acciones—, así que pasar
 * de uno a otro es cambiar el nombre. Y cae solo a un `DrawerShell` que sube
 * desde abajo cuando no hay sitio para dos columnas (celular y tablet) o no hay
 * shell alrededor: como las ventanas de la reserva en línea.
 *
 * No es modal: no atrapa el foco ni pone velo. Solo hay uno abierto a la vez en
 * toda la app: al abrirse cierra el que hubiera (`exclusivePanel`).
 */

export type SidePanelShellProps = Pick<DrawerShellProps, "open" | "onOpenChange" | "title" | "description" | "leading" | "headerActions" | "tabs" | "children" | "loading" | "footer" | "actions" | "size" | "className" | "showCloseButton" | "disablePadding" | "compactAs" | "compactCancelLabel" | "closeDisabled" | "confirmDiscard" | "compactBack">;

/** A partir de este ancho de ventana caben la página y el panel uno junto al otro. */
const SIDE_BY_SIDE_QUERY = WIDE_QUERY;
/** Algo más ancho que el del Agente IA: aquí van formularios. */
const PANEL_WIDTH = `max(${AGENT_PANEL_WIDTH}, min(460px, 42vw))`;
/** El hueco que ocupa: el panel flota separado del borde, como el de Clipper (arriba, abajo y a la derecha). */
const PANEL_OUTER_WIDTH = `calc(${PANEL_WIDTH} + ${OVERLAY_INSET}px)`;
/** La hoja de abajo (celular y tablet): alta para formularios, pero sin tapar del todo la página. */
const BOTTOM_SHEET_STYLE: React.CSSProperties = { maxHeight: "calc(100dvh - 4rem)" };

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const query = window.matchMedia(SIDE_BY_SIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const fits = () => typeof window.matchMedia === "function" && window.matchMedia(SIDE_BY_SIDE_QUERY).matches;

export function SidePanelShell(props: SidePanelShellProps) {
  const { open = false, onOpenChange, title, description, leading, headerActions, tabs, children, loading = false, footer, actions, className, showCloseButton = true, disablePadding = false } = props;
  const t = useT();
  const host = useShellSidePanelHost();
  const sideBySide = React.useSyncExternalStore(subscribe, fits, () => false);
  const panelRef = React.useRef<HTMLElement>(null);
  const inline = host !== null && sideBySide;
  const [footerSlot, setFooterSlot] = usePanelFooterSlot();
  const [headLineSlot, setHeadLineSlot] = usePanelHeadLineSlot();
  // Sin sitio al lado, quien se apunta es el `DrawerShell` en que se convierte.
  const { covered, lineage } = useExclusivePanel(inline && open, "beside", () => onOpenChange?.(false));

  // Escape cierra, como en un drawer, y al abrir el foco entra al panel.
  React.useEffect(() => {
    // Solo al abrirse: con `onOpenChange` nuevo en cada repintado, le quitaba el foco a un filtro abierto y lo cerraba.
    if (inline && open && !covered) panelRef.current?.focus({ preventScroll: true });
  }, [inline, open, covered]);
  React.useEffect(() => {
    if (!inline || !open || covered) return;
    const onKey = (event: KeyboardEvent) => {
      // Un menú o un select abierto dentro se cierra primero con su propio Escape.
      if (event.key === "Escape" && !event.defaultPrevented) onOpenChange?.(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [inline, open, covered, onOpenChange]);

  // En celular y tablet no hay sitio para dos columnas: sube desde abajo, al alcance del pulgar, como
  // las ventanas de la reserva en línea. Deja ver un poco de la página arriba.
  if (!inline || !host) return <DrawerShell {...props} side="bottom" contentStyle={BOTTOM_SHEET_STYLE} />;

  return createPortal(
    <div
      className="h-full shrink-0 overflow-hidden"
      data-side-panel-open={(open && !covered) || undefined}
      inert={covered}
      style={{ width: open && !covered ? PANEL_OUTER_WIDTH : 0, transition: agentPanelTransition("width") }}
    >
      <div className="h-full" style={{ width: PANEL_OUTER_WIDTH, padding: `${OVERLAY_INSET}px ${OVERLAY_INSET}px ${OVERLAY_INSET}px 0` }}>
        {open && (
          <aside
            ref={panelRef}
            tabIndex={-1}
            role="complementary"
            aria-label={title}
            data-slot="side-panel"
            className={cn("side-panel-glow flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-card focus-visible:outline-none", className)}
            style={{ width: PANEL_WIDTH }}
          >
            {(title || description || showCloseButton) && (
              <header className={cn("group/panel-head flex shrink-0 gap-3 px-5 pb-2 pt-4", leading ? "items-center" : "items-start")}>
                {leading && <div className="shrink-0">{leading}</div>}
                <div className="min-w-0 flex-1">
                  {title && <h2 className={cn("truncate font-heading text-base font-semibold text-text-primary", PANEL_HEAD_TITLE_CLASS)}>{title}</h2>}
                  {description && <p className="truncate text-sm text-text-secondary">{description}</p>}
                  <div ref={setHeadLineSlot} className={PANEL_HEAD_LINE_SLOT_CLASS} />
                </div>
                {headerActions && <div className="flex shrink-0 items-center gap-1">{headerActions}</div>}
                {showCloseButton && (
                  <Button variant="secondary" size="icon-sm" aria-label={t("common.close")} onClick={() => onOpenChange?.(false)}>
                    <X />
                  </Button>
                )}
              </header>
            )}
            {tabs && <div className="shrink-0 overflow-hidden px-5 pb-1 pt-3 [scrollbar-gutter:stable]">{tabs}</div>}
            <div className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable]", !disablePadding && "px-5 pb-5 pt-3")}>
              <PanelHeadLineSlotProvider value={headLineSlot}>
              <PanelFooterSlotProvider value={footerSlot}>
                {loading ? (
                  <LoadingRegion>
                    <SkeletonPanel />
                  </LoadingRegion>
                ) : (
                  <PanelAncestorsProvider value={lineage}>{children}</PanelAncestorsProvider>
                )}
              </PanelFooterSlotProvider>
              </PanelHeadLineSlotProvider>
            </div>
            <div ref={setFooterSlot} className={PANEL_FOOTER_SLOT_CLASS} />
            {footer ? footer : actions ? <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-5 py-4">{actions}</footer> : null}
          </aside>
        )}
      </div>
    </div>,
    host
  );
}
