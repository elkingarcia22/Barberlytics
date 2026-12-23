import * as React from "react";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useT } from "@/i18n";

/** La lista abierta en su sitio, bajo su campo: cabecera con cierre, la lista y un pie con la acción. */
export function InlineList({ title, description, onClose, footer, children }: { title: string; description?: string; onClose: () => void; footer?: React.ReactNode; children: React.ReactNode }) {
  const t = useT();
  const ref = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);
  return (
    <section ref={ref} aria-label={title} className="flex scroll-mt-4 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-200">
      <header className="flex items-start gap-3 border-b border-border bg-muted/30 px-4 py-3">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Heading level={4}>{title}</Heading>
          {description && (
            <Text as="span" size="xs" tone="muted">
              {description}
            </Text>
          )}
        </span>
        <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("common.close")} className="-mr-1 shrink-0">
          <ThemaIcon name="close" />
        </Button>
      </header>
      <div className="max-h-[26rem] overflow-y-auto overscroll-contain p-3 max-lg:p-4">{children}</div>
      {footer && <footer className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/30 px-4 py-3">{footer}</footer>}
    </section>
  );
}

