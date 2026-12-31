import * as React from "react";
import { createPortal } from "react-dom";
import { Heading, Text } from "@/components/typography";
import { cn } from "@/lib/utils";

/**
 * PANEL HEAD LINE
 *
 * La cabecera de un panel donde se hace algo: el nombre del panel queda de rótulo, lo que va quedando manda en
 * grande («Hoy · 9:30 a. m.») y lo que lo acompaña va debajo («Con Daniela · 30 min»). Quien lo declara puede estar
 * tan dentro del cuerpo como haga falta: sube a la cabecera (`SidePanelShell` o `DrawerShell`), igual que
 * `PanelFooter` baja al pie, y el nombre se achica solo. Fuera de un panel se pinta donde está.
 */

/** Sin panel, `undefined`; con panel, `null` hasta que su cabecera está montada. */
const PanelHeadLineSlotContext = React.createContext<HTMLElement | null | undefined>(undefined);

/** El hueco de la cabecera: el panel lo pinta bajo su título y lo comparte con lo de dentro. */
export function usePanelHeadLineSlot(): [HTMLElement | null, (node: HTMLElement | null) => void] {
  return React.useState<HTMLElement | null>(null);
}

export const PanelHeadLineSlotProvider = PanelHeadLineSlotContext.Provider;

/** Clases del hueco: no ocupa nada mientras nadie pone nada en él. */
export const PANEL_HEAD_LINE_SLOT_CLASS = "min-w-0 empty:hidden";

/** El nombre del panel, de rótulo cuando la cabecera (`group/panel-head`) lleva lo que va quedando. */
export const PANEL_HEAD_TITLE_CLASS =
  "group-has-[[data-slot=panel-head-line]]/panel-head:font-sans group-has-[[data-slot=panel-head-line]]/panel-head:text-sm group-has-[[data-slot=panel-head-line]]/panel-head:font-medium group-has-[[data-slot=panel-head-line]]/panel-head:opacity-80";

export interface PanelHeadLineProps {
  /** El dato que manda: la hora, el total, cuántos faltan. */
  title: React.ReactNode;
  /** Lo que lo acompaña: con quién, o qué falta. */
  lead?: React.ReactNode;
  className?: string;
}

export function PanelHeadLine({ title, lead, className }: PanelHeadLineProps) {
  const slot = React.useContext(PanelHeadLineSlotContext);
  const line = (
    <div data-slot="panel-head-line" className={cn("min-w-0", className)}>
      <Heading level={3} as="p" className="tabular-nums lg:truncate">
        {title}
      </Heading>
      {lead && (
        <Text size="sm" tone="secondary" className="lg:truncate">
          {lead}
        </Text>
      )}
    </div>
  );
  if (slot === undefined) return line;
  // Mientras la cabecera se monta no se pinta en el cuerpo: lo empujaba y el campo abierto se desplazaba de más.
  return slot ? createPortal(line, slot) : null;
}
