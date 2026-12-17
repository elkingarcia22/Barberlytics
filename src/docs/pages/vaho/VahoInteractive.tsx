import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SegmentedControl } from "@/components/selection";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { moveInRadioGroup } from "@/lib/radioGroupKeys";
import { cn } from "@/lib/utils";
import { VahoLogo } from "../../components/VahoLogo";
import { VAHO_PATH, VAHO_STROKE, VAHO_VIEWBOX } from "../../components/vahoLogoSvg";
import { GlowCard } from "../dos/DosBits";
import { BrandModePanel } from "../dos/brand/BrandModePanel";
import { useHomeIntro, type HomeIntroPhase } from "../dos/home/useHomeIntro";
import { VahoIntroStage } from "./VahoIntroStage";

/**
 * Las piezas de la página de Vaho que se tocan: la anatomía del isotipo, su construcción, el
 * tamaño, los temas y la palabra. Cada una enseña una regla dejando romperla.
 */

const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";
const STAGE = "bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.2),transparent_65%)]";

/** El degradado del logo, en coordenadas del lienzo: vale para cualquier trozo del trazo. */
function InkGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="54" x2="0" y2="4" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="var(--color-brand-gradient-to)" />
      <stop offset="0.45" stopColor="var(--color-brand-gradient-via)" />
      <stop offset="1" stopColor="var(--color-brand-gradient-from)" stopOpacity="0" />
    </linearGradient>
  );
}

const useSvgId = (prefix: string) => `${prefix}${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/* ── Anatomía ───────────────────────────────────────────────────────────────────────── */

const PARTS = [
  {
    id: "vertice",
    title: "El vértice",
    layer: "Tokens",
    body: "Abajo, firme y en el tono más hondo. Es la base: color, letra, espacio y movimiento.",
    band: [41, 62],
    tag: { x: 32, y: 66, anchor: "middle" },
  },
  {
    id: "brazos",
    title: "Los brazos",
    layer: "Componentes y patrones",
    body: "Suben rectos desde la base. Es lo que se construye encima: botones, tablas, pantallas.",
    band: [20, 41],
    tag: { x: 59, y: 31, anchor: "start" },
  },
  {
    id: "volutas",
    title: "Las volutas",
    layer: "Lo que ve la gente",
    body: "Se rizan y se apagan. Es el vaho: el sistema ya no se nota, solo queda la pantalla.",
    band: [0, 20],
    tag: { x: 59, y: 11, anchor: "start" },
  },
] as const;

type PartId = (typeof PARTS)[number]["id"];

/** El isotipo por partes: se elige una y el resto se apaga. */
export function VahoAnatomy() {
  const id = useSvgId("anat");
  const [selected, setSelected] = React.useState<PartId>("vertice");
  const part = PARTS.find((item) => item.id === selected) ?? PARTS[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className={cn("flex min-h-[360px] items-center justify-center p-6", STAGE)}>
        <svg viewBox="-24 -6 124 82" className="h-72 w-full max-w-md overflow-visible" role="img" aria-label={`Isotipo de Vaho: ${part.title.toLowerCase()} resaltado`}>
          <defs>
            <InkGradient id={id} />
          </defs>
          {/* La V entera, cortada en tres franjas horizontales: cada parte es el mismo trazo, sin costuras. */}
          {PARTS.map((item) => {
            const [top, bottom] = item.band;
            return (
              <g key={item.id} className="cursor-pointer transition-opacity duration-normal" opacity={item.id === selected ? 1 : 0.22} onPointerEnter={() => setSelected(item.id)} onClick={() => setSelected(item.id)}>
                <clipPath id={`${id}${item.id}`}>
                  <rect x="0" y={top} width="64" height={bottom - top} />
                </clipPath>
                {/* Toda la franja responde: apuntar a una línea fina no debe costar. */}
                <rect x="4" y={top} width="56" height={bottom - top} fill="transparent" />
                <path d={VAHO_PATH} clipPath={`url(#${id}${item.id})`} fill="none" stroke={`url(#${id})`} strokeWidth={VAHO_STROKE} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
          <g key={part.id} className="dos-rise">
            <text x={part.tag.x} y={part.tag.y} textAnchor={part.tag.anchor} className="fill-text-primary font-heading" fontSize="5" fontWeight="600">
              {part.title}
            </text>
            <text x={part.tag.x} y={part.tag.y + 5.5} textAnchor={part.tag.anchor} className="fill-text-muted" fontSize="3.4">
              {part.layer}
            </text>
          </g>
        </svg>
      </GlowCard>
      <div role="radiogroup" aria-label="Parte del isotipo" onKeyDown={moveInRadioGroup} className="flex flex-col gap-2">
        {PARTS.map((item, index) => {
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setSelected(item.id)}
              onPointerEnter={() => setSelected(item.id)}
              className={cn(
                "flex gap-4 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-primary/60 bg-primary/10" : "border-transparent hover:bg-muted"
              )}
            >
              <span className={cn("font-mono text-xs", active ? "text-primary" : "text-text-muted")}>0{index + 1}</span>
              <span>
                <span className="block font-semibold text-text-primary">{item.title}</span>
                <span className="block text-xs font-medium text-primary">{item.layer}</span>
                <span className={cn("mt-1 block text-sm text-text-secondary", !active && "hidden sm:block")}>{item.body}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Construcción ───────────────────────────────────────────────────────────────────── */

const GRID_LINES = Array.from({ length: 9 }, (_, index) => index * 8);
const ANCHORS = [
  { x: 32, y: 53, label: "32 · 53" },
  { x: 15, y: 20, label: "15 · 20" },
  { x: 49, y: 20, label: "49 · 20" },
  { x: 15, y: 6, label: "15 · 6" },
  { x: 49, y: 6, label: "49 · 6" },
];

function weightVerdict(weight: number): { tone: "ok" | "warn"; text: string } {
  if (weight < 5) return { tone: "warn", text: "Muy fino: a 16 px los rizos desaparecen y queda una raya." };
  if (weight > 8) return { tone: "warn", text: "Muy grueso: las volutas se pegan y deja de leerse el rizo." };
  if (weight === VAHO_STROKE) return { tone: "ok", text: "6,5: una décima del lienzo. Se lee a 16 px y no se empasta a 160." };
  return { tone: "ok", text: "Aguanta, pero el de la marca es 6,5." };
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-text-primary">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

/** La V sobre su retícula: se encienden las capas y se prueba otro grosor para ver por qué es 6,5. */
export function VahoConstruction() {
  const id = useSvgId("cons");
  const [grid, setGrid] = React.useState(true);
  const [bones, setBones] = React.useState(true);
  const [points, setPoints] = React.useState(true);
  const [weight, setWeight] = React.useState<number>(VAHO_STROKE);
  const verdict = weightVerdict(weight);
  const stroke = { fill: "none", stroke: `url(#${id})`, strokeWidth: weight, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <GlowCard className="flex items-center justify-center p-6">
        <svg viewBox="-8 -6 80 76" className="h-80 w-full max-w-md overflow-visible" role="img" aria-label={`Construcción del isotipo con trazo de ${weight}`}>
          <defs>
            <InkGradient id={id} />
          </defs>
          <g stroke="hsl(var(--primary) / 0.28)" strokeWidth="0.25" className="transition-opacity duration-normal" opacity={grid ? 1 : 0}>
            {GRID_LINES.map((value) => (
              <React.Fragment key={value}>
                <line x1={value} y1="0" x2={value} y2="64" />
                <line x1="0" y1={value} x2="64" y2={value} />
              </React.Fragment>
            ))}
          </g>
          <path d={VAHO_PATH} {...stroke} opacity={bones ? 0.55 : 1} className="transition-opacity duration-normal" />
          <path d={VAHO_PATH} fill="none" stroke="hsl(var(--foreground))" strokeWidth="0.45" strokeDasharray="1.4 1.2" className="transition-opacity duration-normal" opacity={bones ? 1 : 0} />
          <g className="transition-opacity duration-normal" opacity={points ? 1 : 0}>
            {ANCHORS.map((anchor) => (
              <g key={anchor.label}>
                <circle cx={anchor.x} cy={anchor.y} r="1.3" fill="hsl(var(--foreground))" />
                <text x={anchor.x < 32 ? anchor.x - 3 : anchor.x + 3} y={anchor.y + (anchor.y > 40 ? 6 : 1)} textAnchor={anchor.y > 40 ? "middle" : anchor.x < 32 ? "end" : "start"} className="fill-text-muted font-mono" fontSize="2.6">
                  {anchor.label}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </GlowCard>
      <div className="flex flex-col gap-5">
        <div className="space-y-3 rounded-2xl bg-surface-subtle p-4">
          <Toggle label="Retícula de 8" checked={grid} onChange={setGrid} />
          <Toggle label="Esqueleto del trazo" checked={bones} onChange={setBones} />
          <Toggle label="Puntos de control" checked={points} onChange={setPoints} />
        </div>
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <p className={LABEL}>Prueba otro grosor</p>
            <p className="font-mono text-sm text-text-primary">{weight.toLocaleString("es")}</p>
          </div>
          <Slider min={2} max={12} step={0.5} value={[weight]} onValueChange={([next]) => setWeight(next)} aria-label="Grosor del trazo" />
          <div className="flex items-center gap-4">
            {[16, 24, 40].map((size) => (
              <span key={size} className="flex flex-col items-center gap-1">
                <svg viewBox={VAHO_VIEWBOX} width={size} height={size} aria-hidden>
                  <path d={VAHO_PATH} {...stroke} />
                </svg>
                <span className="font-mono text-[10px] text-text-muted">{size}</span>
              </span>
            ))}
            <p className={cn("flex flex-1 items-start gap-2 text-sm", verdict.tone === "ok" ? "text-text-secondary" : "text-warning-text")}>
              <ThemaIcon name={verdict.tone === "ok" ? "check" : "warning"} size="sm" className="mt-0.5 shrink-0" />
              {verdict.text}
            </p>
          </div>
          {weight !== VAHO_STROKE && (
            <Button variant="outline" size="sm" onClick={() => setWeight(VAHO_STROKE)}>
              Volver a 6,5
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Tamaño ─────────────────────────────────────────────────────────────────────────── */

const MIN_SIZE = { mark: 16, wordmark: 24 } as const;

/** Se arrastra el tamaño hasta que deja de servir: el aviso dice dónde está el mínimo. */
export function VahoSizeDial() {
  const [variant, setVariant] = React.useState<"mark" | "wordmark">("wordmark");
  const [size, setSize] = React.useState(64);
  const isTooSmall = size < MIN_SIZE[variant];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <GlowCard className="flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            ariaLabel="Versión del logo"
            value={variant}
            onChange={(value) => setVariant(value as "mark" | "wordmark")}
            options={[
              { value: "wordmark", label: "Logotipo" },
              { value: "mark", label: "Isotipo" },
            ]}
          />
          <p className="font-mono text-sm text-text-primary">{size} px</p>
        </div>
        <div className="flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-surface-subtle">
          <VahoLogo variant={variant} height={size} />
        </div>
        <Slider min={10} max={140} step={2} value={[size]} onValueChange={([next]) => setSize(next)} aria-label="Alto del logo" />
        <p className={cn("flex items-start gap-2 text-sm", isTooSmall ? "text-warning-text" : "text-text-secondary")}>
          <ThemaIcon name={isTooSmall ? "warning" : "check"} size="sm" className="mt-0.5 shrink-0" />
          {isTooSmall
            ? `Por debajo de ${MIN_SIZE[variant]} px ${variant === "mark" ? "los rizos se pierden" : "la palabra no se lee"}. ${variant === "wordmark" ? "Usa el isotipo solo." : "No se usa más pequeño."}`
            : `Bien. El ${variant === "mark" ? "isotipo" : "logotipo"} aguanta hasta ${MIN_SIZE[variant]} px de alto.`}
        </p>
      </GlowCard>
      <GlowCard className="flex flex-col gap-4 p-6">
        <p className={LABEL}>Aire</p>
        <div className="flex flex-1 items-center justify-center py-6">
          <span className="relative outline-dashed outline-1 outline-offset-[18px] outline-primary/60">
            <VahoLogo variant="wordmark" height={40} />
          </span>
        </div>
        <p className="text-sm text-text-secondary">Alrededor, libre, media altura del isotipo por cada lado. Ni texto, ni bordes, ni otro logo dentro.</p>
      </GlowCard>
    </div>
  );
}

/* ── Color: en los temas ────────────────────────────────────────────────────────────── */

/** Se elige un tema y la marca se pinta con él, en claro y en oscuro, sin cambiar el de la página. */
export function VahoThemes() {
  const { preset: current } = useTheme();
  const [presetId, setPresetId] = React.useState(current.id);
  const preset = THEME_PRESETS.find((item) => item.id === presetId) ?? current;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tema">
        {THEME_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPresetId(item.id)}
            aria-pressed={item.id === preset.id}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === preset.id ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
            )}
          >
            <ThemeSwatch preset={item} className="size-3.5" />
            {item.name}
          </button>
        ))}
      </div>
      <div key={preset.id} className="dos-rise grid gap-3 md:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <BrandModePanel key={mode} preset={preset} mode={mode} className="min-h-[220px]">
            <span className="flex items-center" style={{ gap: 2 }}>
              <VahoLogo height={64} />
              <span className="font-heading text-5xl font-semibold lowercase leading-none tracking-tight" style={{ color: "var(--color-text-primary)" }}>
                vaho
              </span>
            </span>
          </BrandModePanel>
        ))}
      </div>
      <p className="text-sm text-text-secondary">Vaho no tiene un color fijo, a propósito: se pinta con el degradado de marca del tema, igual que la app de cada barbería.</p>
    </div>
  );
}

/* ── Tipografía: la palabra ─────────────────────────────────────────────────────────── */

const WORD_RULES = [
  { title: "Tipografía de títulos", note: "La del tema (font-heading)." },
  { title: "Seminegrita", note: "600, nunca negrita." },
  { title: "Minúsculas", note: "Siempre: lo que escribas se baja solo." },
  { title: "Apretada", note: "tracking-tight; mide 0,78 del isotipo." },
];
const WORD_IDEAS = ["vaho", "vaho iconos", "vaho temas", "vaho doc"];

/** La palabra de la marca, editable: se escribe otra y sale con las mismas reglas. */
export function VahoWordLab() {
  const [word, setWord] = React.useState("vaho");
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <GlowCard className="flex min-w-0 flex-col gap-5 p-6">
        <div className="flex min-h-[140px] items-center gap-1 overflow-hidden">
          <VahoLogo height={84} className="shrink-0" />
          <p className="truncate font-heading text-[66px] font-semibold lowercase leading-none tracking-tight text-text-primary">{word || "vaho"}</p>
        </div>
        <Input value={word} onChange={(event) => setWord(event.target.value)} aria-label="Escribe para probar la palabra" placeholder="vaho" className="max-w-sm" />
        <div className="flex flex-wrap gap-2">
          {WORD_IDEAS.map((idea) => (
            <Button key={idea} variant={idea === word ? "secondary" : "outline"} size="sm" onClick={() => setWord(idea)}>
              {idea}
            </Button>
          ))}
        </div>
      </GlowCard>
      <ul className="space-y-3 self-center">
        {WORD_RULES.map((rule) => (
          <li key={rule.title}>
            <p className="font-semibold text-text-primary">{rule.title}</p>
            <p className="text-sm text-text-secondary">{rule.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Concepto: la portada de la marca ───────────────────────────────────────────────── */

/** La marca entra como en la portada de la doc: el humo cuaja en la V, sale el nombre y llega el fondo. */
export function VahoHero() {
  const { phase, take, onFormed, replay } = useHomeIntro({ once: false, skippable: false });
  return (
    <VahoIntroStage phase={phase} take={take} onFormed={onFormed} mark={128} className="min-h-[400px] sm:p-10">
      <p className="max-w-xl text-pretty text-lg text-text-secondary">
        El sistema de diseño de Barberlytics: los tokens, los componentes, los patrones y esta doc. Lo que se construye con él sube a la pantalla como el vaho al espejo.
      </p>
      <Button variant="outline" size="sm" onClick={replay}>
        <ThemaIcon name="refresh" size="sm" />
        Ver la entrada otra vez
      </Button>
    </VahoIntroStage>
  );
}

/* ── Movimiento ─────────────────────────────────────────────────────────────────────── */

const BEATS: ReadonlyArray<{ phase: HomeIntroPhase; title: string; time: string; body: string }> = [
  { phase: "smoke", title: "El humo cuaja", time: "0 – 2,1 s", body: "Una nube sin forma se va juntando hasta ser la V, en el centro. Es un shader: no mueve la página." },
  { phase: "name", title: "Sale el nombre", time: "2,1 – 2,9 s", body: "La V hace sitio y «vaho» sale de ella hacia la derecha, con un recorte y 900 ms de ease-out." },
  { phase: "done", title: "Llega lo demás", time: "desde 2,9 s", body: "Entra el vapor de fondo y, con él, el contenido. A partir de aquí la marca se queda quieta." },
];

/** La entrada completa, sola o llevada a mano: el deslizador decide cuánto ha cuajado el humo. */
export function VahoMotion() {
  const intro = useHomeIntro({ once: false, skippable: false });
  const [held, setHeld] = React.useState<number | null>(null);
  const phase: HomeIntroPhase = held === null ? intro.phase : held >= 100 ? "done" : "smoke";
  const play = () => {
    setHeld(null);
    intro.replay();
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <VahoIntroStage phase={phase} take={held === null ? intro.take : -1} onFormed={intro.onFormed} progress={held === null ? undefined : held / 100} mark={112} className="min-h-[320px]" />
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={play}>
            <ThemaIcon name="refresh" size="sm" />
            Reproducir
          </Button>
          <div className="flex min-w-[200px] flex-1 items-center gap-3">
            <span className={cn(LABEL, "whitespace-nowrap")}>A mano</span>
            <Slider min={0} max={100} step={1} value={[held ?? (intro.phase === "smoke" ? 0 : 100)]} onValueChange={([next]) => setHeld(next)} aria-label="Cuánto ha cuajado el humo" />
            <span className="w-10 text-right font-mono text-xs text-text-muted">{held ?? (intro.phase === "smoke" ? 0 : 100)}%</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <ol className="flex flex-col gap-2">
          {BEATS.map((beat, index) => {
            const active = beat.phase === phase;
            return (
              <li key={beat.phase} className={cn("flex gap-4 rounded-2xl p-4 transition-colors duration-normal", active ? "bg-primary/10" : "opacity-70")}>
                <span className={cn("font-mono text-xs", active ? "text-primary" : "text-text-muted")}>0{index + 1}</span>
                <span>
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-semibold text-text-primary">{beat.title}</span>
                    <span className="font-mono text-xs text-text-muted">{beat.time}</span>
                  </span>
                  <span className="mt-1 block text-sm text-text-secondary">{beat.body}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-text-secondary">
          Solo una vez, al aparecer. Nunca en bucle. Con «reducir movimiento» la marca sale ya entera, y donde no cabe el humo (un logo pequeño) basta el recorte de abajo arriba de <code className="font-mono text-xs">animated</code>.
        </p>
      </div>
    </div>
  );
}
