import * as React from "react";
import { ThemaIcon } from "@/icons";
import { AIButton, AiAnalyzingState, AiGeneratedBadge, ClipperOrb, type ClipperOrbState } from "@/components/ai-interaction";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { toHex, useCopy, useTokens } from "./colorTokens";

/**
 * IA en la ficha Color: el gradiente propio de la inteligencia artificial, vivo. Clipper cambia de
 * estado, las cinco paradas se abren y se copian, y abajo las piezas reales que lo usan.
 */

const ORB_STATES: readonly { id: ClipperOrbState; name: string; note: string }[] = [
  { id: "idle", name: "Reposo", note: "Gira despacio: está, pero no molesta." },
  { id: "listening", name: "Escuchando", note: "Gira rápido y late: te está oyendo." },
  { id: "thinking", name: "Pensando", note: "El halo se aviva: está trabajando." },
];

const AI_STOPS = ["--color-ai-stop-1", "--color-ai-stop-2", "--color-ai-stop-3", "--color-ai-stop-4", "--color-ai-stop-5"] as const;
const AI_SURFACES = [
  { token: "--color-ai-bg", cls: "bg-ai-bg", name: "Fondo IA" },
  { token: "--color-ai-border", cls: "border-ai-border", name: "Borde IA" },
] as const;

/** La barra de «analizando» avanza sola para que se vea moverse; vuelve a empezar al llegar. */
const PROGRESS_STEP = 4;
const PROGRESS_TICK_MS = 160;
const PHASES = ["Leyendo la agenda de la semana…", "Buscando huecos para Mateo…", "Listo: 3 huecos sugeridos"] as const;

function useLoopingProgress(): number {
  const [value, setValue] = React.useState(12);
  React.useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setValue((current) => (current >= 100 ? 8 : Math.min(100, current + PROGRESS_STEP))), PROGRESS_TICK_MS);
    return () => window.clearInterval(id);
  }, []);
  return value;
}

function OrbStage() {
  const [state, setState] = React.useState<ClipperOrbState>("idle");
  const current = ORB_STATES.find((item) => item.id === state) ?? ORB_STATES[0];
  return (
    <div className="ai-mesh-agent relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-ai-border bg-ai-bg p-8 lg:m-2">
      <ClipperOrb size={168} state={state} />
      <div className="text-center">
        <p className="font-heading text-3xl font-bold tracking-tight text-ai-gradient">Lo que hace la IA, se ve.</p>
        <p key={state} className="dos-rise mt-1 text-sm text-text-secondary">
          {current.note}
        </p>
      </div>
      <div role="radiogroup" aria-label="Estado de Clipper" className="flex gap-1 rounded-full border border-ai-border bg-card/70 p-1 backdrop-blur-sm">
        {ORB_STATES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === state}
            onClick={() => setState(item.id)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === state ? "bg-ai-gradient text-[color:var(--color-ai-ink)] shadow-ai-premium" : "text-text-secondary hover:text-text-primary"
            )}
          >
            {item.name}
          </button>
        ))}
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

/** Las piezas del producto que llevan el gradiente: el botón, la marca de procedencia y la espera. */
function InProduct() {
  const progress = useLoopingProgress();
  const phase = PHASES[progress >= 100 ? 2 : progress >= 50 ? 1 : 0];
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <GlowCard className="flex flex-col gap-4 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Para pedirle algo</p>
        <div className="flex flex-1 items-center">
          <AIButton label="Sugerir huecos" />
        </div>
        <p className="text-xs text-text-muted">AIButton · nunca el primario de marca.</p>
      </GlowCard>
      <GlowCard className="flex flex-col gap-4 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Lo escribió la IA</p>
        <div className="flex flex-1 flex-col justify-center gap-1.5 rounded-2xl border border-border/60 bg-surface p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Resumen <AiGeneratedBadge />
          </p>
          <p className="text-sm text-text-secondary">Viene cada 3 semanas; toca invitarlo.</p>
        </div>
        <p className="text-xs text-text-muted">AiGeneratedBadge · el orbe, sin palabras.</p>
      </GlowCard>
      <GlowCard className="flex flex-col gap-4 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Está trabajando</p>
        <div className="flex flex-1 items-center">
          <AiAnalyzingState variant="inline" title={phase} progress={progress} className="w-full" />
        </div>
        <p className="flex items-center gap-1.5 text-xs text-text-muted">
          <ThemaIcon name="info" className="size-3.5" />
          AiAnalyzingState · la única espera de la IA.
        </p>
      </GlowCard>
    </div>
  );
}

export function AiLab() {
  return (
    <div className="flex flex-col gap-4">
      <GlowCard className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <OrbStage />
        <Spectrum />
      </GlowCard>
      <InProduct />
    </div>
  );
}
