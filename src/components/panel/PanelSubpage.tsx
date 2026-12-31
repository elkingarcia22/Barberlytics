import * as React from "react";
import { Heading } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useT } from "@/i18n";

/** Una página dentro del panel: entra desde el lado, con «Volver» y su título con la letra de la reserva. */
export function PanelSubpage({ title, onBack, aside, children }: { title: string; onBack: () => void; aside?: React.ReactNode; children: React.ReactNode }) {
  const t = useT();
  const backRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="flex flex-col gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-4 motion-safe:duration-moderate" data-testid="panel-subpage">
      <div className="flex items-center gap-2">
        <Button ref={backRef} type="button" variant="ghost" size="icon-sm" onClick={onBack} aria-label={t("common.back")} className="-ml-2 shrink-0">
          <ThemaIcon name="arrowLeft" />
        </Button>
        <Heading level={3} className="min-w-0 flex-1 truncate">
          {title}
        </Heading>
        {aside}
      </div>
      {children}
    </div>
  );
}

