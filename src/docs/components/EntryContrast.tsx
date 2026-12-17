import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "../pages/dos/DosBits";
import { LevelChip } from "../pages/dos/contrastKit";
import { SCALE_MAX, TONE_CLASSES, levelOf, measure, useRemeasure } from "../pages/dos/contrastMeasure";

/**
 * El contraste de cualquier componente del registro, medido en vivo: se pinta el componente y se
 * recorre cada texto que de verdad se ve, con el fondo que tiene detrás. Lo que no pasa sube arriba
 * y se marca en el propio componente. Al lado, cuántas paradas tiene con Tab.
 */

const TEXT_MIN = 4.5;
const MAX_ROWS = 8;
const LABEL_MAX = 26;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface Sample {
  key: string;
  label: string;
  ratio: number;
  /** Dónde queda el texto dentro del escenario, para marcarlo encima. */
  box: React.CSSProperties;
}

/** Los elementos con texto propio (no el de sus hijos) que se ven en pantalla. */
function textNodes(root: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>("*").forEach((node) => {
    if (node.closest("svg")) return;
    const own = [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim());
    if (!own || node.getClientRects().length === 0) return;
    const style = getComputedStyle(node);
    if (style.visibility === "hidden" || Number(style.opacity) === 0) return;
    found.push(node);
  });
  return found;
}

function labelOf(node: HTMLElement): string {
  const text = [...node.childNodes]
    .filter((child) => child.nodeType === Node.TEXT_NODE)
    .map((child) => child.textContent ?? "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > LABEL_MAX ? `${text.slice(0, LABEL_MAX - 1)}…` : text;
}

function scan(root: HTMLElement): { samples: Sample[]; stops: number } {
  const seen = new Map<string, Sample>();
  const base = (root.parentElement ?? root).getBoundingClientRect();
  for (const node of textNodes(root)) {
    const label = labelOf(node);
    const ratio = measure(node).ratio;
    const key = `${label}|${ratio.toFixed(1)}`;
    const rect = node.getBoundingClientRect();
    const box = { left: rect.left - base.left - 3, top: rect.top - base.top - 3, width: rect.width + 6, height: rect.height + 6 };
    if (!seen.has(key)) seen.set(key, { key, label, ratio, box });
  }
  const samples = [...seen.values()].sort((a, b) => a.ratio - b.ratio);
  return { samples, stops: root.querySelectorAll(FOCUSABLE).length };
}

export function EntryContrast({ children }: { children: React.ReactNode }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const [result, setResult] = React.useState<{ samples: Sample[]; stops: number }>({ samples: [], stops: 0 });
  const [hovered, setHovered] = React.useState<string | null>(null);

  const run = React.useCallback(() => {
    if (stage.current) setResult(scan(stage.current));
  }, []);
  useRemeasure(run);
  // Muchos componentes terminan de pintarse después (gráficos, datos, animaciones de entrada).
  React.useEffect(() => {
    const timers = [400, 1200, 2400].map((ms) => window.setTimeout(run, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [run]);

  const { samples, stops } = result;
  const passing = samples.filter((sample) => sample.ratio >= TEXT_MIN).length;
  const failing = React.useMemo(() => samples.filter((sample) => sample.ratio < TEXT_MIN), [samples]);
  // Memorizado: los recuadros se recalculan solo si cambia lo medido o lo señalado.
  const marks = React.useMemo(() => {
    const highlight = samples.find((sample) => sample.key === hovered);
    return highlight ? [highlight] : failing;
  }, [samples, hovered, failing]);

  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      {/* Con tope de alto: un bloque grande no empuja la medida fuera de la pantalla; se mide entero igual. */}
      <div className="relative max-h-[560px] min-w-0 overflow-hidden bg-background p-card">
        <div ref={stage} className="flex min-h-[260px] items-center justify-center">
          {children}
        </div>
        <Marks marks={marks} />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="flex min-w-0 flex-col gap-5 border-t border-border/50 p-6 sm:p-8 xl:border-l xl:border-t-0">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className={cn("font-heading text-6xl font-bold leading-none tabular-nums", failing.length ? "text-destructive-text" : "text-text-primary")}>{passing}</span>
              <span className="font-heading text-2xl font-bold text-text-muted">/ {samples.length}</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-secondary">textos pasan AA</p>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-4xl font-bold leading-none tabular-nums text-text-primary">{stops}</span>
              <kbd className="rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] font-bold text-text-secondary shadow-card">Tab</kbd>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-secondary">paradas con teclado</p>
          </div>
        </div>

        {samples.length === 0 ? (
          <p className="text-sm text-text-muted">Este componente no pinta texto propio: lo que se mide es lo que le pongas dentro.</p>
        ) : (
          <ul className="flex flex-col gap-2.5" onPointerLeave={() => setHovered(null)}>
            {samples.slice(0, MAX_ROWS).map((sample) => {
              const tone = sample.ratio >= TEXT_MIN ? "success" : levelOf(sample.ratio).tone;
              return (
                <li
                  key={sample.key}
                  onPointerEnter={() => setHovered(sample.key)}
                  className={cn("grid grid-cols-[minmax(0,5rem)_minmax(0,1fr)_2rem_auto] items-center gap-2 sm:grid-cols-[minmax(0,7rem)_minmax(0,1fr)_2.5rem_5rem] sm:gap-3 rounded-lg px-1.5 py-1 text-sm transition-colors", hovered === sample.key && "bg-muted/60")}
                >
                  <span className="truncate font-medium text-text-secondary">{sample.label}</span>
                  <span className="relative h-2 overflow-hidden rounded-full bg-surface-muted">
                    <span className={cn("absolute inset-0 origin-left rounded-full transition-transform duration-700 ease-out-expo", TONE_CLASSES[tone].bar)} style={{ transform: `scaleX(${Math.min(1, sample.ratio / SCALE_MAX)})` }} />
                    <span aria-hidden className="absolute inset-y-0 w-px bg-text-primary/50" style={{ left: `${(TEXT_MIN / SCALE_MAX) * 100}%` }} />
                  </span>
                  <span className="text-right font-mono text-xs font-bold tabular-nums text-text-primary">{sample.ratio.toFixed(1)}</span>
                  <LevelChip ratio={sample.ratio} className="justify-self-start" />
                </li>
              );
            })}
          </ul>
        )}
        {samples.length > MAX_ROWS && <p className="text-xs text-text-muted">Y {samples.length - MAX_ROWS} textos más, todos por encima de estos.</p>}
        {failing.length > 0 && (
          <p className="flex items-start gap-2 text-sm text-text-secondary">
            <ThemaIcon name="warning" className="mt-0.5 size-4 shrink-0 text-warning-text" />
            Lo marcado en el componente queda por debajo de 4,5 : 1. Si es texto grande (18 px o 14 px en negrita) basta 3 : 1.
          </p>
        )}
      </div>
    </GlowCard>
  );
}

/** Los recuadros sobre el componente: lo que no pasa, o lo que se está señalando en la lista. */
function Marks({ marks }: { marks: Sample[] }) {
  return (
    <>
      {marks.map((mark) => (
        <span
          key={mark.key}
          aria-hidden
          className={cn("dos-rise pointer-events-none absolute rounded-md border-2 border-dashed", mark.ratio >= TEXT_MIN ? "border-success" : "border-destructive")}
          style={mark.box}
        />
      ))}
    </>
  );
}
