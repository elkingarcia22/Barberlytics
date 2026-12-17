import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CopyAction } from "../../dos/DosDocLayout";

/**
 * Piezas de las guías de trabajo (Cómo usar, Flujo de trabajo, Trabajar con la IA): un recorrido
 * de pasos que avanza solo, una terminal que escribe sus líneas, un pedido copiable y un
 * explorador de carpetas. Todo es tipografía y superficies del tema; el movimiento es de CSS
 * (`dos-rise`, `dos-timer`) y se apaga con reduced motion.
 */

/* ── Recorrido de pasos ────────────────────────────────────────────────────────────────── */

export interface WorkStep {
  id: string;
  title: string;
  icon: IconName;
  /** Una línea: qué se hace y dónde. */
  summary: string;
  content: React.ReactNode;
}

/** Cuánto dura cada paso cuando el recorrido avanza solo. */
const STEP_MS = 5200;

export function StepPlayer({ steps, label }: { steps: readonly WorkStep[]; label: string }) {
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const reduced = useReducedMotion();
  const step = steps[index] ?? steps[0];
  if (!step) return null;
  const isLast = index === steps.length - 1;

  // El avance lo marca el final de la barra de tiempo: sin temporizadores ni efectos.
  const onTimerEnd = () => {
    if (isLast) {
      setPlaying(false);
      return;
    }
    setIndex(index + 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ol aria-label={label} className="flex w-full min-w-0 items-center gap-1 overflow-x-auto pb-1 sm:w-auto sm:flex-1">
          {steps.map((item, i) => {
            const isActive = i === index;
            const isDone = i < index;
            return (
              <li key={item.id} className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIndex(i);
                    setPlaying(false);
                  }}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-1.5 text-sm sm:pr-3 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive ? "bg-primary text-primary-foreground" : "text-text-secondary hover:bg-muted"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full font-mono text-[11px] font-bold",
                      isActive ? "bg-primary-foreground/20" : isDone ? "bg-primary/15 text-primary" : "bg-surface-muted text-text-muted"
                    )}
                  >
                    {isDone ? <ThemaIcon name="check" className="size-3.5" /> : i + 1}
                  </span>
                  <span className="max-sm:sr-only">{item.title}</span>
                </button>
                {i < steps.length - 1 && <span aria-hidden className={cn("h-px w-4 transition-colors", isDone ? "bg-primary" : "bg-border")} />}
              </li>
            );
          })}
        </ol>
        {!reduced && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (playing) {
                setPlaying(false);
                return;
              }
              if (isLast) setIndex(0);
              setPlaying(true);
            }}
          >
            <ThemaIcon name={playing ? "pause" : "rocket"} />
            {playing ? "Pausar" : "Recorrer solo"}
          </Button>
        )}
      </div>

      <div className="relative h-0.5 overflow-hidden rounded-full bg-border/60">
        {playing && (
          <span key={step.id} onAnimationEnd={onTimerEnd} className="dos-timer absolute inset-0 bg-primary" style={{ animationDuration: `${STEP_MS}ms` }} />
        )}
      </div>

      <div key={step.id} className="dos-rise grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:items-start">
        <div className="space-y-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ThemaIcon name={step.icon} className="size-6" />
          </span>
          <p className="font-mono text-xs text-text-muted">
            Paso {index + 1} de {steps.length}
          </p>
          <h3 className="font-heading text-2xl font-bold tracking-tight text-text-primary">{step.title}</h3>
          <p className="text-[15px] leading-relaxed text-text-secondary">{step.summary}</p>
          <div className="flex gap-2 pt-1">
            <Button variant="ghost" size="sm" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              <ThemaIcon name="arrowLeft" /> Anterior
            </Button>
            <Button variant="ghost" size="sm" disabled={isLast} onClick={() => setIndex(index + 1)}>
              Siguiente <ThemaIcon name="arrowRight" />
            </Button>
          </div>
        </div>
        <div className="min-w-0">{step.content}</div>
      </div>
    </div>
  );
}

/* ── Terminal ──────────────────────────────────────────────────────────────────────────── */

export interface TerminalLine {
  text: string;
  tone?: "ok" | "warn" | "muted";
}

/** Una terminal que escribe sus líneas en cascada. Cambia la `key` para que vuelva a correr. */
export function Terminal({ command, lines, className }: { command: string; lines: readonly TerminalLine[]; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border/60 bg-surface-subtle font-mono text-xs leading-relaxed", className)}>
      <div className="flex items-center gap-1.5 border-b border-border/50 px-4 py-2">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2.5 rounded-full bg-border" />
        ))}
        <span className="ml-2 text-[11px] text-text-muted">terminal</span>
      </div>
      <div className="space-y-1 overflow-x-auto p-4">
        <p className="text-text-primary">
          <span className="text-primary">$</span> {command}
        </p>
        {lines.map((line, i) => (
          <p
            key={`${line.text}-${i}`}
            className={cn("dos-rise whitespace-pre", line.tone === "ok" ? "text-success-text" : line.tone === "warn" ? "text-warning-text" : "text-text-muted")}
            style={{ "--i": i + 2 } as React.CSSProperties}
          >
            {line.text}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ── Pedido copiable ───────────────────────────────────────────────────────────────────── */

export function PromptCard({ prompt, note, active, onSelect }: { prompt: string; note?: string; active?: boolean; onSelect?: () => void }) {
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-3 rounded-2xl border p-4 transition-colors",
        active ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/70"
      )}
    >
      <button type="button" onClick={onSelect} aria-pressed={onSelect ? Boolean(active) : undefined} className="flex flex-1 gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
        <ThemaIcon name="chat" className="mt-0.5 size-4 shrink-0 text-primary" />
        <span className="space-y-1">
          <span className="block text-sm font-medium leading-relaxed text-text-primary">«{prompt}»</span>
          {note && <span className="block text-xs text-text-muted">{note}</span>}
        </span>
      </button>
      <div className="flex justify-end">
        <CopyAction text={prompt} label="Copiar" variant="ghost" />
      </div>
    </div>
  );
}

/* ── Explorador de carpetas ────────────────────────────────────────────────────────────── */

export interface TreeEntry {
  path: string;
  /** Sangría: 0 en la raíz. */
  depth: number;
  folder?: boolean;
  /** Etiqueta pequeña a la derecha (zona, tipo…). */
  tag?: string;
  tagTone?: "ok" | "warn" | "danger" | "info";
  detail: React.ReactNode;
}

const TAG_TONES = {
  ok: "bg-status-positive/10 text-success-text",
  warn: "bg-status-warning/15 text-warning-text",
  danger: "bg-status-negative/10 text-destructive-text",
  info: "bg-status-info/10 text-info-text",
} as const;

export function FileExplorer({ entries, label, highlight }: { entries: readonly TreeEntry[]; label: string; highlight?: (entry: TreeEntry) => boolean }) {
  const [selected, setSelected] = React.useState(entries.find((entry) => !entry.folder)?.path ?? entries[0]?.path);
  const current = entries.find((entry) => entry.path === selected) ?? entries[0];
  if (!current) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <ul aria-label={label} className="overflow-hidden rounded-2xl border border-border/60 bg-surface-subtle py-2 font-mono text-[12.5px]">
        {entries.map((entry) => {
          const isSelected = entry.path === current.path;
          const dim = highlight ? !highlight(entry) : false;
          const name = entry.path.split("/").filter(Boolean).pop() ?? entry.path;
          return (
            <li key={entry.path}>
              <button
                type="button"
                onClick={() => setSelected(entry.path)}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full items-center gap-2 py-1.5 pr-3 text-left transition-[background-color,opacity] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  isSelected ? "bg-primary/10 text-text-primary" : "text-text-secondary hover:bg-muted",
                  dim && "opacity-40"
                )}
                style={{ paddingLeft: `${12 + entry.depth * 16}px` }}
              >
                <ThemaIcon name={entry.folder ? "layers" : "file"} className={cn("size-3.5 shrink-0", isSelected ? "text-primary" : "text-text-muted")} />
                <span className="min-w-0 flex-1 truncate">
                  {name}
                  {entry.folder ? "/" : ""}
                </span>
                {entry.tag && <span className={cn("shrink-0 rounded-full px-2 py-0.5 font-sans text-[10px] font-semibold", TAG_TONES[entry.tagTone ?? "info"])}>{entry.tag}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div key={current.path} className="dos-rise space-y-2 lg:sticky lg:top-24 lg:self-start">
        <p className="break-all font-mono text-sm font-semibold text-primary">{current.path}</p>
        <div className="text-[15px] leading-relaxed text-text-secondary">{current.detail}</div>
      </div>
    </div>
  );
}
