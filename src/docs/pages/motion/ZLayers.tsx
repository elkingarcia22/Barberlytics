import * as React from "react";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { LAYERS } from "./motionData";

/**
 * Las capas de apilado como una pantalla desarmada: la página abajo y, encima, cada pieza que
 * flota en su lámina, en el orden de su z-index. Pasar por una capa la levanta.
 */

const LAYER_GAP = 50;
const APART = "translateY(190px) scale(0.72) rotateX(54deg) rotateZ(-10deg)";
const ASSEMBLE_MS = 1200;

/** La pieza de cada capa, colocada donde vive en una pantalla de 16:10, y su relleno armada. */
const PIECES: Record<string, { pos: string; fill: string }> = {
  "--z-raised": { pos: "left-[22%] right-[30%] top-[38%] h-[7%] rounded-sm", fill: "bg-surface-muted ring-1 ring-border/60" },
  "--z-sticky": { pos: "left-[20%] right-[28%] top-[20%] h-[8%] rounded-md", fill: "bg-muted ring-1 ring-border/60" },
  "--z-rail": { pos: "bottom-[7%] left-[34%] h-[9%] w-[28%] rounded-full", fill: "bg-surface-nav shadow-rail" },
  "--z-sidebar": { pos: "bottom-0 left-0 top-[10%] w-[17%] rounded-bl-xl", fill: "bg-surface-nav ring-1 ring-border/60" },
  "--z-header": { pos: "inset-x-0 top-0 h-[10%] rounded-t-xl", fill: "bg-muted ring-1 ring-border/60" },
  "--z-drawer": { pos: "bottom-0 right-0 top-0 w-[26%] rounded-r-xl", fill: "bg-muted ring-1 ring-border/60 shadow-drawer" },
  "--z-overlay": { pos: "inset-0 rounded-xl", fill: "bg-foreground/25" },
  "--z-dialog": { pos: "left-[33%] top-[32%] h-[36%] w-[34%] rounded-lg", fill: "bg-muted ring-1 ring-border/60 shadow-drawer" },
  "--z-popover": { pos: "right-[30%] top-[12%] h-[24%] w-[16%] rounded-md", fill: "bg-muted ring-1 ring-border/60 shadow-card" },
  "--z-toast": { pos: "right-[3%] top-[4%] h-[9%] w-[24%] rounded-md", fill: "bg-primary shadow-card" },
};

/** El relleno de una pieza: el suyo armada; separada, todas en el primario para que se lean. */
function pieceFill(token: string, apart: boolean, lifted: boolean) {
  if (!apart) return PIECES[token].fill;
  if (token === "--z-overlay") return lifted ? "bg-primary/30 ring-2 ring-primary" : "bg-primary/[0.06] ring-1 ring-primary/40";
  return lifted ? "bg-primary/70 ring-2 ring-primary" : "bg-primary/30 ring-2 ring-primary/60";
}

/** La página: lo que no flota. */
function Page() {
  return (
    <span className="absolute inset-0 overflow-hidden rounded-xl border border-border/60 bg-background">
      <span className="absolute bottom-[20%] left-[20%] right-[28%] top-[32%] rounded-lg border border-border/60 bg-surface-muted" />
      {[0, 1, 2].map((row) => (
        <span key={row} className="absolute left-[23%] right-[32%] h-[4%] rounded-sm bg-muted" style={{ top: `${50 + row * 9}%` }} />
      ))}
    </span>
  );
}

export function ZLayers() {
  const reduced = useReducedMotion();
  const [apart, setApart] = React.useState(!reduced);
  const [lifted, setLifted] = React.useState<string | null>(null);
  const item = LAYERS.find((layer) => layer.token === lifted);

  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setApart(false), ASSEMBLE_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
      <div className="relative h-[480px] overflow-hidden rounded-3xl border border-border/60 bg-surface [perspective:2000px]">
        <div className="absolute inset-0 flex items-center justify-center py-6 pl-28 pr-6">
          <div className="relative aspect-[16/10] w-full max-w-sm [transform-style:preserve-3d] transition-transform duration-1000 ease-out-expo motion-reduce:transition-none" style={{ transform: apart ? APART : "none" }}>
            <div className="absolute inset-0" style={{ transform: "translateZ(0px)" }}>
              <Page />
            </div>
            {LAYERS.map((layer, index) => {
              const isLifted = lifted === layer.token;
              const z = apart ? (index + 1) * LAYER_GAP + (isLifted ? 40 : 0) : 0;
              const dimmed = lifted && !isLifted;
              const hidden = !apart && (layer.token === "--z-overlay" || layer.token === "--z-dialog");
              return (
                <div
                  key={layer.token}
                  className={cn(
                    "absolute inset-0 transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none",
                    apart && "rounded-xl border border-dashed border-foreground/20",
                    dimmed && "opacity-40",
                    hidden && "opacity-0"
                  )}
                  style={{ transform: `translateZ(${z}px)`, transitionDelay: apart ? `${index * 50}ms` : `${(LAYERS.length - index) * 35}ms` }}
                >
                  <span className={cn("absolute transition-colors duration-300", PIECES[layer.token].pos, pieceFill(layer.token, apart, isLifted))} />
                  {apart && (
                    <span
                      className={cn(
                        "absolute -left-2 top-1/2 -translate-x-full -translate-y-1/2 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-sm font-semibold transition-colors",
                        isLifted ? "bg-primary text-primary-foreground" : "bg-surface-muted text-text-secondary"
                      )}
                    >
                      {layer.value} · {layer.name}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <ol className="grid grid-cols-2 gap-1" onPointerLeave={() => setLifted(null)}>
          {LAYERS.map((layer) => (
            <li key={layer.token}>
              <button
                type="button"
                onPointerEnter={() => setLifted(layer.token)}
                onFocus={() => setLifted(layer.token)}
                onBlur={() => setLifted(null)}
                onClick={() => setApart(true)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  lifted === layer.token ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <span className="min-w-0 truncate text-sm font-medium text-text-primary">{layer.name}</span>
                <span className="font-mono text-[11px] tabular-nums text-text-muted">{layer.value}</span>
              </button>
            </li>
          ))}
        </ol>
        <p key={item?.token ?? "none"} className="dos-rise min-h-[2.5rem] px-1 text-sm text-text-secondary">
          {item ? (
            <>
              <code className="font-mono text-xs text-primary">{item.cls}</code> · {item.use}
            </>
          ) : (
            "Un componente elige una capa; nunca escribe un z-index."
          )}
        </p>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setApart((value) => !value)}>
          <ThemaIcon name="layers" size="sm" />
          {apart ? "Armar la pantalla" : "Ver las capas"}
        </Button>
      </div>
    </div>
  );
}
