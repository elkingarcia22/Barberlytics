import * as React from "react";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/** Si la lista vive dentro de la tarjeta de un `PanelField`, que ya dice qué es y se cierra al tocarlo. */
export const InsidePanelField = React.createContext(false);

/**
 * El pie, siempre a la vista mientras se recorre la lista. Es opaco (`!`: el vidrio del sistema lo dejaría ver a
 * través) y baja hasta el borde del panel: su `::after` tapa el margen que queda debajo.
 */
const FOOTER =
  "sticky -bottom-4 z-[1] flex flex-wrap items-center gap-2 border-t border-border !bg-[--list-foot] !backdrop-blur-none p-3 [--list-foot:hsl(var(--popover))] lg:[--list-foot:var(--glass-solid)] after:pointer-events-none after:absolute after:inset-x-0 after:-mt-px after:top-full after:h-12 after:bg-[--list-foot]";

export interface InlineListProps {
  title: string;
  /** Una línea de ayuda. Dentro de un campo no se pinta: la lee el lector de pantalla. */
  description?: string;
  /** Lo que hay que saber antes de elegir («los avisos le llegan al nuevo»). Se ve siempre. */
  note?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * La lista abierta en su sitio. Dentro de un `PanelField` sigue la misma tarjeta, sin otra cabecera; suelta, trae la
 * suya con cierre. No tiene scroll propio: se desplaza el panel, y el pie se queda a la vista.
 */
export function InlineList({ title, description, note, onClose, footer, children }: InlineListProps) {
  const t = useT();
  const inField = React.useContext(InsidePanelField);
  const descriptionId = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (!inField) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [inField]);
  return (
    <section
      ref={ref}
      aria-label={title}
      aria-describedby={description ? descriptionId : undefined}
      className={cn("flex flex-col", !inField && "scroll-mt-4 overflow-clip rounded-2xl border border-border bg-surface shadow-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-moderate")}
    >
      {inField ? (
        description && (
          <span id={descriptionId} className="sr-only">
            {description}
          </span>
        )
      ) : (
        <header className="flex items-start gap-3 border-b border-border bg-muted/30 px-4 py-3">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Heading level={4}>{title}</Heading>
            {description && (
              <Text as="span" id={descriptionId} size="ui" tone="muted" className="lg:line-clamp-1">
                {description}
              </Text>
            )}
          </span>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("common.close")} className="-mr-1 shrink-0">
            <ThemaIcon name="close" />
          </Button>
        </header>
      )}
      <div className="flex flex-col gap-3 p-3">
        {note && (
          <Text size="ui" tone="muted" className="px-1">
            {note}
          </Text>
        )}
        {children}
      </div>
      {footer && <footer className={FOOTER}>{footer}</footer>}
    </section>
  );
}
