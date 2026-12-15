import * as React from "react";
import { toast } from "sonner";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AIButton } from "@/components/ai-interaction/AIButton";
import { Spinner } from "@/components/feedback/Spinner";
import { cn } from "@/lib/utils";
import { useTheme } from "@/themes";
import { findEntry, type ControlValue } from "../../registry";
import { CodeBlock } from "../../components/CodeBlock";
import { Knobs } from "../../components/Knobs";
import { defaultValues } from "../../components/knobValues";
import { PropsTable } from "../../components/PropsTable";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { GlowCard } from "./DosBits";
import { toRgb } from "./useThemePalette";

/* ── Lienzo: el fondo punteado donde vive cada demo ─────────────────────────────────────── */

function Stage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-surface-subtle/70 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-8 [background-size:18px_18px]",
        className
      )}
    >
      {children}
    </div>
  );
}

/* ── Uso · Tipos ───────────────────────────────────────────────────────────────────────── */

type Variant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";

const TYPES: readonly { variant: Variant; name: string; label: string; when: string }[] = [
  { variant: "default", name: "Primario", label: "Guardar", when: "La acción que cierra la tarea. Una por pantalla." },
  { variant: "outline", name: "Contorno", label: "Exportar", when: "Acompaña a la primaria: cancelar, exportar, volver." },
  { variant: "secondary", name: "Secundario", label: "Ver más", when: "Acciones de apoyo dentro de una tarjeta o fila." },
  { variant: "ghost", name: "Fantasma", label: "Filtrar", when: "Herramientas de barra: no compiten por la vista." },
  { variant: "destructive", name: "Peligro", label: "Eliminar", when: "Borrar o quitar. Siempre pide confirmación." },
  { variant: "link", name: "Enlace", label: "Ver todo", when: "Navegar a otra pantalla, en medio de un texto." },
];

function TypesGallery() {
  const [selected, setSelected] = React.useState<Variant>("default");
  const current = TYPES.find((type) => type.variant === selected)!;
  const code = selected === "default" ? `<Button>${current.label}</Button>` : `<Button variant="${selected}">${current.label}</Button>`;

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Tipos de botón" className="grid grid-cols-2 gap-3 md:grid-cols-[1.7fr_repeat(5,1fr)]">
        {TYPES.map((type, i) => {
          const isSelected = type.variant === selected;
          const isPrimary = type.variant === "default";
          return (
            <button
              key={type.variant}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(type.variant)}
              className={cn(
                "dos-rise group/type relative flex flex-col overflow-hidden rounded-3xl border text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isPrimary && "col-span-2 md:col-span-1",
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-surface/60 hover:-translate-y-1 hover:border-border-strong"
              )}
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="flex h-[150px] items-center justify-center bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-4 [background-size:14px_14px]">
                {isPrimary ? (
                  // La primaria se enseña en su sitio: el pie de una tarjeta de cita.
                  <div inert className="w-full max-w-[230px] rounded-2xl border border-border/60 bg-surface p-3 shadow-card">
                    <p className="text-xs font-semibold text-text-primary">Nueva cita</p>
                    <div className="mt-2 h-2 w-3/4 rounded-full bg-surface-muted" />
                    <div className="mt-1.5 h-2 w-1/2 rounded-full bg-surface-muted" />
                    <div className="mt-3 flex justify-end gap-1.5">
                      <Button size="sm" variant="outline">Cancelar</Button>
                      <Button size="sm">Guardar</Button>
                    </div>
                  </div>
                ) : (
                  <span inert className="transition-transform duration-300 group-hover/type:scale-110">
                    <Button variant={type.variant}>{type.label}</Button>
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border/60 px-4 py-3">
                <span className="text-sm font-semibold text-text-primary">{type.name}</span>
                <span className={cn("size-2 rounded-full transition-colors", isSelected ? "bg-primary" : "bg-border")} />
              </div>
            </button>
          );
        })}
      </div>
      <div key={selected} className="dos-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-surface/70 px-5 py-3.5">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{current.name}.</span> {current.when}
        </p>
        <code className="rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs text-text-primary">{code}</code>
      </div>
    </div>
  );
}

/* ── Uso · En una fila ─────────────────────────────────────────────────────────────────── */

function RowAnatomy() {
  const marks = [
    { n: 1, text: "«⋮» con lo demás, a la izquierda del grupo" },
    { n: 2, text: "Las secundarias, en contorno" },
    { n: 3, text: "La principal, siempre al final" },
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <Stage className="min-h-[220px]">
        <div className="w-full max-w-md rounded-2xl border border-border/60 bg-surface shadow-premium">
          <div className="border-b border-border/60 p-4">
            <p className="text-sm font-semibold text-text-primary">Editar servicio</p>
            <p className="text-xs text-text-muted">Corte clásico · 45 min</p>
          </div>
          <div className="flex items-center justify-end gap-2 p-3">
            {[
              <Button key="more" variant="ghost" size="icon" aria-label="Más acciones">
                <ThemaIcon name="more" />
              </Button>,
              <Button key="cancel" variant="outline">Cancelar</Button>,
              <Button key="save">Guardar</Button>,
            ].map((node, i) => (
              <span key={i} className="relative">
                {node}
                <span className="absolute -top-3 left-1/2 flex size-5 -translate-x-1/2 animate-bounce items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground [animation-delay:calc(var(--d)*180ms)] motion-reduce:animate-none" style={{ "--d": i } as React.CSSProperties}>
                  {i + 1}
                </span>
              </span>
            ))}
          </div>
        </div>
      </Stage>
      <ol className="space-y-3">
        {marks.map((mark) => (
          <li key={mark.n} className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/50 font-mono text-xs font-bold text-primary">{mark.n}</span>
            <span className="pt-1 text-[15px] text-text-secondary">{mark.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Uso · Tamaños ─────────────────────────────────────────────────────────────────────── */

const SIZES = [
  { size: "xs", px: 24, use: "Dentro de chips y filas densas" },
  { size: "sm", px: 28, use: "Tarjetas y tablas" },
  { size: "default", px: 32, use: "Lo normal del producto" },
  { size: "lg", px: 36, use: "Pies de drawer y portadas" },
] as const;

function SizesRuler() {
  const [hover, setHover] = React.useState<string | null>(null);
  return (
    <Stage className="min-h-[240px] items-end">
      <div className="flex w-full flex-wrap items-end justify-around gap-6">
        {SIZES.map((item) => (
          <div key={item.size} className="flex flex-col items-center gap-3" onPointerEnter={() => setHover(item.size)} onPointerLeave={() => setHover(null)}>
            <div className="relative flex items-end">
              {/* La regla: sube hasta la altura real del botón. */}
              <span
                className={cn("absolute -left-5 bottom-0 w-px origin-bottom bg-primary transition-transform duration-500 ease-out-expo", hover === item.size ? "scale-y-100" : "scale-y-0")}
                style={{ height: item.px }}
              />
              <span className={cn("absolute -left-9 font-mono text-[10px] text-primary transition-opacity", hover === item.size ? "opacity-100" : "opacity-0")} style={{ bottom: item.px - 6 }}>
                {item.px}
              </span>
              <Button size={item.size}>Reservar</Button>
            </div>
            <div className="text-center">
              <p className="font-mono text-xs font-semibold text-text-primary">{item.size}</p>
              <p className="max-w-[9rem] text-[11px] text-text-muted">{item.use}</p>
            </div>
          </div>
        ))}
      </div>
    </Stage>
  );
}

/* ── Uso · Con icono ───────────────────────────────────────────────────────────────────── */

function WithIcon() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {[
        { title: "Icono delante", note: "Refuerza el verbo.", node: <Button><ThemaIcon name="plus" />Nueva cita</Button> },
        { title: "Icono detrás", note: "Indica que lleva a otro sitio.", node: <Button variant="outline">Ver agenda<ThemaIcon name="arrowRight" /></Button> },
        {
          title: "Solo icono",
          note: "Con aria-label y tooltip, siempre.",
          node: (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Descargar recibo">
                  <ThemaIcon name="download" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Descargar recibo</TooltipContent>
            </Tooltip>
          ),
        },
      ].map((item) => (
        <GlowCard key={item.title} className="p-2">
          <Stage className="min-h-[130px] rounded-[20px] border-0">{item.node}</Stage>
          <div className="px-3 pb-2 pt-3">
            <p className="text-sm font-semibold text-text-primary">{item.title}</p>
            <p className="text-xs text-text-muted">{item.note}</p>
          </div>
        </GlowCard>
      ))}
    </div>
  );
}

/* ── Uso · Estados ─────────────────────────────────────────────────────────────────────── */

const STATES = [
  { id: "rest", label: "Reposo" },
  { id: "hover", label: "Encima" },
  { id: "focus", label: "Foco" },
  { id: "pressed", label: "Presionado" },
  { id: "loading", label: "Cargando" },
  { id: "disabled", label: "Deshabilitado" },
] as const;

type StateId = (typeof STATES)[number]["id"];

/** Cada estado, forzado para poder verlo quieto. En el producto los pone el navegador. */
const STATE_LOOK: Record<StateId, string> = {
  rest: "",
  hover: "bg-primary/90",
  focus: "border-ring ring-3 ring-ring/50",
  pressed: "bg-primary/80 scale-[0.97]",
  loading: "",
  disabled: "",
};

function StatesPlayground() {
  const [state, setState] = React.useState<StateId>("rest");
  const [auto, setAuto] = React.useState(true);
  React.useEffect(() => {
    if (!auto) return;
    const timer = window.setInterval(() => {
      setState((current) => STATES[(STATES.findIndex((item) => item.id === current) + 1) % STATES.length].id);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [auto]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <Stage className="min-h-[220px]">
        <div key={state} className="dos-rise">
          <Button size="lg" disabled={state === "disabled" || state === "loading"} className={cn("transition-all", STATE_LOOK[state], state === "loading" && "opacity-100")}>
            {state === "loading" && <Spinner size="sm" tone="inverse" />}
            {state === "loading" ? "Guardando…" : "Guardar cita"}
          </Button>
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{auto ? "Recorriendo los estados…" : "Elige un estado"}</span>
      </Stage>
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Estado">
        {STATES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={state === item.id}
            onClick={() => {
              setAuto(false);
              setState(item.id);
            }}
            className={cn(
              "flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition-all",
              state === item.id ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
            )}
          >
            {item.label}
            {state === item.id && <ThemaIcon name="check" className="size-4 text-primary" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Uso · En acción ───────────────────────────────────────────────────────────────────── */

function InAction() {
  const [phase, setPhase] = React.useState<"idle" | "busy" | "done">("idle");
  const charge = () => {
    setPhase("busy");
    window.setTimeout(() => {
      setPhase("done");
      toast.success("Cobro registrado", { description: "Corte + barba · $45.000 · Efectivo" });
      window.setTimeout(() => setPhase("idle"), 2200);
    }, 1300);
  };
  return (
    <Stage className="min-h-[300px]">
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-premium">
        <div className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-primary">Cobrar a Andrés Gómez</p>
            <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">Atendido</span>
          </div>
          {[
            ["Corte clásico", "$30.000"],
            ["Arreglo de barba", "$15.000"],
          ].map(([item, price]) => (
            <div key={item} className="flex justify-between text-sm text-text-secondary">
              <span>{item}</span>
              <span className="tabular-nums">{price}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-border/60 pt-3 font-heading text-xl font-bold text-text-primary">
            <span>Total</span>
            <span className="tabular-nums">$45.000</span>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border/60 bg-surface-subtle/60 p-3">
          <Button variant="outline" disabled={phase !== "idle"}>Cancelar</Button>
          <Button onClick={charge} disabled={phase !== "idle"} className={cn("min-w-[150px] transition-all", phase === "done" && "bg-success text-primary-foreground disabled:opacity-100")}>
            {phase === "busy" && <Spinner size="sm" tone="inverse" />}
            {phase === "done" && <ThemaIcon name="check" />}
            {phase === "idle" ? "Cobrar $45.000" : phase === "busy" ? "Cobrando…" : "Cobrado"}
          </Button>
        </div>
      </div>
      <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">Toca «Cobrar»</span>
    </Stage>
  );
}

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

interface Rule {
  title: string;
  good: { node: React.ReactNode; note: string };
  bad: { node: React.ReactNode; note: string };
}

const RULES: Rule[] = [
  {
    title: "Una primaria por pantalla",
    good: { node: <><Button variant="outline">Cancelar</Button><Button>Guardar</Button></>, note: "La vista sabe a dónde ir." },
    bad: { node: <><Button>Guardar</Button><Button>Enviar</Button><Button>Publicar</Button></>, note: "Tres primarias: ninguna manda." },
  },
  {
    title: "Etiquetas de 24 caracteres o menos",
    good: { node: <Button>Agendar cita</Button>, note: "Un verbo y su objeto." },
    bad: { node: <Button className="whitespace-normal">Agendar una nueva cita para este cliente</Button>, note: "Se parte en dos líneas y nadie lo lee." },
  },
  {
    title: "Borrar es rojo y pregunta",
    good: { node: <Button variant="destructive"><ThemaIcon name="close" />Eliminar cita</Button>, note: "Abre un ConfirmDialog que dice qué se pierde." },
    bad: { node: <Button variant="outline"><ThemaIcon name="close" />Eliminar cita</Button>, note: "Parece una acción más y borra al primer clic." },
  },
  {
    title: "El color lo pone la variante",
    good: { node: <Button variant="secondary">Ver historial</Button>, note: "Sigue al tema y al modo oscuro." },
    bad: { node: <Button className="bg-[hsl(330_80%_60%)] text-[hsl(0_0%_100%)] hover:bg-[hsl(330_80%_55%)]">Ver historial</Button>, note: "Un color a mano no cambia con el tema." },
  },
];

function DoDontPairs() {
  return (
    <div className="space-y-6">
      {RULES.map((rule) => (
        <div key={rule.title} className="space-y-3">
          <p className="text-sm font-semibold text-text-primary">{rule.title}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              { kind: "good" as const, ...rule.good },
              { kind: "bad" as const, ...rule.bad },
            ].map((side) => (
              <div key={side.kind} className={cn("overflow-hidden rounded-3xl border", side.kind === "good" ? "border-success/40" : "border-destructive/40")}>
                <div inert className={cn("flex min-h-[130px] flex-wrap items-center justify-center gap-2 p-6", side.kind === "good" ? "bg-success/5" : "bg-destructive/5")}>
                  {side.node}
                </div>
                <div className={cn("flex items-center gap-2 px-4 py-3 text-sm", side.kind === "good" ? "bg-success/10" : "bg-destructive/10")}>
                  <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full text-primary-foreground", side.kind === "good" ? "bg-success" : "bg-destructive")}>
                    <ThemaIcon name={side.kind === "good" ? "check" : "close"} className="size-3" />
                  </span>
                  <span className="font-semibold text-text-primary">{side.kind === "good" ? "Haz" : "Evita"}</span>
                  <span className="text-text-secondary">{side.note}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Código ────────────────────────────────────────────────────────────────────────────── */

function CodePlayground() {
  const entry = findEntry("button");
  const playground = entry?.playground;
  const [values, setValues] = React.useState<Record<string, ControlValue>>(() => (playground ? defaultValues(playground.controls) : {}));
  if (!playground) return null;
  const typed = values as Parameters<typeof playground.render>[0];
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-card">
      <div className="grid md:grid-cols-[minmax(0,1fr)_260px]">
        <Stage className="min-h-[280px] rounded-none border-0 border-b border-border/60 md:border-b-0 md:border-r">{playground.render(typed)}</Stage>
        <div className="space-y-4 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Controles</p>
          <Knobs controls={playground.controls} values={values} onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))} />
        </div>
      </div>
      <CodeBlock code={playground.code(typed)} className="rounded-none border-0 border-t border-border/60" />
    </div>
  );
}

function PropsSection() {
  const entry = findEntry("button");
  return entry?.props ? <PropsTable props={entry.props} /> : null;
}

/* ── Accesibilidad ─────────────────────────────────────────────────────────────────────── */

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** El contraste real del botón primario con el tema activo, medido en el propio botón. */
function ContrastMeter() {
  const sample = React.useRef<HTMLButtonElement>(null);
  const { tokens, resolvedMode } = useTheme();
  const [ratio, setRatio] = React.useState(0);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      const node = sample.current;
      if (!node) return;
      const style = getComputedStyle(node);
      const a = luminance(toRgb(style.backgroundColor));
      const b = luminance(toRgb(style.color));
      const [light, dark] = a > b ? [a, b] : [b, a];
      setRatio((light + 0.05) / (dark + 0.05));
    });
    return () => cancelAnimationFrame(id);
  }, [tokens, resolvedMode]);
  const passes = ratio >= 4.5;
  return (
    <GlowCard className="flex flex-col gap-5 p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-text-primary">Contraste del primario</p>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", passes ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>{passes ? "AA" : "Revisar"}</span>
      </div>
      <div className="flex items-end gap-4">
        <span className="font-heading text-6xl font-bold tabular-nums tracking-tight text-text-primary">{ratio.toFixed(1)}</span>
        <span className="pb-2 text-sm text-text-muted">: 1 · mínimo 4.5</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
        <div className={cn("h-full rounded-full transition-all duration-700 ease-out-expo", passes ? "bg-success" : "bg-warning")} style={{ width: `${Math.min(100, (ratio / 10) * 100)}%` }} />
      </div>
      <Button ref={sample} tabIndex={-1} className="self-start">Texto sobre primario</Button>
      <p className="text-xs text-text-muted">Se mide en vivo: cambia el tema y vuelve a medir.</p>
    </GlowCard>
  );
}

function KeyboardDemo() {
  const [last, setLast] = React.useState<string>("Pulsa Tab para entrar");
  return (
    <GlowCard className="flex flex-col gap-5 p-6">
      <p className="text-sm font-semibold text-text-primary">Con el teclado</p>
      <div className="flex flex-wrap gap-3 text-sm text-text-secondary">
        <span className="flex items-center gap-1.5"><Kbd>Tab</Kbd> mueve el foco</span>
        <span className="flex items-center gap-1.5"><Kbd>Enter</Kbd> o <Kbd>Espacio</Kbd> lo activa</span>
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl bg-surface-subtle p-4">
        {["Cancelar", "Reagendar", "Confirmar"].map((label, i) => (
          <Button key={label} variant={i === 2 ? "default" : "outline"} onFocus={() => setLast(`Foco en «${label}»`)} onClick={() => setLast(`Activaste «${label}»`)}>
            {label}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className="font-mono text-xs text-primary">{last}</p>
    </GlowCard>
  );
}

const CHECKS = [
  "Un botón es un <button>; si navega, <a> con asChild.",
  "Solo icono: aria-label que diga la acción, no el icono.",
  "El anillo de foco nunca se quita.",
  "Cargando: el botón se deshabilita y dice qué hace («Guardando…»).",
  "Deshabilitado sin explicación no: di por qué al lado o en un tooltip.",
];

function A11yChecklist() {
  return (
    <ul className="grid gap-2 md:grid-cols-2">
      {CHECKS.map((item, i) => (
        <li key={item} className="dos-rise flex items-start gap-3 rounded-2xl border border-border/60 bg-surface/70 p-4" style={{ "--i": i } as React.CSSProperties}>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <ThemaIcon name="check" className="size-3.5" />
          </span>
          <span className="text-sm text-text-secondary">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── Historial ─────────────────────────────────────────────────────────────────────────── */

const HISTORY = [
  { date: "21 oct 2026", title: "Planos en todos los temas", body: "Fuera los degradados; cada variante tiene sus estados de color. Se retira el tema Grafito." },
  { date: "7 oct 2026", title: "El icono toma el color del texto", body: "Un icono dentro de un botón ya no trae color propio: hereda el del texto de la variante." },
  { date: "22 sep 2026", title: "Escala compacta", body: "Tamaños xs a lg y los cuatro de solo icono, pensados para interfaces densas." },
  { date: "20 sep 2026", title: "Nace el botón", body: "Base shadcn con cva y Slot de Radix, sobre los tokens de Thema." },
];

function History() {
  return (
    <ol className="relative space-y-6 pl-8 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-border">
      {HISTORY.map((item, i) => (
        <li key={item.date} className="dos-rise relative" style={{ "--i": i } as React.CSSProperties}>
          <span className={cn("absolute -left-8 top-1 flex size-6 items-center justify-center rounded-full border-2 border-background", i === 0 ? "bg-primary" : "bg-surface-muted")}>
            {i === 0 && <span className="size-2 animate-ping rounded-full bg-primary-foreground motion-reduce:animate-none" />}
          </span>
          <p className="font-mono text-xs text-text-muted">{item.date}</p>
          <p className="mt-0.5 font-semibold text-text-primary">{item.title}</p>
          <p className="mt-1 max-w-xl text-sm text-text-secondary">{item.body}</p>
        </li>
      ))}
    </ol>
  );
}

/* ── La ficha ──────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "tipos", title: "Tipos", lead: "De más a menos peso: cada uno dice cuánta atención merece la acción. Toca uno.", content: <TypesGallery /> },
      { id: "en-una-fila", title: "En una fila", lead: "Cuando van juntos, cada uno tiene su lugar y siempre el mismo.", content: <RowAnatomy /> },
      { id: "tamanos", title: "Tamaños", lead: "Cuatro alturas para interfaces densas. Pasa por encima para medirlas.", content: <SizesRuler /> },
      { id: "con-icono", title: "Con icono", lead: "El icono acompaña al verbo; solo, necesita nombre.", content: <WithIcon /> },
      {
        id: "de-ia",
        title: "De IA",
        lead: "Cuando la acción la hace la IA, el botón lo dice con su propia identidad.",
        content: (
          <Stage className="min-h-[180px] gap-3">
            <AIButton label="Sugerir horario" />
            <AIButton label="Resumir visitas" variant="secondary" />
          </Stage>
        ),
      },
      { id: "estados", title: "Estados", lead: "Lo que pasa cuando alguien lo toca. Se recorren solos; elige uno para fijarlo.", content: <StatesPlayground /> },
      { id: "en-accion", title: "En acción", lead: "El botón en su tarea real: cobrar una cita.", content: <InAction /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Cada regla, enseñada con la pieza bien y mal puesta.", content: <DoDontPairs /> }],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "playground", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <CodePlayground /> },
      { id: "props", title: "Props", content: <PropsSection /> },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      {
        id: "contraste-y-teclado",
        title: "Contraste y teclado",
        lead: "Se puede leer y se puede usar sin ratón.",
        content: (
          <div className="grid gap-4 md:grid-cols-2">
            <ContrastMeter />
            <KeyboardDemo />
          </div>
        ),
      },
      { id: "lista", title: "Antes de entregar", content: <A11yChecklist /> },
    ],
  },
  {
    id: "historial",
    label: "Historial",
    sections: [{ id: "cambios", title: "Cambios", lead: "Lo que ha cambiado y por qué.", content: <History /> }],
  },
];

function HeaderSample() {
  return (
    <GlowCard className="p-2">
      <Stage className="min-h-[230px] flex-col gap-4 rounded-[20px] border-0">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="ghost">Filtrar</Button>
          <Button variant="outline">Exportar</Button>
          <Button>
            <ThemaIcon name="plus" />
            Nueva cita
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="outline" aria-label="Anterior" tabIndex={-1}>
            <ThemaIcon name="chevronLeft" />
          </Button>
          <Button size="icon" variant="outline" aria-label="Siguiente" tabIndex={-1}>
            <ThemaIcon name="chevronRight" />
          </Button>
          <Button variant="destructive" tabIndex={-1}>Eliminar</Button>
        </div>
      </Stage>
    </GlowCard>
  );
}

export function DosButton() {
  return (
    <DosDocLayout
      eyebrow="Componentes · Acciones"
      title="Botón"
      lead="Todo lo que dispara una acción: guardar una cita, cobrar, reagendar. Seis tipos por intención y cuatro tamaños."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>Button · ButtonGroup</DosChip>
          <DosChip icon={<span className="size-1.5 rounded-full bg-success" />}>Estable</DosChip>
          <DosChip>6 variantes · 8 tamaños</DosChip>
        </>
      }
      actions={
        <>
          <CopyAction text='import { Button } from "@/components/ui/button"' label="Copiar import" />
          <CopyAction text={`Usa <Button> de @/components/ui/button. Variantes: default (una por pantalla), outline, secondary, ghost, destructive (borrar, con ConfirmDialog), link. Tamaños xs, sm, default, lg e icon-*. Etiquetas de 24 caracteres como máximo.`} label="Copiar para IA" variant="ghost" />
        </>
      }
      aside={<HeaderSample />}
      groups={GROUPS}
    />
  );
}
