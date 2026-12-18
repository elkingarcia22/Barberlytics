import * as React from "react";
import { motion } from "framer-motion";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GuideTitle } from "./GuidePart";
import { ASKS, type Ask } from "./aiAsks";

/**
 * La portada de «Trabajar con la IA»: se escribe un pedido en español y la pantalla se arma sola
 * con las piezas del catálogo, cada una con su nombre. Pasa por cuatro pedidos; tocar uno lo fija.
 */

const CHAR_MS = 22;
const HOLD_MS = 3200;

/** El pedido escribiéndose letra a letra; al terminar avisa. Se monta de nuevo por pedido. */
function Typed({ text, onDone }: { text: string; onDone: () => void }) {
  const reduced = useReducedMotion();
  const [count, setCount] = React.useState(reduced ? text.length : 0);
  const done = React.useRef(onDone);
  React.useEffect(() => {
    done.current = onDone;
  });
  React.useEffect(() => {
    if (reduced) {
      done.current();
      return;
    }
    const timer = window.setInterval(() => {
      setCount((value) => {
        if (value >= text.length) {
          window.clearInterval(timer);
          done.current();
          return value;
        }
        return value + 1;
      });
    }, CHAR_MS);
    return () => window.clearInterval(timer);
  }, [text, reduced]);
  return (
    <>
      {text.slice(0, count)}
      {count < text.length && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-primary" />}
    </>
  );
}

function Composer({ ask, onTyped, built }: { ask: Ask; onTyped: () => void; built: boolean }) {
  return (
    <div className="space-y-4 rounded-[2rem] border border-border/60 bg-surface p-5 sm:p-6">
      <div className="flex gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-text-secondary">
          <ThemaIcon name="chat" size="sm" />
        </span>
        <p className="min-h-[3rem] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed text-text-primary">
          «<Typed key={ask.id} text={ask.prompt} onDone={onTyped} />»
        </p>
      </div>
      <div className="flex items-center gap-2 pl-12 text-xs text-text-muted">
        <ThemaIcon name="sparkles" size="xs" tone="primary" />
        {built ? "Elige del catálogo y arma:" : "Leyendo AGENTS.md y el catálogo…"}
      </div>
      <div className="grid min-h-[13rem] grid-cols-6 content-start gap-1.5 rounded-2xl border border-dashed border-border-strong p-2 sm:ml-12">
        {built &&
          ask.blocks.map((block, i) => (
            <motion.span
              key={`${ask.id}-${i}`}
              className={cn(
                "flex items-center justify-center rounded-lg border px-1 font-mono text-[10px] sm:text-[11px]",
                block.span,
                block.h,
                block.accent ? "border-primary/60 bg-primary/15 text-primary" : "border-border/60 bg-muted text-text-secondary"
              )}
              initial={{ opacity: 0, scale: 0.85, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: i * 0.14, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              {block.piece}
            </motion.span>
          ))}
      </div>
    </div>
  );
}

export function AiHero({ actions }: { actions: React.ReactNode }) {
  const [index, setIndex] = React.useState(0);
  const [built, setBuilt] = React.useState(false);
  const [pinned, setPinned] = React.useState(false);
  const ask = ASKS[index];

  React.useEffect(() => {
    if (!built || pinned) return;
    const timer = window.setTimeout(() => {
      setBuilt(false);
      setIndex((value) => (value + 1) % ASKS.length);
    }, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [built, pinned]);

  const choose = (i: number) => {
    setPinned(true);
    setBuilt(false);
    setIndex(i);
  };

  return (
    <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-6">
        <GuideTitle eyebrow="Empezar · Claude, Cursor, Codex, Gemini" first="Pídele por" second="lo que se ve." lead="En español y por la tarea, no por el nombre de la pieza. Ella elige del catálogo." />
        <div role="radiogroup" aria-label="Pedidos de ejemplo" className="flex flex-wrap gap-2">
          {ASKS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={i === index}
              onClick={() => choose(i)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === index ? "border-primary bg-primary text-primary-foreground" : "border-border/60 text-text-secondary hover:bg-muted"
              )}
            >
              {item.short}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </div>
      <Composer ask={ask} built={built} onTyped={() => setBuilt(true)} />
    </header>
  );
}
