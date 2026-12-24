import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Button } from "@/components/ui/button";
import { GlowCard } from "../pages/dos/DosBits";
import { CodeBlock, CopyButton } from "./CodeBlock";
import { FitOverflow, FitToBox } from "./FitToBox";
import { Knobs } from "./Knobs";
import { VariantsShowcase } from "./VariantsShowcase";
import { defaultValues } from "./knobValues";
import { DosCompare, type DosCase } from "../pages/dos/DosCompare";
import type { ControlValue, DocEntry, DocExample, DocPlayground, DocRecipe, DocRuleCase, DocVisual, DocVisualItem } from "../registry/types";
import { RuleText } from "./RuleText";

/**
 * Los bloques visuales de la ficha de Botón hechos genéricos: cualquier entrada del registro que
 * traiga `visual` los pinta con sus propios ejemplos. Variantes que se tocan, tamaños con su altura
 * medida, estados que se recorren solos, el componente en su tarea real y el comparador de haz y evita.
 */

const STATE_MS = 1500;
/** El alto de la muestra en Tipos y lo que le quita su relleno. */
const TYPE_BOX = 150;
/** En la rejilla ancha cada tipo tiene más sitio: la pieza se ve a su tamaño. */
const WIDE_BOX = 210;
const TYPE_PAD = 32;

/** El lienzo punteado donde vive cada demo. */
export function VisualStage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-muted/70 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-8 [background-size:18px_18px] max-sm:p-5",
        className
      )}
    >
      {children}
    </div>
  );
}

/* ── Variantes ─────────────────────────────────────────────────────────────────────────── */

/** Por debajo de esta escala la muestra no se lee: la galería pasa a la vitrina con pestañas. */
const TINY_SCALE = 0.62;

/** `stage` pinta la muestra elegida sin volver a montarla: la app cambia de escena en el mismo marco. */
type StageRender = (item: DocVisualItem) => React.ReactNode;

export function VariantsGallery({ items, label, layout = "compact", stage }: { items: DocVisualItem[]; label: string; layout?: NonNullable<DocVisual["variants"]>["layout"]; stage?: StageRender }) {
  const [selected, setSelected] = React.useState(items[0]?.id);
  const [tiny, setTiny] = React.useState(false);
  const wide = layout === "wide";
  const noteScale = React.useCallback((scale: number) => {
    if (scale < TINY_SCALE) setTiny(true);
  }, []);
  const current = items.find((item) => item.id === selected) ?? items[0];
  if (!current) return null;
  if (tiny || layout === "showcase") return <VariantsShowcase items={items} label={label} stage={stage} />;
  // Con cinco o menos caben en una fila; con más, la rejilla se reparte en tres.
  const many = items.length > 6 || wide;
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label={label} className={cn("grid gap-3", wide ? (items.length <= 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3") : many ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-[1.7fr_repeat(var(--rest),minmax(0,1fr))]")} style={{ "--rest": Math.max(items.length - 1, 1) } as React.CSSProperties}>
        {items.map((item, index) => {
          const isSelected = item.id === current.id;
          const isLead = index === 0 && !many;
          return (
            <div
              key={item.id}
              className={cn(
                "dos-rise group/type relative flex flex-col overflow-hidden rounded-3xl border text-left transition-all duration-300 focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none",
                isLead && "col-span-2 sm:col-span-1",
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/60 hover:-translate-y-1 hover:border-border-strong motion-reduce:hover:translate-y-0"
              )}
              style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
            >
              {/* La muestra va fuera del botón: hay piezas (calendario, paginación) que traen sus propios botones. */}
              <div inert className={cn("flex items-center justify-center overflow-hidden bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:14px_14px]", wide ? "h-[230px] px-6" : "h-[150px] p-4")}>
                {/* Encogida para caber entera: nunca recortada por el borde de la tarjeta. */}
                <span className="flex w-full justify-center transition-transform duration-300 group-hover/type:scale-105 motion-reduce:transition-none">
                  <FitToBox maxHeight={wide ? WIDE_BOX : TYPE_BOX - TYPE_PAD} onScale={noteScale}>{item.render()}</FitToBox>
                </span>
              </div>
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelected(item.id)}
                className="flex items-center justify-between gap-2 border-t border-border/60 px-4 py-3 text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                <span className="truncate text-sm font-semibold text-text-primary">{item.label}</span>
                <span className={cn("size-2 shrink-0 rounded-full transition-colors", isSelected ? "bg-primary" : "bg-border")} />
              </button>
            </div>
          );
        })}
      </div>
      <div key={current.id} className="dos-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 px-5 py-3.5">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{current.label}.</span> {current.note && <RuleText text={current.note} />}
        </p>
        {current.code && <code className="max-w-full whitespace-pre-wrap break-words rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs text-text-primary">{current.code}</code>}
      </div>
    </div>
  );
}

/* ── Tamaños ───────────────────────────────────────────────────────────────────────────── */

function SizeColumn({ item, active, onHover }: { item: DocVisualItem; active: boolean; onHover: (id: string | null) => void }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState(0);
  // La pieza de la app dice ella cuánto mide, y la que va en `Zoomed`, cuánto se encogió.
  const [real, setReal] = React.useState<number>();
  React.useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      const painted = node.getBoundingClientRect().height;
      setHeight(Math.round(painted));
      const told = node.querySelector<HTMLElement>("[data-piece-height]")?.dataset.pieceHeight;
      const zoom = node.querySelector<HTMLElement>("[data-piece-zoom]")?.dataset.pieceZoom;
      setReal(told ? Number(told) : zoom ? Math.round(painted / Number(zoom)) : undefined);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="flex min-w-0 max-w-full flex-col items-center gap-3" onPointerEnter={() => onHover(item.id)} onPointerLeave={() => onHover(null)}>
      <div className="relative flex max-w-full items-end">
        {/* La regla sube hasta la altura real, medida del componente pintado. */}
        <span className={cn("absolute -left-4 bottom-0 w-px origin-bottom bg-primary transition-transform duration-500 ease-out-expo motion-reduce:transition-none", active ? "scale-y-100" : "scale-y-0")} style={{ height }} />
        <span className={cn("absolute -left-11 w-6 text-right font-mono text-[10px] text-primary transition-opacity", active ? "opacity-100" : "opacity-0")} style={{ bottom: Math.max(height - 6, 0) }}>
          {real ?? height}
        </span>
        <div ref={box} className="flex min-w-0">
          {item.render()}
        </div>
      </div>
      <div className="text-center">
        <p className="font-mono text-xs font-semibold text-text-primary">{item.label}</p>
        {item.note && <p className="max-w-[9rem] text-[11px] text-text-muted"><RuleText text={item.note} /></p>}
      </div>
    </div>
  );
}

export function SizesRuler({ items }: { items: DocVisualItem[] }) {
  const [hover, setHover] = React.useState<string | null>(null);
  return (
    <VisualStage className="min-h-[240px] items-end">
      <div className="flex w-full flex-wrap items-end justify-around gap-x-8 gap-y-6">
        {items.map((item) => (
          <SizeColumn key={item.id} item={item} active={hover === item.id} onHover={setHover} />
        ))}
      </div>
    </VisualStage>
  );
}

/* ── Estados ───────────────────────────────────────────────────────────────────────────── */

export function StatesCycler({ items, stage }: { items: DocVisualItem[]; stage?: StageRender }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [auto, setAuto] = React.useState(!reduced);
  React.useEffect(() => {
    if (!auto || reduced) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % items.length), STATE_MS);
    return () => window.clearInterval(timer);
  }, [auto, reduced, items.length]);
  const current = items[index] ?? items[0];
  if (!current) return null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <VisualStage className="min-h-[240px]">
        <div key={stage ? "app" : current.id} inert className="dos-rise flex w-full justify-center">
          <FitToBox>{stage ? stage(current) : current.render()}</FitToBox>
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{auto && !reduced ? "Recorriendo los estados…" : <RuleText text={current.note ?? "Elige un estado"} />}</span>
      </VisualStage>
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Estado">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={i === index}
            onClick={() => {
              setAuto(false);
              setIndex(i);
            }}
            className={cn(
              "flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === index ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
            )}
          >
            {item.label}
            {i === index && <ThemaIcon name="check" className="size-4 text-primary" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── En acción ─────────────────────────────────────────────────────────────────────────── */

export function InActionStage({ render, hint }: { render: () => React.ReactNode; hint?: string }) {
  return (
    <VisualStage className="min-h-[320px]">
      <FitOverflow><div className="flex w-full justify-center pb-6">{render()}</div></FitOverflow>
      {hint && <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{hint}</span>}
    </VisualStage>
  );
}

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

export function RulesCompare({ rules }: { rules: DocRuleCase[] }) {
  const cases: DosCase[] = rules.map((rule) => ({
    title: rule.title,
    good: { note: rule.good.note, node: rule.good.render() },
    bad: { note: rule.bad.note, node: rule.bad.render() },
  }));
  return <DosCompare cases={cases} />;
}

/** Una tarjeta pequeña de la barbería para dar contexto a una demo. */
export function SceneCard({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <GlowCard className={cn("w-full max-w-sm bg-surface p-5", className)}>
      {title && <p className="mb-3 text-sm font-semibold text-text-primary">{title}</p>}
      {children}
    </GlowCard>
  );
}

/* ── Anatomía ──────────────────────────────────────────────────────────────────────────── */

export { AnatomyStage } from "./AnatomyStage";

/* ── Casos ─────────────────────────────────────────────────────────────────────────────── */

/** Por debajo de esta escala la pieza se lee mal en su columna: pasa a ocupar la fila entera. */
const CASE_MIN_SCALE = 0.8;

function CaseCard({ item, wide }: { item: DocVisualItem; wide: boolean }) {
  const [showCode, setShowCode] = React.useState(false);
  // Una vez a lo ancho se queda así: al ganar sitio deja de encogerse y no debe volver a la columna.
  const [grown, setGrown] = React.useState(false);
  const full = item.span === "full" || grown;
  return (
    <GlowCard className={cn("dos-rise flex flex-col p-2", full && "sm:col-span-full")}>
      <VisualStage className={cn("rounded-[20px] border-0", wide || full ? "min-h-[200px]" : "min-h-[130px]")}>
        {/* Se encoge si no cabe; antes se cortaba por la derecha con una barra de scroll. */}
        <FitToBox onScale={(scale) => scale < CASE_MIN_SCALE && setGrown(true)}>{item.render()}</FitToBox>
      </VisualStage>
      <div className="flex items-start justify-between gap-3 px-3 pb-2 pt-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{item.label}</p>
          {item.note && <p className="text-xs text-text-muted"><RuleText text={item.note} /></p>}
        </div>
        {item.code && (
          <Button type="button" variant="ghost" size="icon-sm" aria-label={showCode ? "Ocultar código" : "Ver código"} aria-expanded={showCode} onClick={() => setShowCode((value) => !value)}>
            <ThemaIcon name="code" />
          </Button>
        )}
      </div>
      {showCode && item.code && <CodeBlock code={item.code} className="mx-1 mb-1" />}
    </GlowCard>
  );
}

/** Usos concretos, cada uno en su tarjeta pequeña (como «Con icono» de Botón). `wide` para piezas grandes. */
export function CasesGrid({ items, wide = false }: { items: DocVisualItem[]; wide?: boolean }) {
  return (
    <div className={cn("grid grid-flow-row-dense gap-3", wide ? "xl:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3")}>
      {items.map((item) => (
        <CaseCard key={item.id} item={item} wide={wide} />
      ))}
    </div>
  );
}

/* ── Pruébalo ──────────────────────────────────────────────────────────────────────────── */

type Values = Record<string, ControlValue>;

/** La barra del pie: el código cerrado hasta que se pide, para que lo primero sea la pieza. */
export function CodeDrawerRow({ code }: { code: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <div className="flex items-center justify-between gap-3 border-t border-border/60 px-4 py-2">
        <Button type="button" variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <ThemaIcon name="code" />
          {open ? "Ocultar código" : "Ver código"}
        </Button>
        {!open && <CopyButton text={code} />}
      </div>
      {open && <CodeBlock code={code} className="rounded-none border-0 border-t border-border/60" />}
    </>
  );
}

/** Los controles mueven la pieza y el código se escribe solo debajo. `compact` lo deja cerrado: es lo primero de la ficha. */
export function PlaygroundCard({ playground, compact = false }: { playground: DocPlayground; compact?: boolean }) {
  const [values, setValues] = React.useState<Values>(() => defaultValues(playground.controls));
  const typed = values as Parameters<typeof playground.render>[0];
  // Una tabla o una gráfica piden todo el ancho: los controles bajan en vez de quitárselo.
  const isWide = playground.layout === "stretch";
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-card">
      <div className={cn("grid", !isWide && "xl:grid-cols-[minmax(0,1fr)_260px]")}>
        <VisualStage className={cn("min-h-[280px] rounded-none border-0 border-b border-border/60", !isWide && "xl:border-b-0 xl:border-r")}>
          {/* En pantalla chica, la pieza ancha no pasa del marco: centrada, se cortaba por la izquierda. */}
          <div className={cn("flex w-full min-w-0 justify-center", isWide && "max-lg:[&>*]:max-w-full")}>{playground.render(typed)}</div>
        </VisualStage>
        <div className="space-y-4 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Controles</p>
          <Knobs className={isWide ? "grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3" : undefined} controls={playground.controls} values={values} onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))} />
        </div>
      </div>
      {compact ? <CodeDrawerRow code={playground.code(typed)} /> : <CodeBlock code={playground.code(typed)} className="rounded-none border-0 border-t border-border/60" />}
    </div>
  );
}

/** La pieza funcionando, para la ficha que no tiene controles: su primer ejemplo. */
export function ExampleHero({ example }: { example: DocExample }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-card">
      <VisualStage className="min-h-[280px] rounded-none border-0">
        <div className="flex w-full min-w-0 justify-center">{example.render()}</div>
      </VisualStage>
      <CodeDrawerRow code={example.code} />
    </div>
  );
}

/* ── Con datos reales ──────────────────────────────────────────────────────────────────── */

/** Una receta: la pieza guardando de verdad, en qué fijarse y el código a la vista. */
export function RecipeCard({ recipe }: { recipe: DocRecipe }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-card">
      <VisualStage className="min-h-[220px] rounded-none border-0">
        <div className={cn("flex w-full min-w-0 justify-center", recipe.layout === "stretch" && "[&>*]:w-full")}>{recipe.render()}</div>
      </VisualStage>
      <div className="space-y-3 border-t border-border/60 p-5">
        <h3 className="text-base font-semibold text-text-primary">{recipe.title}</h3>
        {recipe.description && <p className="text-sm text-text-secondary"><RuleText text={recipe.description} /></p>}
        <ul className="space-y-1.5">
          {recipe.points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-sm text-text-secondary">
              <ThemaIcon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span><RuleText text={point} /></span>
            </li>
          ))}
        </ul>
      </div>
      <CodeBlock code={recipe.code} className="rounded-none border-0 border-t border-border/60" />
    </div>
  );
}

/* ── Importar ──────────────────────────────────────────────────────────────────────────── */

/** La línea de import lista para copiar y el archivo donde vive. */
export function ImportCard({ entry }: { entry: DocEntry }) {
  return (
    <GlowCard className="flex flex-col gap-4 p-5">
      <CodeBlock code={entry.importPath} />
      {entry.sourcePath && (
        <p className="flex items-center gap-2 text-sm text-text-muted">
          <ThemaIcon name="file" className="size-4" />
          <code className="font-mono text-xs">{entry.sourcePath}</code>
        </p>
      )}
    </GlowCard>
  );
}

/* ── Historial ─────────────────────────────────────────────────────────────────────────── */

export function HistoryList({ items }: { items: NonNullable<DocVisual["history"]> }) {
  return (
    <ol className="relative space-y-6 pl-8 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-border">
      {items.map((item, index) => (
        <li key={`${item.date}-${item.title}`} className="dos-rise relative" style={{ "--i": index } as React.CSSProperties}>
          <span className={cn("absolute -left-8 top-1 flex size-6 items-center justify-center rounded-full border-2 border-background", index === 0 ? "bg-primary" : "bg-surface-muted")}>
            {index === 0 && <span className="size-2 animate-ping rounded-full bg-primary-foreground motion-reduce:animate-none" />}
          </span>
          <p className="font-mono text-xs text-text-muted">{item.date}</p>
          <p className="mt-0.5 font-semibold text-text-primary"><RuleText text={item.title} /></p>
          <p className="mt-1 max-w-xl text-sm text-text-secondary"><RuleText text={item.body} /></p>
          {item.breaking && <p className="mt-1 max-w-xl text-sm text-text-primary"><span className="font-medium">Rompe. Qué hacer: </span><RuleText text={item.breaking} /></p>}
        </li>
      ))}
    </ol>
  );
}

/* ── Más reglas ────────────────────────────────────────────────────────────────────────── */

const RULE_TONES = {
  do: { label: "Haz", icon: "check", text: "text-success-text", chip: "bg-success text-success-foreground", wash: "from-success/10", bar: "bg-success" },
  dont: { label: "Evita", icon: "close", text: "text-destructive-text", chip: "bg-destructive text-destructive-foreground", wash: "from-destructive/10", bar: "bg-destructive" },
} as const;

function RuleColumn({ items, tone }: { items: string[]; tone: keyof typeof RULE_TONES }) {
  const look = RULE_TONES[tone];
  return (
    <div className="flex min-w-0 flex-col">
      <p className={cn("flex items-center gap-2.5 bg-gradient-to-b to-transparent px-5 pb-3 pt-4 text-sm font-bold", look.wash, look.text)}>
        <span className={cn("flex size-6 items-center justify-center rounded-full", look.chip)}>
          <ThemaIcon name={look.icon} className="size-3.5" />
        </span>
        {look.label}
        <span className="ml-auto font-mono text-xs font-medium text-text-muted">{items.length}</span>
      </p>
      <ol className="flex flex-col">
        {items.map((item, index) => (
          <li
            key={item}
            className="dos-rise group/rule relative flex gap-4 border-t border-border/50 px-5 py-4 transition-colors duration-200 hover:bg-muted/40"
            style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
          >
            {/* La marca de color entra al pasar por encima: señala la regla que se está leyendo. */}
            <span aria-hidden className={cn("absolute inset-y-3 left-0 w-0.5 origin-center scale-y-0 rounded-full transition-transform duration-300 ease-out-expo group-hover/rule:scale-y-100 motion-reduce:transition-none", look.bar)} />
            <span className="pt-0.5 font-mono text-xs text-text-muted">{String(index + 1).padStart(2, "0")}</span>
            <p className="text-[15px] leading-relaxed text-text-primary">
              <RuleText text={item} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Haz y evita en un solo panel partido en dos: filas numeradas, sin cajas dentro de la caja. */
export function Guidelines({ does, donts }: { does: string[]; donts: string[] }) {
  return (
    <GlowCard className={cn("grid overflow-hidden", does.length && donts.length && "md:grid-cols-2 md:divide-x md:divide-border/50")}>
      {does.length > 0 && <RuleColumn items={does} tone="do" />}
      {donts.length > 0 && <RuleColumn items={donts} tone="dont" />}
    </GlowCard>
  );
}

