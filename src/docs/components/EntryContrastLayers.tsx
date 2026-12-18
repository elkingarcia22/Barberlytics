import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { GlowCard } from "../pages/dos/DosBits";
import { LevelChip } from "../pages/dos/contrastKit";
import { ViewToggle } from "../pages/dos/DosColorA11y";
import { MIN_ALPHA, SCALE_MAX, TONE_CLASSES, levelOf, measure, ratioAtAlpha, useBreath, useRemeasure, type Measure } from "../pages/dos/contrastMeasure";
import type { DocVisualItem } from "../registry/types";

/**
 * El contraste de la página de Color, para cualquier pieza: el tipo elegido se separa en dos capas,
 * el fondo abajo y la tinta arriba, con un hilo por cada texto y su medida en vivo. La tinta respira
 * sola (o la llevas con el deslizador) para ver cuándo deja de pasar; arriba a la derecha se cambia
 * de tipo. Si la pieza solo tiene iconos, se miden los iconos, que piden 3 : 1.
 */

const TEXT_MIN = 4.5;
const ICON_MIN = 3;
const LIFT_PX = 80;
const MAX_PIECES = 6;
const LABEL_MAX = 18;

interface Piece {
  id: string;
  label: string;
  /** Lo que pide: 4,5 : 1 un texto, 3 : 1 un icono. */
  min: number;
  sample: Measure;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** La posición de un nodo dentro de `root`, sin contar transformaciones: así vale para las capas giradas. */
function offsetIn(node: HTMLElement, root: HTMLElement): { x: number; y: number } | undefined {
  let x = 0;
  let y = 0;
  let current: HTMLElement | null = node;
  while (current && current !== root) {
    x += current.offsetLeft;
    y += current.offsetTop;
    const parent = current.offsetParent as HTMLElement | null;
    if (parent && parent !== root && !root.contains(parent)) return undefined;
    current = parent;
  }
  return current === root ? { x, y } : undefined;
}

/** Los textos de la pieza (o sus iconos si no tiene texto), medidos y con su sitio. */
function piecesOf(root: HTMLElement): Piece[] {
  const texts: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>("*").forEach((node) => {
    if (node.closest("svg")) return;
    const own = [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim());
    if (own && node.offsetWidth > 0) texts.push(node);
  });
  const icons = texts.length ? [] : [...root.querySelectorAll("svg")].map((svg) => svg.parentElement).filter((node): node is HTMLElement => node instanceof HTMLElement && node.offsetWidth > 0);
  const nodes = (texts.length ? texts : icons).slice(0, MAX_PIECES);
  return nodes.flatMap((node, index) => {
    const at = offsetIn(node, root);
    if (!at) return [];
    const own = [...node.childNodes].filter((child) => child.nodeType === Node.TEXT_NODE).map((child) => child.textContent?.trim()).join(" ").trim();
    const label = texts.length ? (own.length > LABEL_MAX ? `${own.slice(0, LABEL_MAX)}…` : own) : `Icono ${index + 1}`;
    return [{ id: `${index}`, label, min: texts.length ? TEXT_MIN : ICON_MIN, sample: measure(node), x: at.x, y: at.y, w: node.offsetWidth, h: node.offsetHeight }];
  });
}

const FRAME = "relative rounded-2xl p-6";

export function LayeredContrast({ items }: { items: readonly DocVisualItem[] }) {
  const copy = React.useRef<HTMLDivElement>(null);
  const [selected, setSelected] = React.useState(items[0]?.id ?? "");
  const [pieces, setPieces] = React.useState<Piece[]>([]);
  const [exploded, setExploded] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [alpha, setAlpha] = useBreath(held);
  const current = items.find((item) => item.id === selected) ?? items[0];

  const remeasure = React.useCallback(() => {
    if (copy.current) setPieces(piecesOf(copy.current));
  }, []);
  useRemeasure(remeasure, current?.id);
  // La pieza entra con una transición: se vuelve a medir cuando ya tiene sus colores finales.
  React.useEffect(() => {
    const timers = [400, 1200].map((ms) => window.setTimeout(remeasure, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [remeasure, current?.id]);

  if (!current) return null;
  const ratios = pieces.map((piece) => ratioAtAlpha(piece.sample, alpha));
  const passing = pieces.filter((piece, index) => ratios[index] >= piece.min).length;

  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      {/* El escenario: la pieza en sus dos capas, una sobre otra. */}
      <div inert className="relative flex h-[380px] w-full min-w-0 items-center justify-center overflow-hidden bg-surface-subtle/40 [perspective:1400px] max-sm:h-[320px]">
        <div className="max-w-[70%] scale-[1.3] [transform-style:preserve-3d] max-sm:max-w-[88%] max-sm:scale-[0.85]">
          <div
            className="relative grid transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none [&>*]:col-start-1 [&>*]:row-start-1"
            style={{ transform: exploded ? "rotateX(56deg) rotateZ(-16deg) translateY(30px)" : "none" }}
          >
            {/* La copia que se mide: plana y sin ver, con sus colores de verdad. */}
            <div ref={copy} key={`copy-${current.id}`} aria-hidden className={cn(FRAME, "invisible border border-border bg-surface")}>
              {current.render()}
            </div>
            {/* Fondo: la pieza sin su tinta. */}
            <div
              key={`base-${current.id}`}
              aria-hidden
              className={cn(FRAME, "border border-border bg-surface shadow-premium [&_*]:!text-transparent [&_*]:![-webkit-text-fill-color:transparent] [&_img]:invisible [&_svg]:invisible [&_*::placeholder]:!text-transparent")}
            >
              <span
                className={cn(
                  "absolute -top-3 right-4 z-10 rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider !text-text-secondary ![-webkit-text-fill-color:currentColor] shadow-card ring-1 ring-border transition-opacity duration-500",
                  exploded ? "opacity-100" : "opacity-0"
                )}
              >
                Fondo
              </span>
              {current.render()}
            </div>
            {/* Tinta: solo los textos y los iconos, levantados. */}
            <div
              key={`ink-${current.id}`}
              aria-hidden
              className="transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
              style={{ transform: `translateZ(${exploded ? LIFT_PX : 0}px)` }}
            >
              <div
                className={cn(
                  FRAME,
                  "h-full border border-dashed transition-colors duration-500 [transform-style:preserve-3d]",
                  exploded ? "border-primary/50 bg-primary/[0.04]" : "border-transparent"
                )}
              >
                <span
                  className={cn(
                    "absolute -top-3 right-4 z-10 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-card transition-opacity duration-500",
                    exploded ? "opacity-100" : "opacity-0"
                  )}
                >
                  Tinta
                </span>
                {/* Un fantasma del fondo detrás de cada texto: sin él, un texto claro de un botón lleno no se vería en la tinta. */}
                {pieces.map((piece) => (
                  <span
                    key={`ghost-${piece.id}`}
                    className={cn("absolute rounded-md transition-opacity duration-500", exploded ? "opacity-40" : "opacity-0")}
                    style={{ left: piece.x - 4, top: piece.y - 2, width: piece.w + 8, height: piece.h + 4, backgroundColor: piece.sample.bg }}
                  />
                ))}
                <div style={{ opacity: alpha }} className="relative [&_*]:!border-transparent [&_*]:!bg-transparent [&_*]:!shadow-none [&_*]:![--tw-ring-color:transparent]">
                  {current.render()}
                </div>
                {pieces.map((piece, index) => {
                  const ok = ratios[index] >= piece.min;
                  const tone = ok ? "success" : levelOf(ratios[index]).tone;
                  return (
                    <React.Fragment key={piece.id}>
                      {/* El hilo: cae desde el texto hasta la capa de fondo. */}
                      <span
                        className={cn(
                          "absolute w-0 origin-top border-l-2 border-dashed transition-opacity duration-500",
                          exploded ? "opacity-100" : "opacity-0",
                          ok ? "border-success/70" : "border-destructive/80"
                        )}
                        style={{ left: piece.x + Math.min(12, piece.w / 2), top: piece.y + piece.h / 2, height: LIFT_PX, transform: "rotateX(-90deg)" }}
                      />
                      <span
                        className={cn("absolute whitespace-nowrap rounded-full bg-surface shadow-card ring-1 ring-border/60 transition-opacity duration-500", exploded ? "opacity-100" : "opacity-0")}
                        style={{ left: piece.x + piece.w + 4, top: piece.y - 10 }}
                      >
                        <span className={cn("block rounded-full px-1.5 py-px font-mono text-[10px] font-bold tabular-nums", TONE_CLASSES[tone].chip)}>{ratios[index].toFixed(1)}</span>
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5 border-t border-border/50 p-6 sm:p-8 xl:border-l xl:border-t-0">
        {items.length > 1 && (
          <div role="group" aria-label="Tipo que se mide" className="flex flex-wrap gap-1.5">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === current.id}
                onClick={() => setSelected(item.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item.id === current.id ? "bg-primary text-primary-foreground" : "bg-muted/60 text-text-secondary hover:bg-muted hover:text-text-primary"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className={cn("font-heading text-6xl font-bold leading-none tabular-nums", pieces.length && passing === pieces.length ? "text-text-primary" : "text-destructive-text")}>{passing}</span>
            <span className="font-heading text-2xl font-bold text-text-muted">/ {pieces.length}</span>
          </div>
          <span className="pb-1 text-sm font-semibold text-text-secondary">{pieces[0]?.min === ICON_MIN ? "iconos pasan 3 : 1" : "pasan AA"}</span>
        </div>

        <ul className="flex flex-col gap-3">
          {pieces.map((piece, index) => {
            const ratio = ratios[index];
            const tone = ratio >= piece.min ? "success" : levelOf(ratio).tone;
            return (
              <li key={piece.id} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_2.5rem_5rem] items-center gap-3 text-sm">
                <span className="truncate font-medium text-text-secondary" title={piece.label}>{piece.label}</span>
                <span className="relative h-2 overflow-hidden rounded-full bg-surface-muted">
                  <span className={cn("absolute inset-0 origin-left rounded-full", TONE_CLASSES[tone].bar)} style={{ transform: `scaleX(${Math.min(1, ratio / SCALE_MAX)})` }} />
                  <span aria-hidden className="absolute inset-y-0 w-px bg-text-primary/50" style={{ left: `${(piece.min / SCALE_MAX) * 100}%` }} />
                </span>
                <span className="text-right font-mono text-xs font-bold tabular-nums text-text-primary">{ratio.toFixed(1)}</span>
                {piece.min === ICON_MIN ? (
                  <span className={cn("justify-self-start whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold", TONE_CLASSES[tone].chip)}>{ratio >= ICON_MIN ? "Pasa" : "No pasa"}</span>
                ) : (
                  <LevelChip ratio={ratio} className="justify-self-start" />
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-2 rounded-2xl bg-muted/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-text-primary">Tinta</span>
            <span className="font-mono text-xs font-bold tabular-nums text-text-secondary">{Math.round(alpha * 100)} %</span>
          </div>
          <Slider
            aria-label="Opacidad de la tinta"
            min={MIN_ALPHA * 100}
            max={100}
            step={1}
            value={[Math.round(alpha * 100)]}
            onValueChange={([value]) => {
              setHeld(true);
              setAlpha(value / 100);
            }}
          />
        </div>

        <ViewToggle exploded={exploded} onChange={setExploded} />
      </div>
    </GlowCard>
  );
}
