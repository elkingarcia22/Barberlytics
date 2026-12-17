import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Checkbox } from "@/components/ui/checkbox";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { ContrastScale, LevelChip, RatioNumber } from "./contrastKit";
import { measure, useRemeasure } from "./contrastMeasure";

/**
 * La accesibilidad de Color como una película corta sobre una agenda de verdad. Corre sola en tres
 * escenas: Contraste recorre cada texto y lo mide en vivo; Visión del color pasa una cortina que
 * muestra la mitad de la tarjeta como la ve quien no distingue el rojo del verde; Foco pulsa Tab y
 * el anillo salta de pieza en pieza. Al pasar el ratón se detiene; tocar una escena la abre.
 */

type SceneId = "contrast" | "vision" | "focus";

const STEP_MS = 1400;
const STEPS_PER_SCENE = 6;
const SCENE_MS = STEP_MS * STEPS_PER_SCENE;
const TEXT_MIN = 4.5;
const UI_MIN = 3;

/* Matrices de simulación (Machado, Oliveira y Fernandes, 2009, severidad total), con un filtro SVG. */
const VISIONS = [
  { id: "deutan", name: "Deuteranopia", matrix: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0" },
  { id: "protan", name: "Protanopia", matrix: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0" },
  { id: "tritan", name: "Tritanopia", matrix: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0" },
  { id: "gray", name: "Sin color", matrix: "0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" },
] as const;
type VisionId = (typeof VISIONS)[number]["id"];

const AGENDA: readonly { id: string; time: string; who: string; label: string; icon: IconName; tint: string; fg: string; dot: string }[] = [
  { id: "ok", time: "10:00", who: "Santiago Pérez", label: "Confirmada", icon: "success", tint: "bg-success/10", fg: "text-success-text", dot: "bg-success" },
  { id: "no", time: "10:30", who: "Juan Pablo Ríos", label: "No asistió", icon: "error", tint: "bg-destructive/10", fg: "text-destructive-text", dot: "bg-destructive" },
  { id: "late", time: "11:15", who: "Andrés Molina", label: "Llega tarde", icon: "warning", tint: "bg-warning/10", fg: "text-warning-text", dot: "bg-warning" },
  { id: "new", time: "12:00", who: "Felipe Rojas", label: "Primera visita", icon: "info", tint: "bg-info/10", fg: "text-info-text", dot: "bg-info" },
];

/** Lo que recorre la escena de contraste, en orden de lectura. */
const READ_ORDER: readonly { id: string; name: string; token: string }[] = [
  { id: "title", name: "El título", token: "text-text-primary" },
  { id: "sub", name: "El subtítulo", token: "text-text-muted" },
  { id: "button", name: "El botón", token: "text-primary-foreground" },
  { id: "status-ok", name: "«Confirmada»", token: "text-success-text" },
  { id: "status-late", name: "«Llega tarde»", token: "text-warning-text" },
  { id: "status-new", name: "«Primera visita»", token: "text-info-text" },
];

/** Por dónde pasa el foco al pulsar Tab: el botón y luego cada cita. */
const FOCUS_ORDER: readonly string[] = ["button", ...AGENDA.map((item) => item.id)];

const SCENES: readonly { id: SceneId; name: string; icon: IconName; lesson: string }[] = [
  { id: "contrast", name: "Contraste", icon: "eyeOn", lesson: "Cada texto se mide contra su fondo" },
  { id: "vision", name: "Visión del color", icon: "palette", lesson: "Así la ve una de cada doce personas" },
  { id: "focus", name: "Foco", icon: "target", lesson: "Quien usa teclado tiene que ver dónde está" },
];

const MANUAL: readonly { id: string; title: string }[] = [
  { id: "tokens", title: "Solo tokens" },
  { id: "modes", title: "Claro y oscuro" },
  { id: "themes", title: "Otro tema" },
];

type Ratios = Record<string, number>;
type Register = (id: string) => (node: HTMLElement | null) => void;
const NO_REGISTER: Register = () => () => undefined;

interface SpotProps {
  id: string;
  register: Register;
  reading?: string;
  className?: string;
  children: React.ReactNode;
}

/** Un texto que se mide; cuando la escena lo está leyendo, se enmarca. */
function Spot({ id, register, reading, className, children }: SpotProps) {
  return (
    <span
      ref={register(id)}
      className={cn("rounded-md outline outline-2 outline-offset-4 transition-[outline-color] duration-300", reading === id ? "outline-primary" : "outline-transparent", className)}
    >
      {children}
    </span>
  );
}

interface AgendaCardProps {
  register?: Register;
  /** El texto que la escena de contraste está midiendo. */
  reading?: string;
  /** La pieza que tiene el foco del teclado. */
  focused?: string;
  onlyColor?: boolean;
}

function AgendaCard({ register = NO_REGISTER, reading, focused, onlyColor = false }: AgendaCardProps) {
  const ring = "ring-2 ring-ring ring-offset-2 ring-offset-surface";
  return (
    <div className="relative flex w-full flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-premium">
      {/* La sonda del anillo: su color es el de `ring`, medido contra la superficie. */}
      <span ref={register("ring")} aria-hidden className="pointer-events-none absolute size-px overflow-hidden text-ring opacity-0">
        .
      </span>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <Spot id="title" register={register} reading={reading} className="self-start font-heading text-xl font-bold text-text-primary">
            Agenda de hoy
          </Spot>
          <Spot id="sub" register={register} reading={reading} className="self-start text-sm text-text-muted">
            Martes 16 · con Mateo
          </Spot>
        </div>
        <span className={cn("inline-flex shrink-0 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold transition-shadow duration-300", focused === "button" && ring)}>
          <Spot id="button" register={register} reading={reading} className="text-primary-foreground">
            Nueva cita
          </Spot>
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {AGENDA.map((item) => (
          <li
            key={item.id}
            className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-border/60 bg-background/40 p-3 transition-shadow duration-300", focused === item.id && ring)}
          >
            <span className={cn("h-9 w-1 shrink-0 rounded-full", item.dot)} />
            <div className="min-w-[9rem] flex-1">
              <p className="truncate text-sm font-semibold text-text-primary">
                {item.time} · {item.who}
              </p>
              <p className="truncate text-xs text-text-muted">Corte + barba</p>
            </div>
            {onlyColor ? (
              <span aria-label={item.label} className={cn("dos-pop size-3 shrink-0 rounded-full", item.dot)} />
            ) : (
              <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", item.tint, item.fg)}>
                <ThemaIcon name={item.icon} className="size-3.5" />
                <Spot id={`status-${item.id}`} register={register} reading={reading}>
                  {item.label}
                </Spot>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Media tarjeta como la ve otra persona: una cortina que va y viene sobre la agenda. */
function VisionCurtain({ filterId, visionName, onlyColor }: { filterId: string; visionName: string; onlyColor: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="dos-sweep-clip absolute inset-0" style={{ filter: `url(#${filterId})` }}>
        <AgendaCard onlyColor={onlyColor} />
      </div>
      <div className="dos-sweep-line absolute inset-y-[-14px] left-0 w-full">
        <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary))]" />
        <span className="absolute -top-3 left-0 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-card">
          Normal
          <ThemaIcon name="chevronLeft" className="size-3" />
          <ThemaIcon name="chevronRight" className="size-3" />
          {visionName}
        </span>
      </div>
    </div>
  );
}

function ContrastLesson({ step, ratios }: { step: number; ratios: Ratios }) {
  const item = READ_ORDER[step % READ_ORDER.length];
  const ratio = ratios[item.id] ?? 0;
  return (
    <div key={item.id} className="dos-rise flex flex-col gap-4">
      <p className="text-sm text-text-secondary">
        {item.name} · <code className="font-mono text-xs text-text-primary">{item.token}</code>
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <RatioNumber ratio={ratio} />
        <LevelChip ratio={ratio} className="mb-3" />
      </div>
      <ContrastScale ratio={ratio} />
      <p className="text-sm text-text-muted">{ratio >= TEXT_MIN ? "Se lee bien: pasa el 4,5 : 1 del texto normal." : "No llega al 4,5 : 1. Sube la tinta, no cambies el fondo."}</p>
    </div>
  );
}

interface VisionLessonProps {
  vision: VisionId;
  onVision: (id: VisionId) => void;
  onlyColor: boolean;
  onOnlyColor: (value: boolean) => void;
}

function VisionLesson({ vision, onVision, onlyColor, onOnlyColor }: VisionLessonProps) {
  return (
    <div className="dos-rise flex flex-col gap-4">
      <p className="text-sm text-text-secondary">
        Mira cada mitad de la cortina: aunque el verde y el rojo se parezcan, el icono y la palabra siguen diciendo qué pasa con cada cita.
      </p>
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
        Probar con solo color (sin icono ni palabra)
      </label>
      {onlyColor && <p className="dos-rise text-sm font-medium text-warning">Del otro lado de la cortina, «Confirmada» y «No asistió» son el mismo punto.</p>}
    </div>
  );
}

function FocusLesson({ step, ratio }: { step: number; ratio: number }) {
  return (
    <div className="dos-rise flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <kbd
          key={step}
          className="dos-keypress inline-flex h-14 min-w-[5.5rem] items-center justify-center gap-1.5 rounded-xl border border-border bg-surface font-mono text-base font-bold text-text-primary shadow-[0_4px_0_hsl(var(--border))]"
        >
          Tab
          <ThemaIcon name="arrowRight" className="size-4" />
        </kbd>
        <p className="text-sm text-text-secondary">Cada vez que se pulsa, el anillo salta a la pieza siguiente.</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <RatioNumber ratio={ratio} />
        <span className="mb-3 text-sm font-semibold text-text-muted">pide 3 : 1</span>
      </div>
      <p className="text-sm text-text-muted">
        <code className="font-mono text-xs text-text-primary">ring-ring</code> contra la superficie. Nunca lo quites con <code className="font-mono text-xs text-text-primary">outline-none</code> sin
        poner otro.
      </p>
    </div>
  );
}

const toggleIn = (set: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

const prefersReducedMotion = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** El reloj de la película: avanza un paso cada `STEP_MS` y cambia de escena al acabar la suya. */
function usePlayback(paused: boolean) {
  const [position, setPosition] = React.useState({ scene: 0, step: 0 });
  const [autoplay] = React.useState(() => !prefersReducedMotion());
  React.useEffect(() => {
    if (paused || !autoplay) return;
    const id = window.setInterval(() => {
      setPosition(({ scene, step }) => (step + 1 < STEPS_PER_SCENE ? { scene, step: step + 1 } : { scene: (scene + 1) % SCENES.length, step: 0 }));
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [paused, autoplay]);
  const jump = (scene: number) => setPosition({ scene, step: 0 });
  return { ...position, jump, autoplay };
}

export function ColorA11yLab() {
  const filterBase = React.useId().replace(/:/g, "");
  const nodes = React.useRef<Record<string, HTMLElement | null>>({});
  const [ratios, setRatios] = React.useState<Ratios>({});
  const [hover, setHover] = React.useState(false);
  const [vision, setVision] = React.useState<VisionId>("deutan");
  const [onlyColor, setOnlyColor] = React.useState(false);
  const [manual, setManual] = React.useState<ReadonlySet<string>>(new Set());
  const { scene: sceneIndex, step, jump, autoplay } = usePlayback(hover);
  const scene = SCENES[sceneIndex].id;
  const [seen, setSeen] = React.useState<ReadonlySet<SceneId>>(new Set(["contrast"]));
  if (!seen.has(scene)) setSeen(new Set(seen).add(scene));

  const register: Register = (id) => (node) => {
    nodes.current[id] = node;
  };
  useRemeasure(() => {
    const next: Ratios = {};
    for (const [id, node] of Object.entries(nodes.current)) if (node) next[id] = measure(node).ratio;
    setRatios((prev) => ({ ...prev, ...next }));
  }, scene);

  const visionItem = VISIONS.find((item) => item.id === vision) ?? VISIONS[0];
  const showOnlyColor = scene === "vision" && onlyColor;
  const failing = READ_ORDER.filter((item) => (ratios[item.id] ?? TEXT_MIN) < TEXT_MIN).length;
  const ringRatio = ratios.ring ?? 0;
  const verdicts: Record<SceneId, boolean> = { contrast: failing === 0, vision: !onlyColor, focus: ringRatio >= UI_MIN };
  const total = SCENES.length + MANUAL.length;
  const done = seen.size + manual.size;
  const ready = done === total;

  return (
    <GlowCard className="flex flex-col" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <svg aria-hidden className="absolute size-0">
        {VISIONS.map((item) => (
          <filter key={item.id} id={`${filterBase}-${item.id}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={item.matrix} />
          </filter>
        ))}
      </svg>

      {/* Las tres escenas, con la barra del tiempo que le queda a la que corre. */}
      <div role="tablist" aria-label="Escenas" className="grid grid-cols-3 border-b border-border/50">
        {SCENES.map((item, index) => {
          const on = index === sceneIndex;
          const icon: IconName = seen.has(item.id) && !on ? (verdicts[item.id] ? "check" : "warning") : item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => jump(index)}
              className="relative flex items-center justify-center gap-2 px-2 py-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className={cn("flex size-7 items-center justify-center rounded-lg transition-colors", on ? "bg-primary text-primary-foreground" : "bg-muted text-text-muted")}>
                <ThemaIcon name={icon} className="size-3.5" />
              </span>
              <span className={cn("hidden sm:inline", on ? "text-text-primary" : "text-text-secondary")}>{item.name}</span>
              <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
                {on && (
                  <span
                    key={sceneIndex}
                    className={cn("block h-full bg-primary", autoplay && "dos-timer")}
                    style={{ animationDuration: `${SCENE_MS}ms`, animationPlayState: hover ? "paused" : "running" }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex min-h-[460px] min-w-0 items-center justify-center bg-surface-subtle/40 px-4 py-10 sm:px-10">
          <div className="relative w-full max-w-md">
            <AgendaCard
              register={register}
              reading={scene === "contrast" ? READ_ORDER[step % READ_ORDER.length].id : undefined}
              focused={scene === "focus" ? FOCUS_ORDER[step % FOCUS_ORDER.length] : undefined}
              onlyColor={showOnlyColor}
            />
            {scene === "vision" && <VisionCurtain filterId={`${filterBase}-${vision}`} visionName={visionItem.name} onlyColor={showOnlyColor} />}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 border-t border-border/50 p-6 sm:p-8 lg:border-l lg:border-t-0">
          <p key={scene} className="dos-rise font-heading text-2xl font-bold leading-tight text-text-primary">
            {SCENES[sceneIndex].lesson}
          </p>
          {scene === "contrast" && <ContrastLesson step={step} ratios={ratios} />}
          {scene === "vision" && <VisionLesson vision={vision} onVision={setVision} onlyColor={onlyColor} onOnlyColor={setOnlyColor} />}
          {scene === "focus" && <FocusLesson step={step} ratio={ringRatio} />}
        </div>
      </div>

      {/* Antes de entregar: las escenas vistas cuentan solas; lo demás se marca a mano. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border/50 px-6 py-4">
        <ProgressRing value={done} max={total} size="sm" color={ready ? "success" : "primary"} aria-label={`${done} de ${total} revisados`} />
        <p className={cn("text-sm font-semibold", ready ? "text-success" : "text-text-primary")}>{ready ? "Listo para entregar" : "Antes de entregar"}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {MANUAL.map((item) => (
            <label key={item.id} className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
              <Checkbox checked={manual.has(item.id)} onCheckedChange={() => setManual((prev) => toggleIn(prev, item.id))} />
              {item.title}
            </label>
          ))}
        </div>
      </div>
    </GlowCard>
  );
}
