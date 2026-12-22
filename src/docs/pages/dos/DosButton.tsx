import * as React from "react";
import { toast } from "sonner";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AIButton } from "@/components/ai-interaction/AIButton";
import { Spinner } from "@/components/feedback/Spinner";
import { cn } from "@/lib/utils";
import { findEntry, type ControlValue } from "../../registry";
import { CodeBlock } from "../../components/CodeBlock";
import { Knobs } from "../../components/Knobs";
import { defaultValues } from "../../components/knobValues";
import { PropsTable } from "../../components/PropsTable";
import { Guidelines } from "../../components/EntryVisuals";
import { FitToBox } from "../../components/FitToBox";
import { ButtonChecklist } from "./DosButtonA11y";
import { LayeredContrast } from "../../components/EntryContrastLayers";
import { FocusWalk } from "../../components/EntryA11y";
import { VisionLens } from "./DosColorLens";
import { DosCompare } from "./DosCompare";
import { DosChip, DosDocLayout, type DosGroup, type DosSection } from "./DosDocLayout";
import { PlatformDiff, PlatformImport, PlatformViewBar, PlatformViewProvider } from "../../mobile/PlatformView";
import { PlatformCompare, type PlatformAspect } from "../../mobile/PlatformCompare";
import { NativePiece } from "../../mobile/NativePiece";
import { NativeScene } from "../../mobile/NativeScene";
import { NativePlayground } from "../../mobile/NativePlayground";
import { diffSectionFor, MOBILE_LOOK_CLASS, usePlatformView } from "../../mobile/platformViewState";
import { GlowCard } from "./DosBits";
import { EntryHeaderActions } from "../../components/EntryHeaderActions";

/* ── Lienzo: el fondo punteado donde vive cada demo ─────────────────────────────────────── */

function Stage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-muted/70 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-8 [background-size:18px_18px]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** El botón de la app en su tarjeta: la muestra de `apps/mobile/src/demos/scenes/button.tsx`. */
function AppButton({ scene, title }: { scene: string; title: string }) {
  return <NativeScene piece="button" scene={scene} hug title={`Botón: ${title}`} />;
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

/** Dónde vive cada tipo en el teléfono. */
const MOBILE_WHEN: Readonly<Record<Variant, string>> = {
  default: "Abajo y a lo ancho, al alcance del pulgar. Uno por pantalla.",
  outline: "Debajo del principal, nunca a la par: en el teléfono no caben dos de igual peso.",
  secondary: "Dentro de una tarjeta o una fila, como apoyo.",
  ghost: "En la barra de arriba: salir u omitir sin hacer nada.",
  destructive: "Lejos del principal, para no tocarlo por error. Pide confirmar en una hoja de abajo.",
  link: "Dentro del texto, para ir a otra pantalla.",
};

function TypesGallery() {
  const [selected, setSelected] = React.useState<Variant>("default");
  const { view } = usePlatformView();
  const found = TYPES.find((type) => type.variant === selected)!;
  const current = view === "movil" ? { ...found, when: MOBILE_WHEN[found.variant] } : found;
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
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/60 hover:-translate-y-1 hover:border-border-strong"
              )}
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="flex h-[150px] items-center justify-center bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-4 [background-size:14px_14px]">
                {view === "movil" ? (
                  <span inert className="w-full">
                    <FitToBox><AppButton scene={`tipos.${type.variant}`} title={type.name} /></FitToBox>
                  </span>
                ) : isPrimary ? (
                  // La primaria se enseña en su sitio: el pie de una tarjeta de cita.
                  <div inert className="w-full max-w-[230px] rounded-2xl border border-border/60 bg-surface p-3 shadow-card">
                    <p className="text-xs font-semibold text-text-primary">Nueva cita</p>
                    <div className="mt-2 h-2 w-3/4 rounded-full bg-surface-muted" />
                    <div className="mt-1.5 h-2 w-1/2 rounded-full bg-surface-muted" />
                    <div className="mt-3 flex justify-end gap-1.5">
                      <Button asChild size="sm" variant="outline"><span>Cancelar</span></Button>
                      <Button asChild size="sm"><span>Guardar</span></Button>
                    </div>
                  </div>
                ) : (
                  <span inert className="w-full transition-transform duration-300 group-hover/type:scale-110">
                    <FitToBox><Button asChild variant={type.variant}><span>{type.label}</span></Button></FitToBox>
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
      <div key={selected} className="dos-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 px-5 py-3.5">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{current.name}.</span> {current.when}
        </p>
        <code className="rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs text-text-primary">{code}</code>
      </div>
    </div>
  );
}

/* ── Uso · En una fila ─────────────────────────────────────────────────────────────────── */

const MOBILE_ROW_MARKS = [
  { n: 1, text: "La principal, arriba y a lo ancho" },
  { n: 2, text: "La secundaria, debajo y en contorno" },
  { n: 3, text: "«⋮» con lo demás, en la cabecera de la pantalla" },
];

function RowMark({ n }: { n: number }) {
  return (
    <span className="absolute -top-3 left-1/2 flex size-5 -translate-x-1/2 animate-bounce items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground [animation-delay:calc(var(--d)*180ms)] motion-reduce:animate-none" style={{ "--d": n - 1 } as React.CSSProperties}>
      {n}
    </span>
  );
}

/** «En una fila» en el teléfono: no hay fila; se apilan y «⋮» sube a la cabecera. */
function StackedRow() {
  return (
    <div className="w-full max-w-[300px] rounded-2xl border border-border/60 bg-surface shadow-premium">
      <div className="flex items-center justify-between border-b border-border/60 p-4">
        <div>
          <p className="text-sm font-semibold text-text-primary">Editar servicio</p>
          <p className="text-xs text-text-muted">Corte clásico · 45 min</p>
        </div>
        <span className="relative">
          <Button variant="ghost" size="icon" aria-label="Más acciones">
            <ThemaIcon name="more" />
          </Button>
          <RowMark n={3} />
        </span>
      </div>
      <div className="flex flex-col gap-3 p-4 pt-5">
        <span className="relative">
          <Button className="w-full">Guardar</Button>
          <RowMark n={1} />
        </span>
        <span className="relative">
          <Button variant="outline" className="w-full">Cancelar</Button>
          <RowMark n={2} />
        </span>
      </div>
    </div>
  );
}

function RowAnatomy() {
  const { view } = usePlatformView();
  const stacked = view === "movil";
  const marks = stacked
    ? MOBILE_ROW_MARKS
    : [
        { n: 1, text: "«⋮» con lo demás, a la izquierda del grupo" },
        { n: 2, text: "Las secundarias, en contorno" },
        { n: 3, text: "La principal, siempre al final" },
      ];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <Stage className="min-h-[220px]">
        {stacked ? <StackedRow /> : (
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
        )}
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

/** Las mismas cuatro, con las alturas de la app (`apps/mobile/src/vaho/primitives/Button.tsx`). */
const MOBILE_SIZES = [
  { size: "xs", px: 28, use: "Chips y filas densas; se toca en 44" },
  { size: "sm", px: 36, use: "Dentro de una tarjeta; se toca en 44" },
  { size: "default", px: 44, use: "Lo normal: el mínimo para el dedo" },
  { size: "lg", px: 52, use: "La acción de toda la pantalla" },
] as const;

function SizesRuler() {
  const [hover, setHover] = React.useState<string | null>(null);
  const { view } = usePlatformView();
  const sizes = view === "movil" ? MOBILE_SIZES : SIZES;
  return (
    <Stage className="min-h-[240px] items-end">
      <div className="flex w-full flex-wrap items-end justify-around gap-6">
        {sizes.map((item) => (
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
  const { view } = usePlatformView();
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {[
        { id: "leading", title: "Icono delante", note: "Refuerza el verbo.", node: <Button><ThemaIcon name="plus" />Nueva cita</Button> },
        { id: "trailing", title: "Icono detrás", note: "Indica que lleva a otro sitio.", node: <Button variant="outline">Ver agenda<ThemaIcon name="arrowRight" /></Button> },
        {
          id: "only",
          title: "Solo icono",
          note: view === "movil" ? "Con aria-label, siempre: en el teléfono no hay tooltip." : "Con aria-label y tooltip, siempre.",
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
          <Stage className="min-h-[130px] rounded-[20px] border-0">{view === "movil" ? <AppButton scene={`casos.${item.id}`} title={item.title} /> : item.node}</Stage>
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

/** En el teléfono no hay puntero ni foco a la vista: quedan los del dedo. */
const MOBILE_STATE_IDS: readonly StateId[] = ["rest", "pressed", "loading", "disabled"];
const MOBILE_STATES = STATES.filter((item) => MOBILE_STATE_IDS.includes(item.id));

function StatesPlayground() {
  const { view } = usePlatformView();
  const states = view === "movil" ? MOBILE_STATES : STATES;
  const [picked, setState] = React.useState<StateId>("rest");
  const [auto, setAuto] = React.useState(true);
  const state = states.some((item) => item.id === picked) ? picked : "rest";
  React.useEffect(() => {
    if (!auto) return;
    const timer = window.setInterval(() => {
      setState((current) => states[(states.findIndex((item) => item.id === current) + 1) % states.length].id);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [auto, states]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <Stage className="min-h-[220px]">
        {view === "movil" ? <div inert><AppButton scene={`estados.${state}`} title="estados" /></div> : (
        <div key={state} className="dos-rise">
          <Button size="lg" disabled={state === "disabled" || state === "loading"} className={cn("transition-all", STATE_LOOK[state], state === "loading" && "opacity-100")}>
            {state === "loading" && <Spinner size="sm" tone="inverse" />}
            {state === "loading" ? "Guardando…" : "Guardar cita"}
          </Button>
        </div>
        )}
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{auto ? "Recorriendo los estados…" : "Elige un estado"}</span>
      </Stage>
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Estado">
        {states.map((item) => (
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
        <div className="flex justify-end gap-2 border-t border-border/60 bg-muted/60 p-3">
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
    // voz-ignora: ejemplo de lo que no va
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

const CONTRAST_ITEMS = TYPES.map((type) => ({ id: type.variant, label: type.name, render: () => <Button size="sm" variant={type.variant}>{type.label}</Button> }));

const BUTTON_KEYS = [
  { key: "Tab", does: "mueve el foco" },
  { key: "Enter", does: "activa" },
  { key: "Espacio", does: "también activa" },
];

function KeyboardRow() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline">Cancelar</Button>
      <Button variant="outline">Reagendar</Button>
      <Button>Confirmar</Button>
    </div>
  );
}

function VisionRow() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {TYPES.map((type) => (
        <Button key={type.variant} variant={type.variant}>{type.label}</Button>
      ))}
    </div>
  );
}

function MoreRules() {
  const guidelines = findEntry("button")?.guidelines;
  return guidelines ? <Guidelines does={guidelines.do ?? []} donts={guidelines.dont ?? []} /> : null;
}

function ButtonImport() {
  const entry = findEntry("button");
  return entry ? <PlatformImport entry={entry} /> : null;
}

function DiffSizes({ heights }: { heights: readonly number[] }) {
  return (
    <span className="flex items-end gap-3">
      {(["xs", "sm", "default", "lg"] as const).map((size, i) => (
        <span key={size} className="flex flex-col items-center gap-1.5">
          <Button size={size}>Cobrar</Button>
          <span className="font-mono text-[10px] text-primary">{heights[i]}</span>
        </span>
      ))}
    </span>
  );
}

function DiffRowLayout({ stacked }: { stacked: boolean }) {
  return stacked ? (
    <StackedRow />
  ) : (
    <span className="flex items-center gap-2 rounded-2xl border border-border/60 bg-surface p-3 shadow-card">
      <Button variant="ghost" size="icon" aria-label="Más acciones">
        <ThemaIcon name="more" />
      </Button>
      <Button variant="outline">Cancelar</Button>
      <Button>Guardar</Button>
    </span>
  );
}

/** Los estados se recorren solos hasta que eliges uno: en la app faltan «encima» y «foco». */
function DiffStates({ mobile }: { mobile: boolean }) {
  const states = mobile ? MOBILE_STATES : STATES;
  const [at, setAt] = React.useState(0);
  const [auto, setAuto] = React.useState(true);
  React.useEffect(() => {
    if (!auto) return;
    const timer = window.setInterval(() => setAt((current) => (current + 1) % states.length), 1300);
    return () => window.clearInterval(timer);
  }, [auto, states]);
  const state = states[at % states.length].id;
  return (
    <span className="flex flex-col items-center gap-3">
      <Button size="lg" disabled={state === "disabled" || state === "loading"} className={cn("transition-all", STATE_LOOK[state], state === "loading" && "opacity-100")}>
        {state === "loading" && <Spinner size="sm" tone="inverse" />}
        {state === "loading" ? "Guardando…" : "Guardar cita"}
      </Button>
      <span role="group" aria-label="Estado" className="flex flex-wrap justify-center gap-1">
        {states.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={i === at % states.length}
            onClick={() => {
              setAuto(false);
              setAt(i);
            }}
            className={cn("rounded-full px-2 py-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === at % states.length ? "bg-primary/15 font-semibold text-primary" : "text-text-muted hover:text-text-primary")}
          >
            {item.label}
          </button>
        ))}
      </span>
    </span>
  );
}

/** Al tocar: en la web responde al puntero; en la app, una onda sale de donde cae el dedo. */
function DiffTouch({ mobile }: { mobile: boolean }) {
  const [taps, setTaps] = React.useState(0);
  const [ripple, setRipple] = React.useState<{ id: number; x: number; y: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const next = { x: event.clientX - left, y: event.clientY - top };
    setRipple((prev) => ({ ...next, id: (prev?.id ?? 0) + 1 }));
  };
  const handler = mobile ? "onPress" : "onClick";
  return (
    <span className="flex flex-col items-center gap-3">
      <Button size="lg" className="relative overflow-hidden" onPointerDown={mobile ? onPointerDown : undefined} onClick={() => setTaps((count) => count + 1)}>
        Confirmar
        {ripple && (
          <span
            key={ripple.id}
            aria-hidden
            className="pointer-events-none absolute size-16 animate-ping rounded-full bg-primary-foreground/40 [animation-fill-mode:forwards] [animation-iteration-count:1] motion-reduce:hidden"
            style={{ left: ripple.x - 32, top: ripple.y - 32 }}
          />
        )}
      </Button>
      <span aria-live="polite" className="font-mono text-[11px] text-text-muted">{taps === 0 ? "Tócalo" : `${handler} · ${taps}`}</span>
    </span>
  );
}

function DiffIconOnly({ mobile }: { mobile: boolean }) {
  const icon = (
    <Button variant="outline" size="icon" aria-label="Descargar recibo">
      <ThemaIcon name="download" />
    </Button>
  );
  if (mobile) {
    return (
      <span className="flex flex-col items-center gap-2">
        {icon}
        <span className="rounded-md border border-dashed border-primary/50 px-2 py-1 font-mono text-[10px] text-primary">lector: «Descargar recibo»</span>
      </span>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>{icon}</TooltipTrigger>
      <TooltipContent>Descargar recibo</TooltipContent>
    </Tooltip>
  );
}

const SAVING_MS = 1300;

/** Guardar de verdad: en la app la carga viene en la pieza; en la web se pinta con `Spinner`. */
function DiffOnlyApp({ mobile }: { mobile: boolean }) {
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    if (!saving) return;
    const timer = window.setTimeout(() => setSaving(false), SAVING_MS);
    return () => window.clearTimeout(timer);
  }, [saving]);
  return (
    <span className={cn("flex flex-col items-center gap-2", mobile && "w-[240px]")}>
      <Button className={mobile ? "w-full" : undefined} disabled={saving} onClick={() => setSaving(true)}>
        {saving && <Spinner size="sm" tone="inverse" />}
        {saving ? "Guardando…" : "Guardar"}
      </Button>
      <code className="font-mono text-[11px] text-text-muted">{mobile ? "loading · fullWidth" : "disabled + Spinner"}</code>
    </span>
  );
}

/** Lo que cambia, para verlo: la misma pieza en los dos lados. */
const BUTTON_ASPECTS: PlatformAspect[] = [
  { id: "pieza", label: "La pieza", web: <VisionRow />, app: <NativePiece id="button" name="Botón" /> },
  { id: "alturas", label: "Alturas", web: <DiffSizes heights={[24, 28, 32, 36]} />, app: <DiffSizes heights={[28, 36, 44, 52]} /> },
  { id: "fila", label: "En una fila", web: <DiffRowLayout stacked={false} />, app: <DiffRowLayout stacked /> },
  { id: "estados", label: "Estados", web: <DiffStates mobile={false} />, app: <DiffStates mobile /> },
  { id: "tocar", label: "Al tocar", web: <DiffTouch mobile={false} />, app: <DiffTouch mobile /> },
  { id: "icono", label: "Solo icono", web: <DiffIconOnly mobile={false} />, app: <DiffIconOnly mobile /> },
  { id: "solo-app", label: "Solo en la app", web: <DiffOnlyApp mobile={false} />, app: <DiffOnlyApp mobile /> },
];


function PropsSection() {
  const entry = findEntry("button");
  return entry?.props ? <PropsTable props={entry.props} /> : null;
}

/* ── Accesibilidad ─────────────────────────────────────────────────────────────────────── */

/* ── Historial ─────────────────────────────────────────────────────────────────────────── */

const HISTORY = [
  { date: "22 dic 2026", title: "Las diferencias se tocan", body: "La pieza de la web y la de la app funcionan las dos, cada una por su cuenta y sin notas debajo. El detalle escrito llega plegado en tres grupos." },
  { date: "21 dic 2026", title: "Web y móvil en la misma ficha", body: "Debajo del encabezado se elige Web o Móvil. Con Móvil, cada sección conserva su diseño y el botón toma las medidas de la app (28 · 36 · 44 · 52), con sus estados y su forma de apilarse. «Copiar import» y «Copiar para IA» dan la versión de cada una." },
  { date: "21 oct 2026", title: "Planos en todos los temas", body: "Fuera los degradados; cada variante tiene sus estados de color. Se retira el tema Grafito." },
  { date: "7 oct 2026", title: "El icono toma el color del texto", body: "Un icono dentro de un botón ya no trae color propio: hereda el del texto de la variante." },
  { date: "22 sep 2026", title: "Escala compacta", body: "Tamaños xs a lg y los cuatro de solo icono, pensados para interfaces densas." },
  { date: "20 sep 2026", title: "Nace el botón", body: "Base shadcn con cva y Slot de Radix, sobre los tokens de Vaho." },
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

const WEB_IMPORT = 'import { Button } from "@/components/ui/button"';
const WEB_AI = "Usa <Button> de @/components/ui/button. Variantes: default (una por pantalla), outline, secondary, ghost, destructive (borrar, con ConfirmDialog), link. Tamaños xs, sm, default, lg e icon-*. Etiquetas de 24 caracteres como máximo.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "playground", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <CodePlayground /> },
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
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <MoreRules /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "importar", title: "Importar", content: <ButtonImport /> },
      { id: "props", title: "Props", content: <PropsSection /> },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      { id: "contraste", title: "Contraste", lead: "Cada variante se separa en fondo y tinta, y cada hilo mide un texto en vivo. Cambia de variante arriba a la derecha.", content: <LayeredContrast items={CONTRAST_ITEMS} /> },
      { id: "vision", title: "Visión del color", lead: "Pasa el lente por los botones: dentro se ven como los ve una de cada doce personas.", content: <VisionLens size={140} render={VisionRow} note="La etiqueta dice lo mismo dentro y fuera del lente: el color nunca va solo." /> },
      { id: "foco", title: "Foco", lead: "Pulsa la tecla (o Tab dentro) y sigue el anillo.", content: <FocusWalk render={KeyboardRow} keys={BUTTON_KEYS} /> },
      { id: "lista", title: "Antes de entregar", lead: "Repásalo en la pantalla que vas a entregar y márcalo.", content: <ButtonChecklist /> },
    ],
  },
  {
    id: "historial",
    label: "Historial",
    sections: [{ id: "cambios", title: "Cambios", lead: "Lo que ha cambiado y por qué.", content: <History /> }],
  },
];

export function DosButton() {
  return (
    <PlatformViewProvider>
      <DosButtonPage />
    </PlatformViewProvider>
  );
}

/** Lo que dice cada sección cuando se mira en el teléfono: el dedo en vez del puntero. */
/** Lo que dice cada sección con la vista «Móvil»: el mismo diseño, contando lo que cambia en la app. */
const MOBILE_LEADS: Readonly<Record<string, string>> = {
  playground: "El botón de la app, vivo: tócalo. Trae sus variantes, sus tamaños y cómo carga.",
  tipos: "Las mismas seis variantes y el mismo peso. En el teléfono el principal suele ir abajo y a lo ancho. Toca uno.",
  "en-una-fila": "En el teléfono no van en fila: se apilan, con el principal arriba y a lo ancho, al alcance del pulgar.",
  tamanos: "Cuatro alturas: el normal mide 44 pt, el mínimo para el dedo. Los chicos no crecen, pero su zona de toque sí.",
  "con-icono": "Igual que en la web. El de solo icono lleva accessibilityLabel: en el teléfono no hay tooltip.",
  estados: "Sin «encima» ni foco a la vista: reposo, pulsado (con una vibración suave), cargando y desactivado.",
  "en-accion": "Cobrar en el teléfono: al tocar vibra suave y el aviso sale abajo, cerca de la mano.",
};

/** Con «Móvil», la sección conserva su diseño: cambia su texto y la pieza toma las medidas de la app. */
function asMobile(section: DosSection): DosSection {
  return {
    ...section,
    lead: MOBILE_LEADS[section.id] ?? section.lead,
    content: section.id === "playground" ? <NativePlayground id="button" name="Botón" /> : <div className={MOBILE_LOOK_CLASS}>{section.content}</div>,
  };
}

/** «Diferencias» va detrás de «Estados»: ya se vio la pieza entera antes de compararla. */
function afterStates(sections: DosSection[], diff: DosSection): DosSection[] {
  const at = sections.findIndex((section) => section.id === "estados");
  return at < 0 ? [...sections, diff] : [...sections.slice(0, at + 1), diff, ...sections.slice(at + 1)];
}

function DosButtonPage() {
  const { view } = usePlatformView();
  const byView = view === "movil" ? GROUPS.map((group) => (group.id === "uso" || group.id === "reglas" ? { ...group, sections: group.sections.map(asMobile) } : group)) : GROUPS;
  // «Diferencias con la web / con la app», detrás de «Estados».
  const diff: DosSection = { ...diffSectionFor(view), content: (
      <div className="space-y-4">
        <PlatformCompare aspects={BUTTON_ASPECTS} />
        <PlatformDiff id="button" webImport={WEB_IMPORT} />
      </div>
    ) };
  const groups = byView.map((group) => (group.id === "uso" ? { ...group, sections: afterStates(group.sections, diff) } : group));
  return (
    <DosDocLayout
      title="Botón"
      lead="Todo lo que dispara una acción: guardar una cita, cobrar, reagendar."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>Button · ButtonGroup</DosChip>
          <DosChip icon={<span className="size-1.5 rounded-full bg-success" />}>Estable</DosChip>
          <DosChip>6 variantes · 8 tamaños</DosChip>
        </>
      }
      actions={<EntryHeaderActions id="button" name="Botón" webImport={WEB_IMPORT} webAi={WEB_AI} />}
      toolbar={<PlatformViewBar />}
      groups={groups}
    />
  );
}
