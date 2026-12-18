import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { radiusValues } from "./radiusData";

/**
 * La regla de la escala, por capas: un panel de cobro se separa en panel, tarjeta y botón, cada
 * uno con su radio. Invertir los radios enseña el error: lo de dentro más redondo que lo de fuera.
 */

type Owner = "panel" | "card" | "button";

const LAYERS: { id: Owner; name: string }[] = [
  { id: "panel", name: "Panel" },
  { id: "card", name: "Tarjeta" },
  { id: "button", name: "Botón" },
];
const RIGHT = { panel: "3xl", card: "xl", button: "md" } as const;
const WRONG = { panel: "md", card: "3xl", button: "full" } as const;
const CLASS: Record<string, string> = { md: "rounded-md", xl: "rounded-xl", "3xl": "rounded-3xl", full: "rounded-full" };

const LAYER_GAP = 84;
const APART = "translateY(96px) scale(0.8) rotateX(52deg) rotateZ(-14deg)";
const ASSEMBLE_MS = 1100;

function Plate({ owner, radii, apart, broken }: { owner: Owner; radii: Record<Owner, string>; apart: boolean; broken: boolean }) {
  const own = (who: Owner) => who === owner;
  const hide = (who: Owner) => (own(who) ? "" : "invisible");
  const chip = (who: Owner) =>
    own(who) && (
      <span
        className={cn(
          "absolute -top-3 left-4 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-opacity duration-500",
          broken ? "bg-warning text-warning-foreground" : "bg-primary text-primary-foreground",
          apart ? "opacity-100" : "opacity-0"
        )}
      >
        {radii[who]}
      </span>
    );
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
      <div className={cn("relative w-full max-w-sm border p-5 transition-[border-radius] duration-500", CLASS[radii.panel], own("panel") ? "border-border/60 bg-surface shadow-drawer" : apart ? "border-dashed border-foreground/25 bg-foreground/[0.03]" : "border-transparent")}>
        {chip("panel")}
        <p className={cn("mb-3 text-sm font-semibold text-text-primary", hide("panel"))}>Cobro de la cita</p>
        <div className={cn("relative border p-4 transition-[border-radius] duration-500", CLASS[radii.card], own("card") ? "border-border/60 bg-card" : "border-transparent")}>
          {chip("card")}
          <div className={cn("flex items-start justify-between gap-3", hide("card"))}>
            <span>
              <span className="block text-sm font-medium text-text-primary">Julián Mora</span>
              <span className="block text-xs text-text-muted">Corte y barba</span>
            </span>
            <Badge variant="positive">Atendido</Badge>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className={cn("text-lg font-semibold tabular-nums text-text-primary", hide("card"))}>$45.000</span>
            <span className={cn("relative", hide("button"))}>
              {chip("button")}
              <Button size="sm" tabIndex={-1} className={cn("transition-[border-radius] duration-500", CLASS[radii.button])}>
                Cobrar
              </Button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RadiusLayers() {
  const reduced = useReducedMotion();
  const { radius } = useTheme();
  const values = radiusValues(radius);
  const [apart, setApart] = React.useState(!reduced);
  const [broken, setBroken] = React.useState(false);
  const [lifted, setLifted] = React.useState<Owner | null>(null);
  const radii = broken ? WRONG : RIGHT;

  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setApart(false), ASSEMBLE_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <div className="relative h-[380px] overflow-hidden rounded-3xl border border-border/60 bg-background [perspective:2000px]">
        <div
          className="absolute inset-0 transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{ transform: apart ? APART : "none" }}
        >
          {LAYERS.map((layer, index) => {
            const z = apart ? index * LAYER_GAP + (lifted === layer.id ? 34 : 0) : 0;
            return (
              <div
                key={layer.id}
                className={cn("absolute inset-0 transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none", lifted && lifted !== layer.id && "opacity-30")}
                style={{ transform: `translateZ(${z}px)`, transitionDelay: apart ? `${index * 90}ms` : `${(LAYERS.length - index) * 70}ms` }}
              >
                <Plate owner={layer.id} radii={radii} apart={apart} broken={broken} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <ol className="flex flex-col gap-1.5" onPointerLeave={() => setLifted(null)}>
          {LAYERS.map((layer, index) => {
            const token = radii[layer.id];
            const px = token === "full" ? "píldora" : values[`--radius-${token}`];
            return (
              <li key={layer.id}>
                <button
                  type="button"
                  onPointerEnter={() => setLifted(layer.id)}
                  onFocus={() => setLifted(layer.id)}
                  onBlur={() => setLifted(null)}
                  onClick={() => setApart(true)}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    lifted === layer.id ? "bg-primary/10" : "hover:bg-muted"
                  )}
                >
                  <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                  <span className="flex-1 text-sm font-semibold text-text-primary">{layer.name}</span>
                  <code className={cn("font-mono text-xs", broken ? "text-warning" : "text-primary")}>rounded-{token}</code>
                  <span className="w-14 text-right font-mono text-xs tabular-nums text-text-muted">{px}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="flex items-start gap-2 text-sm text-text-secondary">
          <ThemaIcon name={broken ? "warning" : "check"} size="sm" tone={broken ? "warning" : "positive"} className="mt-0.5 shrink-0" />
          {broken ? "La tarjeta es más redonda que su panel y el botón es una píldora: las curvas chocan." : "Cada capa un poco menos redonda que la de fuera: las curvas se acompañan."}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => setApart((value) => !value)}>
            <ThemaIcon name="layers" size="sm" />
            {apart ? "Armar el panel" : "Ver las capas"}
          </Button>
          <label className="flex items-center gap-2.5">
            <Switch checked={broken} onCheckedChange={setBroken} />
            <span className="text-sm font-medium text-text-primary">Invertir los radios</span>
          </label>
        </div>
      </div>
    </div>
  );
}
