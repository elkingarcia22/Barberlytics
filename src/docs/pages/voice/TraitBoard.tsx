import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { TYPE_MS, useTypewriter } from "./useTypewriter";
import { useVoice } from "./useVoice";
import type { VoiceTrait } from "./voiceData";
import "./voice.css";
import "../dos/dos.css";

type Trait = VoiceTrait;

/** Cuándo empieza a escribirse el texto bueno: después de tachar el malo. */
const TYPE_DELAY = 1100;
/** Cuánto se queda quieto el rasgo ya escrito antes de pasar al siguiente. */
const HOLD_MS = 3800;

const cycleFor = (trait: Trait) => TYPE_DELAY + trait.example.after.length * TYPE_MS + HOLD_MS;

/** El mismo mensaje, sin el rasgo (se tacha) y con él (se escribe). */
function TraitScene({ trait }: { trait: Trait }) {
  const { shown, done } = useTypewriter(trait.example.after, TYPE_DELAY);
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="relative flex min-h-[300px] flex-col justify-center gap-4 overflow-hidden rounded-[28px] border border-border/60 bg-gradient-to-br from-surface via-background to-primary/10 p-5 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/15 blur-3xl" aria-hidden />

        <div className="dos-rise relative max-w-md rounded-2xl rounded-bl-md border border-destructive/25 bg-card/80 px-4 py-3 shadow-card backdrop-blur">
          <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-destructive">
            <ThemaIcon name="close" size="xs" tone="negative" /> Sin el rasgo
          </p>
          <p className="voice-fade text-sm leading-relaxed text-text-secondary" style={{ "--fade-delay": "700ms" } as React.CSSProperties}>
            <span className="voice-strike" style={{ "--strike-delay": "350ms" } as React.CSSProperties}>
              {trait.example.before}
            </span>
          </p>
        </div>

        <div className="relative ml-auto w-full max-w-md rounded-2xl rounded-br-md border border-success/30 bg-card px-4 py-3.5 shadow-drawer">
          <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-success">
            <ThemaIcon name="check" size="xs" tone="positive" /> {trait.name}
          </p>
          <p className="min-h-[3em] font-heading text-lg font-semibold leading-snug text-text-primary" aria-label={trait.example.after}>
            <span aria-hidden>{shown}</span>
            {!done && <span aria-hidden className="dos-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] bg-primary" />}
          </p>
        </div>

        <p className={cn("relative ml-auto flex items-center gap-2 rounded-full bg-primary/15 px-3.5 py-1.5 text-xs font-semibold text-text-primary transition-opacity duration-300", done ? "dos-pop opacity-100" : "opacity-0")}>
          <ThemaIcon name="idea" size="xs" tone="primary" />
          {trait.example.why}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <p className="dos-rise flex items-start gap-2.5 rounded-2xl bg-success/10 px-4 py-3 text-sm leading-relaxed text-text-primary" style={{ "--i": 1 } as React.CSSProperties}>
          <ThemaIcon name="check" size="sm" tone="positive" className="mt-0.5 shrink-0" />
          {trait.is}
        </p>
        <p className="dos-rise flex items-start gap-2.5 rounded-2xl bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-text-primary" style={{ "--i": 2 } as React.CSSProperties}>
          <ThemaIcon name="close" size="sm" tone="negative" className="mt-0.5 shrink-0" />
          <span>
            <span className="font-semibold">No es: </span>
            {trait.isNot}
          </span>
        </p>
      </div>
    </div>
  );
}

/**
 * Los cuatro rasgos como una escena: el mismo mensaje se tacha sin el rasgo y se escribe con él.
 * Los rasgos avanzan solos (la barra dice cuánto falta); pasar el puntero o elegir uno lo detiene.
 * Debajo, la prueba rápida que resuelve las dudas.
 */
export function TraitBoard() {
  const reduced = useReducedMotion();
  const { voice } = useVoice();
  const TRAITS = voice.traits;
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [chosen, setChosen] = React.useState(false);
  const trait = TRAITS[index] ?? TRAITS[0];
  const playing = !reduced && !paused && !chosen;

  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % TRAITS.length), cycleFor(trait));
    return () => window.clearTimeout(timer);
  }, [playing, trait, TRAITS.length]);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        <div role="tablist" aria-label="Rasgos de la voz" className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:content-start">
          {TRAITS.map((item, position) => {
            const active = position === index;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setIndex(position);
                  setChosen(true);
                }}
                className={cn(
                  "group relative flex flex-col gap-1 overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-[background-color,border-color,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                  active ? "border-primary/40 bg-card shadow-card" : "border-transparent hover:bg-muted"
                )}
              >
                <span className={cn("font-heading text-3xl font-bold tabular-nums transition-colors", active ? "text-primary" : "text-text-muted group-hover:text-text-secondary")}>0{position + 1}</span>
                <span className={cn("text-sm font-semibold leading-snug", active ? "text-text-primary" : "text-text-secondary")}>{item.name}</span>
                {active && playing && (
                  <span key={`${item.id}-${index}`} aria-hidden className="dos-timer absolute inset-x-0 bottom-0 h-[3px] bg-primary" style={{ animationDuration: `${cycleFor(item)}ms` }} />
                )}
              </button>
            );
          })}
        </div>
        <TraitScene key={trait.id} trait={trait} />
      </div>

      <p className="flex items-start gap-3 rounded-3xl border border-primary/25 bg-primary/10 px-5 py-4 text-sm leading-relaxed text-text-primary">
        <ThemaIcon name="scissors" size="sm" tone="primary" className="mt-0.5 shrink-0" />
        <span>
          <span className="font-semibold">Prueba rápida. </span>
          {voice.test}
        </span>
      </p>
    </div>
  );
}
