import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useTheme } from "@/themes";
import { GlowCard } from "../pages/dos/DosBits";
import { LevelChip } from "../pages/dos/contrastKit";
import { ViewToggle } from "../pages/dos/DosColorA11y";
import { MIN_ALPHA, SCALE_MAX, TONE_CLASSES, levelOf, measure, ratioAtAlpha, useBreath, useRemeasure, type Measure } from "../pages/dos/contrastMeasure";
import type { DocVisualItem } from "../registry/types";
import { fitScene, type SceneTilt, type Size } from "./sceneFit";

/**
 * El contraste de la página de Color, para cualquier pieza: el tipo elegido se separa en dos capas,
 * el fondo abajo y la tinta arriba, con un hilo por cada texto y su medida en vivo. La tinta respira
 * sola (o la llevas con el deslizador) para ver cuándo deja de pasar; arriba a la derecha se cambia
 * de tipo. Si la pieza solo tiene iconos, se miden los iconos, que piden 3 : 1.
 */

const TEXT_MIN = 4.5;
const ICON_MIN = 3;
const LIFT_PX = 80;
/** Tumbada lo justo: más, y un texto largo deja de leerse. */
const TILT: SceneTilt = { x: 40, z: -11, lift: LIFT_PX, perspective: 1400 };
const SCENE_PAD = 24;
const SCENE_MAX_SCALE = 1.5;
/** Al respirar sola, la tinta no baja de aquí: se ve que falla sin que la pieza desaparezca. */
const BREATH_FLOOR = 0.4;
const MAX_PIECES = 6;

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

const inlineText = (node: HTMLElement) => node.textContent?.replace(/\s+/g, " ").trim() ?? "";

/** Los textos de la pieza (o sus iconos si no tiene texto), medidos y con su sitio. */
function piecesOf(root: HTMLElement): Piece[] {
  const texts: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>("*").forEach((node) => {
    if (node.closest("svg")) return;
    const own = [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim());
    if (own && node.offsetWidth > 0) texts.push(node);
  });
  const icons = texts.length ? [] : [...root.querySelectorAll("svg")].map((svg) => svg.parentElement).filter((node): node is HTMLElement => node instanceof HTMLElement && node.offsetWidth > 0);
  const frame = root.getBoundingClientRect();
  // Si algo de fuera escala la página, se deshace aquí.
  const zoom = frame.width / root.offsetWidth || 1;
  const found: (Omit<Piece, "id" | "label"> & { node: HTMLElement })[] = [];
  for (const node of texts.length ? texts : icons) {
    const sample = measure(node);
    // Una negrita dentro de un párrafo ya medido, con su misma tinta, repetiría la medida.
    if (found.some((other) => other.node.contains(node) && other.sample.text === sample.text && other.sample.bg === sample.bg)) continue;
    // El sitio es el de lo escrito, no el de su caja: un párrafo ocupa todo el ancho aunque diga dos palabras.
    const range = document.createRange();
    range.selectNodeContents(node);
    const at = (texts.length ? range : node).getBoundingClientRect();
    if (!at.width) continue;
    found.push({ node, min: texts.length ? TEXT_MIN : ICON_MIN, sample, x: (at.left - frame.left) / zoom, y: (at.top - frame.top) / zoom, w: at.width / zoom, h: at.height / zoom });
    if (found.length === MAX_PIECES) break;
  }
  return found.map(({ node, ...piece }, index) => ({ ...piece, id: `${index}`, label: texts.length ? inlineText(node) : `Icono ${index + 1}` }));
}

const NO_SIZE: Size = { w: 0, h: 0 };
const sizeOf = (node: HTMLElement | null): Size => (node ? { w: node.offsetWidth, h: node.offsetHeight } : NO_SIZE);

const FRAME = "relative rounded-2xl p-6";

export function LayeredContrast({ items }: { items: readonly DocVisualItem[] }) {
  const { tokens, resolvedMode } = useTheme();
  const stage = React.useRef<HTMLDivElement>(null);
  const copy = React.useRef<HTMLDivElement>(null);
  const [selected, setSelected] = React.useState(items[0]?.id ?? "");
  const [pieces, setPieces] = React.useState<Piece[]>([]);
  const [sizes, setSizes] = React.useState({ stage: NO_SIZE, piece: NO_SIZE });
  const [exploded, setExploded] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [alpha, setAlpha] = useBreath(held, BREATH_FLOOR);
  const current = items.find((item) => item.id === selected) ?? items[0];

  const remeasure = React.useCallback(() => {
    if (!copy.current) return;
    setPieces(piecesOf(copy.current));
    setSizes({ stage: sizeOf(stage.current), piece: sizeOf(copy.current) });
  }, []);
  useRemeasure(remeasure, current?.id);
  // La pieza entra, y cambia de modo o de tema, con una transición: se vuelve a medir cuando ya tiene sus colores finales.
  React.useEffect(() => {
    const timers = [400, 1200].map((ms) => window.setTimeout(remeasure, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [remeasure, current?.id, tokens, resolvedMode]);

  // La pieza o el escenario pueden cambiar de tamaño después: una pieza que carga tarde, una ventana más angosta.
  React.useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(remeasure);
    for (const node of [stage.current, copy.current]) if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [remeasure, current?.id]);

  if (!current) return null;
  const fit = fitScene(sizes.piece, sizes.stage, exploded ? TILT : undefined, { pad: SCENE_PAD, max: SCENE_MAX_SCALE });
  const ratios = pieces.map((piece) => ratioAtAlpha(piece.sample, alpha));
  const passing = pieces.filter((piece, index) => ratios[index] >= piece.min).length;

  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      {/* El escenario: la pieza en sus dos capas, una sobre otra. */}
      <div ref={stage} inert className="relative flex min-h-[380px] w-full min-w-0 items-center justify-center overflow-hidden bg-surface-subtle/40 max-sm:min-h-[320px]">
        {/* La copia que se mide: plana y sin ver, con sus colores de verdad y su tamaño natural. */}
        <div ref={copy} key={`copy-${current.id}`} aria-hidden className={cn(FRAME, "invisible absolute left-0 top-0 w-max max-w-[min(24rem,100%)] border border-border bg-surface")}>
          {current.render()}
        </div>
        <div
          className={cn("absolute left-1/2 top-1/2 transition-transform duration-1000 ease-out-expo motion-reduce:transition-none", !sizes.piece.w && "invisible")}
          style={{ width: sizes.piece.w, height: sizes.piece.h, transform: `translate(-50%, -50%) translate(${fit.x}px, ${fit.y}px) scale(${fit.scale})` }}
        >
          <div
            className="relative grid h-full transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:min-w-0"
            style={{ transform: `perspective(${TILT.perspective}px) rotateX(${exploded ? TILT.x : 0}deg) rotateZ(${exploded ? TILT.z : 0}deg)` }}
          >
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
              <li key={piece.id} className="grid grid-cols-[minmax(0,2.2fr)_minmax(2.5rem,1fr)_2rem_5rem] items-center gap-3 text-sm">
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
