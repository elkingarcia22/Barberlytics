import * as React from "react";
import { ShellHeaderSlotProvider } from "@/components/app-shell/shellHeaderSlot";
import { PANEL_HEAD_TITLE_CLASS, PanelHeadLineSlotProvider } from "@/components/overlays/PanelHeadLine";
import { Heading, Text } from "@/components/typography";
import { ThemaIcon } from "@/icons";

/**
 * Los marcos de las fichas de bloques: un cajón, un panel y una página quietos. Los de verdad ocupan la pantalla
 * entera; aquí se dibuja solo el marco y lo de dentro son las piezas reales.
 */

export const noop = (): void => undefined;

export interface FaceProps {
  title: string;
  description?: string;
  width?: number;
  foot?: React.ReactNode;
  children?: React.ReactNode;
}

/** Un cajón o un panel quieto: la cabecera con su cierre, el cuerpo y el pie. Es inerte: lo de dentro no toma el foco de la página. */
export function Face({ title, description, width = 420, foot, children }: FaceProps) {
  const [headLine, setHeadLine] = React.useState<HTMLElement | null>(null);
  return (
    <div inert className="flex flex-col rounded-2xl border border-border bg-surface text-left shadow-card" style={{ width }}>
      <div className="group/panel-head flex items-start justify-between gap-3 px-5 pb-3 pt-4">
        <div>
          <Heading level={4} as="p" className={PANEL_HEAD_TITLE_CLASS}>{title}</Heading>
          {description && <Text size="sm" tone="muted">{description}</Text>}
          <div ref={setHeadLine} className="empty:hidden" />
        </div>
        <ThemaIcon name="close" size="sm" tone="muted" />
      </div>
      <div className="flex flex-col gap-5 px-5 pb-5">
        <PanelHeadLineSlotProvider value={headLine}>{children}</PanelHeadLineSlotProvider>
      </div>
      {foot && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{foot}</div>}
    </div>
  );
}

/** El marco de la aplicación en pequeño: su cabecera propia, para que las migas no salgan en la de la documentación. */
export function PageFrame({ width, children }: { width?: number; children: React.ReactNode }) {
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  return (
    <div className="flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background text-left" style={width ? { width } : undefined}>
      <div ref={setHost} className="flex min-h-12 items-center border-b border-border bg-surface px-5" />
      <div className="flex min-w-0 flex-col p-5">
        <ShellHeaderSlotProvider value={host}>{children}</ShellHeaderSlotProvider>
      </div>
    </div>
  );
}
