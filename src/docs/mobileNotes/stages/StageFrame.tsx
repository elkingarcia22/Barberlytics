import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { MORPH, SIDES, type NoteSide, type StageProps } from "./sides";

/** El fondo común: el mismo alto para todas las notas, así la tarjeta no salta. */
export function StageBackdrop({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative h-[500px] min-w-0 overflow-hidden bg-surface-subtle bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]", className)}>
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,hsl(var(--primary)/0.12),transparent_62%)]" />
      {children}
    </div>
  );
}

/** Una escena que cambia de forma: arriba, los dos lados; en medio, lo que cambia; abajo, un control o la medida. */
export function StageFrame({ side, onSide, footer, children }: StageProps & { footer?: React.ReactNode; children: React.ReactNode }) {
  return (
    <StageBackdrop>
      <div className="relative flex h-full flex-col items-center gap-3 p-4">
        <div role="group" aria-label="Lado que se ve" className="flex gap-1 rounded-full border border-border bg-popover p-1">
          {(Object.keys(SIDES) as NoteSide[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === side}
              onClick={() => onSide(key)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                key === side ? "bg-primary/15 text-primary" : "text-text-secondary hover:text-text-primary"
              )}
            >
              <ThemaIcon name={SIDES[key].icon} className="size-3.5" />
              {SIDES[key].label}
            </button>
          ))}
        </div>
        <div className="grid min-h-0 w-full flex-1 grid-cols-[minmax(0,1fr)] place-items-center">{children}</div>
        {footer && <div className="flex min-h-9 flex-wrap items-center justify-center gap-2">{footer}</div>}
      </div>
    </StageBackdrop>
  );
}

/** La ventana del navegador que se vuelve teléfono. Lo de dentro es lo que se compara. */
export function MorphDevice({ side, children }: { side: NoteSide; children: React.ReactNode }) {
  const isApp = side === "app";
  return (
    <div
      className={cn("flex max-w-full flex-col overflow-hidden border bg-popover shadow-2xl", MORPH, isApp ? "border-primary/50" : "border-border")}
      style={{ width: isApp ? 260 : 420, height: isApp ? 370 : 290, borderRadius: isApp ? 36 : 16 }}
    >
      <DeviceBar side={side} />
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

export function DeviceBar({ side }: { side: NoteSide }) {
  return (
    <div aria-hidden className={cn("flex h-8 shrink-0 items-center gap-1.5 px-4", side === "app" ? "justify-center" : "border-b border-border/60")}>
      {side === "app" ? <span className="h-2.5 w-16 rounded-full bg-foreground/15" /> : [0, 1, 2].map((dot) => <span key={dot} className="size-2 rounded-full bg-foreground/20" />)}
    </div>
  );
}

/** La cifra de cada lado; la del lado que se ve, encendida. */
export function Measure({ side, label, web, app }: { side: NoteSide; label: string; web: string; app: string }) {
  const value = (key: NoteSide, text: string) => <span className={cn("rounded-full px-2 py-0.5 font-mono tabular-nums transition-colors duration-500", side === key ? "bg-primary/15 font-semibold text-primary" : "text-text-muted")}>{text}</span>;
  return (
    <p className="flex items-center gap-1 rounded-full border border-border bg-popover px-3 py-1.5 text-xs text-text-secondary">
      {label}
      {value("web", web)}
      <ThemaIcon name="arrowRight" className="size-3 text-text-muted" />
      {value("app", app)}
    </p>
  );
}
