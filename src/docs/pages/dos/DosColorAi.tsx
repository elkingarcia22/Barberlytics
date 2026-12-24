import * as React from "react";
import { ClipperOrb } from "@/components/ai-interaction";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { toHex, useCopy, useTokens } from "./colorTokens";

/**
 * IA en la ficha Color: solo lo que es color. El gradiente propio de la inteligencia artificial, sus
 * cinco paradas (se abren y se copian) y su fondo y borde. Los estados de Clipper y las piezas que lo
 * llevan viven en sus propias fichas.
 */

const AI_STOPS = ["--color-ai-stop-1", "--color-ai-stop-2", "--color-ai-stop-3", "--color-ai-stop-4", "--color-ai-stop-5"] as const;
const AI_SURFACES = [
  { token: "--color-ai-bg", cls: "bg-ai-bg", name: "Fondo IA" },
  { token: "--color-ai-border", cls: "border-ai-border", name: "Borde IA" },
] as const;

function OrbStage() {
  return (
    <div className="ai-mesh-agent relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-ai-border bg-ai-bg p-8 lg:m-2">
      <ClipperOrb size={168} />
      <div className="text-center">
        <p className="font-heading text-3xl font-bold tracking-tight text-ai-gradient">Lo que hace la IA, se ve.</p>
        <p className="mt-1 text-sm text-text-secondary">Un gradiente propio, apartado de la marca.</p>
      </div>
    </div>
  );
}

function Spectrum() {
  const values = useTokens([...AI_STOPS, ...AI_SURFACES.map((item) => item.token)]);
  const [open, setOpen] = React.useState<number | null>(null);
  const [copied, copy] = useCopy();
  return (
    <div className="flex flex-col gap-4 p-4 lg:py-6">
      <div>
        <p className="text-sm font-semibold text-text-primary">Cinco paradas, separadas de la marca</p>
        <p className="text-xs text-text-muted">Así nadie confunde una sugerencia con una acción suya. Abre una para ver su valor.</p>
      </div>
      <div className="flex h-44 gap-1.5" onPointerLeave={() => setOpen(null)}>
        {AI_STOPS.map((token, index) => {
          const hex = toHex(values[token]);
          const isOpen = open === index;
          return (
            <button
              key={token}
              type="button"
              onPointerEnter={() => setOpen(index)}
              onFocus={() => setOpen(index)}
              onClick={() => copy(hex)}
              aria-label={`Parada ${index + 1}: ${hex}. Copiar`}
              className={cn(
                "relative flex min-w-0 flex-col justify-end overflow-hidden rounded-2xl p-2.5 text-left text-[color:var(--color-ai-ink)] transition-[flex-grow] duration-500 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isOpen ? "grow-[4]" : "grow"
              )}
              style={{ backgroundColor: `var(${token})`, flexBasis: 0 }}
            >
              <span className={cn("whitespace-nowrap font-mono text-[11px] font-semibold drop-shadow transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0")}>
                {copied === hex ? "Copiado" : hex}
              </span>
              <span className={cn("whitespace-nowrap text-[10px] drop-shadow transition-opacity duration-300", isOpen ? "opacity-80" : "opacity-0")}>stop-{index + 1}</span>
            </button>
          );
        })}
      </div>
      <div className="h-2 rounded-full bg-ai-gradient" />
      <div className="grid grid-cols-2 gap-2">
        {AI_SURFACES.map((item) => (
          <div key={item.token} className="flex items-center gap-2.5 rounded-2xl border border-border/60 bg-card/60 p-2.5">
            <span className={cn("size-8 shrink-0 rounded-lg border-2", item.cls === "bg-ai-bg" ? "border-border/60 bg-ai-bg" : "border-ai-border bg-transparent")} />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-text-primary">{item.name}</span>
              <span className="block truncate font-mono text-[11px] text-text-muted">
                {item.cls} · {toHex(values[item.token])}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AiLab() {
  return (
    <GlowCard className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <OrbStage />
      <Spectrum />
    </GlowCard>
  );
}
