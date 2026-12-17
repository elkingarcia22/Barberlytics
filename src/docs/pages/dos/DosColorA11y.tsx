import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Checkbox } from "@/components/ui/checkbox";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { TONE_CLASSES, levelOf, measure, useRemeasure } from "./contrastMeasure";

/**
 * La accesibilidad de Color como una sola prueba: una agenda de verdad y tres lentes que se le ponen
 * encima. Contraste clava la medida en vivo sobre cada texto; Visión del color la muestra como la ve
 * quien no distingue el rojo del verde (y qué pasa si el estado fuera solo color); Foco enciende el
 * anillo del teclado y lo mide. Cada lente da su veredicto, y abrirla cuenta como revisada.
 */

type LensId = "contrast" | "vision" | "focus";

/** Texto normal: 4,5:1. Anillo de foco y bordes: 3:1. */
const TEXT_MIN = 4.5;
const UI_MIN = 3;

/* Matrices de simulación (Machado, Oliveira y Fernandes, 2009, severidad total), con un filtro SVG. */
const VISIONS = [
  { id: "normal", name: "Normal", matrix: null },
  { id: "deutan", name: "Deuteranopia", matrix: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0" },
  { id: "protan", name: "Protanopia", matrix: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0" },
  { id: "tritan", name: "Tritanopia", matrix: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0" },
  { id: "gray", name: "Sin color", matrix: "0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" },
] as const;
type VisionId = (typeof VISIONS)[number]["id"];

const AGENDA: readonly { id: string; time: string; who: string; label: string; icon: IconName; tint: string; fg: string; dot: string }[] = [
  { id: "ok", time: "10:00", who: "Santiago Pérez", label: "Confirmada", icon: "success", tint: "bg-success/10", fg: "text-success", dot: "bg-success" },
  { id: "no", time: "10:30", who: "Juan Pablo Ríos", label: "No asistió", icon: "error", tint: "bg-destructive/10", fg: "text-destructive-text", dot: "bg-destructive" },
  { id: "late", time: "11:15", who: "Andrés Molina", label: "Llega tarde", icon: "warning", tint: "bg-warning/10", fg: "text-warning", dot: "bg-warning" },
  { id: "new", time: "12:00", who: "Felipe Rojas", label: "Primera visita", icon: "info", tint: "bg-info/10", fg: "text-info", dot: "bg-info" },
];

const LENSES: readonly { id: LensId; name: string; icon: IconName; detail: string }[] = [
  { id: "contrast", name: "Contraste", icon: "eyeOn", detail: "Cada texto, medido sobre su fondo." },
  { id: "vision", name: "Visión del color", icon: "palette", detail: "Como la ve una de cada doce personas." },
  { id: "focus", name: "Foco", icon: "target", detail: "El anillo del teclado se tiene que ver." },
];

const MANUAL: readonly { id: string; title: string }[] = [
  { id: "tokens", title: "Solo tokens del tema, nunca hex" },
  { id: "modes", title: "Probado en claro y oscuro" },
  { id: "themes", title: "Probado con otro tema" },
];

type Ratios = Record<string, number>;
type Register = (id: string) => (node: HTMLElement | null) => void;

interface MeasuredProps {
  id: string;
  register: Register;
  ratios: Ratios;
  show: boolean;
  min?: number;
  className?: string;
  children: React.ReactNode;
}

/** Un texto que se mide; con la lente de contraste puesta, clava su medida encima. */
function Measured({ id, register, ratios, show, min = TEXT_MIN, className, children }: MeasuredProps) {
  const ratio = ratios[id] ?? 0;
  const tone = ratio >= min ? "success" : levelOf(ratio).tone;
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 align-middle">
      <span ref={register(id)} className={cn("min-w-0 truncate", className)}>
        {children}
      </span>
      {show && ratio > 0 && (
        <span className="dos-pop shrink-0 rounded-full bg-surface shadow-card ring-1 ring-border/60">
          <span className={cn("block whitespace-nowrap rounded-full px-1.5 py-px font-mono text-[10px] font-bold leading-4 tabular-nums", TONE_CLASSES[tone].chip)}>{ratio.toFixed(1)}</span>
        </span>
      )}
    </span>
  );
}

interface AgendaPreviewProps {
  lens: LensId;
  onlyColor: boolean;
  register: Register;
  ratios: Ratios;
}

function AgendaPreview({ lens, onlyColor, register, ratios }: AgendaPreviewProps) {
  const pins = lens === "contrast";
  const focus = lens === "focus";
  const ring = "ring-2 ring-ring ring-offset-2 ring-offset-surface";
  return (
    <div className="relative flex w-full max-w-md flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-premium">
      {/* La sonda del anillo: su color es el de `ring`, medido contra la superficie. */}
      <span ref={register("ring")} aria-hidden className="pointer-events-none absolute size-px overflow-hidden text-ring opacity-0">
        .
      </span>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Measured id="title" register={register} ratios={ratios} show={pins} className="font-heading text-xl font-bold text-text-primary">
            Agenda de hoy
          </Measured>
          <div>
            <Measured id="sub" register={register} ratios={ratios} show={pins} className="text-sm text-text-muted">
              Martes 16 · con Mateo
            </Measured>
          </div>
        </div>
        <span className={cn("inline-flex shrink-0 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold transition-shadow duration-300", focus && ring)}>
          <Measured id="button" register={register} ratios={ratios} show={pins} className="text-primary-foreground">
            Nueva cita
          </Measured>
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {AGENDA.map((item, index) => (
          <li key={item.id} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-border/60 bg-background/40 p-3 transition-shadow duration-300", focus && index === 1 && ring)}>
            <span className={cn("h-9 w-1 shrink-0 rounded-full", item.dot)} />
            <div className="min-w-[10rem] flex-1">
              <p className="truncate text-sm font-semibold text-text-primary">
                {index === 0 ? (
                  <Measured id="name" register={register} ratios={ratios} show={pins}>
                    {item.time} · {item.who}
                  </Measured>
                ) : (
                  `${item.time} · ${item.who}`
                )}
              </p>
              <p className="truncate text-xs text-text-muted">Corte + barba</p>
            </div>
            {onlyColor ? (
              <span aria-label={item.label} className={cn("dos-pop size-3 shrink-0 rounded-full", item.dot)} />
            ) : (
              <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", item.tint, item.fg)}>
                <ThemaIcon name={item.icon} className="size-3.5" />
                <Measured id={`status-${item.id}`} register={register} ratios={ratios} show={pins}>
                  {item.label}
                </Measured>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Verdict({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold", ok ? TONE_CLASSES.success.chip : TONE_CLASSES.warning.chip)}>
      <ThemaIcon name={ok ? "check" : "warning"} className="size-3" />
      {children}
    </span>
  );
}

function VisionOptions({ vision, onVision, onlyColor, onOnlyColor }: { vision: VisionId; onVision: (id: VisionId) => void; onlyColor: boolean; onOnlyColor: (value: boolean) => void }) {
  return (
    <>
      <div role="radiogroup" aria-label="Visión del color" className="flex flex-wrap gap-1.5">
        {VISIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === vision}
            onClick={() => onVision(item.id)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === vision ? "border-primary/60 bg-primary/10 text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
        <Checkbox checked={onlyColor} onCheckedChange={(value) => onOnlyColor(value === true)} />
        Quitar el icono y la palabra
      </label>
      <p className="text-sm text-text-secondary">
        {onlyColor ? "Con solo un punto, «Confirmada» y «No asistió» se vuelven el mismo punto." : "El icono y la palabra cargan el significado; el color solo lo refuerza."}
      </p>
    </>
  );
}

const toggleIn = (set: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

export function ColorA11yLab() {
  const filterBase = React.useId().replace(/:/g, "");
  const nodes = React.useRef<Record<string, HTMLElement | null>>({});
  const [ratios, setRatios] = React.useState<Ratios>({});
  const [lens, setLens] = React.useState<LensId>("contrast");
  const [vision, setVision] = React.useState<VisionId>("deutan");
  const [onlyColor, setOnlyColor] = React.useState(false);
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(new Set(["contrast"]));
  const [manual, setManual] = React.useState<ReadonlySet<string>>(new Set());

  const register: Register = (id) => (node) => {
    nodes.current[id] = node;
  };
  useRemeasure(() => {
    const next: Ratios = {};
    for (const [id, node] of Object.entries(nodes.current)) if (node) next[id] = measure(node).ratio;
    // Lo que no está montado (los estados, con «solo color») conserva su última medida.
    setRatios((prev) => ({ ...prev, ...next }));
  }, `${lens}-${onlyColor}`);

  const texts = Object.entries(ratios).filter(([id]) => id !== "ring");
  const failing = texts.filter(([, ratio]) => ratio < TEXT_MIN).length;
  const ringRatio = ratios.ring ?? 0;
  const verdicts: Record<LensId, { ok: boolean; label: string }> = {
    contrast: failing === 0 ? { ok: true, label: `${texts.length} pasan AA` } : { ok: false, label: `${failing} no pasan` },
    vision: onlyColor ? { ok: false, label: "Solo color" } : { ok: true, label: "Se entiende" },
    focus: { ok: ringRatio >= UI_MIN, label: `${ringRatio.toFixed(1)} : 1` },
  };

  const pick = (id: LensId) => {
    setLens(id);
    setSeen((prev) => new Set(prev).add(id));
  };

  const total = LENSES.length + MANUAL.length;
  const done = seen.size + manual.size;
  const ready = done === total;
  const current = VISIONS.find((item) => item.id === vision);
  const filter = lens === "vision" && current?.matrix ? `url(#${filterBase}-${vision})` : undefined;

  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <svg aria-hidden className="absolute size-0">
        {VISIONS.filter((item) => item.matrix).map((item) => (
          <filter key={item.id} id={`${filterBase}-${item.id}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={item.matrix ?? ""} />
          </filter>
        ))}
      </svg>

      {/* La pantalla bajo la lente. */}
      <div className="flex min-h-[440px] min-w-0 items-center justify-center bg-surface-subtle/40 p-4 sm:p-10">
        <div className="flex w-full justify-center transition-[filter] duration-500" style={{ filter }}>
          <AgendaPreview lens={lens} onlyColor={lens === "vision" && onlyColor} register={register} ratios={ratios} />
        </div>
      </div>

      <div className="flex flex-col gap-5 border-t border-border/50 p-6 xl:border-l xl:border-t-0">
        <div role="radiogroup" aria-label="Lente" className="flex flex-col">
          {LENSES.map((item) => {
            const on = item.id === lens;
            const verdict = verdicts[item.id];
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pick(item.id)}
                className="relative flex items-center gap-3 border-b border-border/40 py-3.5 pl-4 text-left last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span aria-hidden className={cn("absolute inset-y-3 left-0 w-0.5 rounded-full bg-primary transition-transform duration-300", on ? "scale-y-100" : "scale-y-0")} />
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors", on ? "bg-primary/15 text-primary" : "bg-muted text-text-muted")}>
                  <ThemaIcon name={item.icon} className="size-4" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn("text-sm font-semibold", on ? "text-text-primary" : "text-text-secondary")}>{item.name}</span>
                  <span className="truncate text-xs text-text-muted">{item.detail}</span>
                </span>
                <Verdict ok={verdict.ok}>{verdict.label}</Verdict>
              </button>
            );
          })}
        </div>

        {/* Lo que se ajusta de la lente puesta, y qué está diciendo. */}
        <div key={lens} className="dos-rise flex flex-col gap-3 rounded-2xl bg-muted/50 p-4">
          {lens === "contrast" && (
            <p className="text-sm text-text-secondary">
              Los números son la medida en vivo con tu tema. El texto pide <b className="text-text-primary">4,5 : 1</b>; si no llega, sube de tinta (muted → secundario), no
              cambies el fondo.
            </p>
          )}
          {lens === "vision" && <VisionOptions vision={vision} onVision={setVision} onlyColor={onlyColor} onOnlyColor={setOnlyColor} />}
          {lens === "focus" && (
            <p className="text-sm text-text-secondary">
              El anillo (<code className="font-mono text-xs">ring-ring</code>) mide <b className="text-text-primary">{ringRatio.toFixed(1)} : 1</b> contra la superficie y pide 3 : 1.
              Nunca lo quites con <code className="font-mono text-xs">outline-none</code> sin poner otro.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">Y a mano</p>
          {MANUAL.map((item) => (
            <label key={item.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-text-secondary">
              <Checkbox checked={manual.has(item.id)} onCheckedChange={() => setManual((prev) => toggleIn(prev, item.id))} />
              <span className={cn("transition-colors", manual.has(item.id) && "text-text-primary")}>{item.title}</span>
            </label>
          ))}
        </div>

        <div className={cn("mt-auto flex items-center gap-3 rounded-2xl border p-3 transition-colors", ready ? "border-success/40 bg-success/5" : "border-border/60")}>
          <ProgressRing value={done} max={total} size="sm" color={ready ? "success" : "primary"} aria-label={`${done} de ${total} revisados`} />
          <p className="text-sm font-semibold text-text-primary">{ready ? "Listo para entregar" : `Te faltan ${total - done} de ${total}`}</p>
        </div>
      </div>
    </GlowCard>
  );
}
