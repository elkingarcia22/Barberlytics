import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Kbd } from "@/components/ui/kbd";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { cn } from "@/lib/utils";
import { useTheme } from "@/themes";
import { GlowCard } from "./DosBits";

/**
 * La accesibilidad de la ficha Botón: el contraste de cada variante medido en vivo sobre el botón
 * de verdad (con el tema activo y el vidrio debajo), el teclado y la lista de antes de entregar.
 */

type Variant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";

export interface A11yVariant {
  variant: Variant;
  name: string;
  label: string;
}

/* ── Medir ─────────────────────────────────────────────────────────────────────────────── */

type Rgba = [number, number, number, number];

let scratchCtx: CanvasRenderingContext2D | null = null;

/** Cualquier color CSS a [r, g, b, a] de 0 a 1, normalizado por el lienzo. */
function rgbaOf(color: string): Rgba {
  if (!scratchCtx) scratchCtx = document.createElement("canvas").getContext("2d");
  if (!scratchCtx) return [0, 0, 0, 0];
  scratchCtx.fillStyle = "rgba(0, 0, 0, 0)";
  scratchCtx.fillStyle = color;
  const value = String(scratchCtx.fillStyle);
  if (value.startsWith("#")) {
    const n = parseInt(value.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
  }
  const srgb = value.match(/^color\(srgb ([^)]+)\)/);
  if (srgb) {
    const [rgb, alpha] = srgb[1].split("/");
    const [r, g, b] = rgb.trim().split(/\s+/).map(Number);
    return [r, g, b, alpha ? Number(alpha) : 1];
  }
  const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255, parts[3] ?? 1];
}

const over = (top: Rgba, bottom: [number, number, number]): [number, number, number] => [
  top[0] * top[3] + bottom[0] * (1 - top[3]),
  top[1] * top[3] + bottom[1] * (1 - top[3]),
  top[2] * top[3] + bottom[2] * (1 - top[3]),
];

/** El fondo que de verdad queda detrás del texto: el del botón sumado al de lo que lo contiene, capa a capa. */
function backgroundBehind(node: Element): [number, number, number] {
  const layers: Rgba[] = [];
  let current: Element | null = node;
  while (current) {
    const layer = rgbaOf(getComputedStyle(current).backgroundColor);
    if (layer[3] > 0) layers.push(layer);
    if (layer[3] >= 0.999) break;
    current = current.parentElement;
  }
  const base = layers.at(-1)?.[3] === 1 ? layers.pop()! : rgbaOf(getComputedStyle(document.body).backgroundColor);
  let color: [number, number, number] = [base[0], base[1], base[2]];
  for (const layer of layers.reverse()) color = over(layer, color);
  return color;
}

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

interface Measure {
  ratio: number;
  text: string;
  bg: string;
}

const hex = ([r, g, b]: [number, number, number]) => `#${[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`;

function measure(node: HTMLElement): Measure {
  const bg = backgroundBehind(node);
  const text = over(rgbaOf(getComputedStyle(node).color), bg);
  const [light, dark] = [luminance(text), luminance(bg)].sort((a, b) => b - a);
  return { ratio: (light + 0.05) / (dark + 0.05), text: hex(text), bg: hex(bg) };
}

/** Los niveles de WCAG para texto normal (el de un botón), y el de texto grande como aviso. */
function levelOf(ratio: number): { label: string; tone: "success" | "warning" | "destructive" } {
  if (ratio >= 7) return { label: "AAA", tone: "success" };
  if (ratio >= 4.5) return { label: "AA", tone: "success" };
  if (ratio >= 3) return { label: "Solo grande", tone: "warning" };
  return { label: "No pasa", tone: "destructive" };
}

const TONE_CLASSES = {
  success: { chip: "bg-success/15 text-success", bar: "bg-success" },
  warning: { chip: "bg-warning/15 text-warning", bar: "bg-warning" },
  destructive: { chip: "bg-destructive/15 text-destructive", bar: "bg-destructive" },
} as const;

/** El tope de la escala de la barra: más allá de 12:1 todo se lee igual de bien. */
const SCALE_MAX = 12;
const COUNT_MS = 600;

/** El número sube hasta su valor al cambiar de variante: se nota que es una medida, no un texto. */
function useCountUp(target: number): number {
  const [value, setValue] = React.useState(target);
  const from = React.useRef(target);
  React.useEffect(() => {
    // Con «reducir movimiento» llega de una vez, en el primer fotograma.
    const duration = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : COUNT_MS;
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(origin + (target - origin) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
      else from.current = target;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

/* ── Contraste por variante ────────────────────────────────────────────────────────────── */

export function ContrastByVariant({ variants }: { variants: readonly A11yVariant[] }) {
  const { tokens, resolvedMode } = useTheme();
  const samples = React.useRef<Partial<Record<Variant, HTMLButtonElement | null>>>({});
  const [measures, setMeasures] = React.useState<Partial<Record<Variant, Measure>>>({});
  const [selected, setSelected] = React.useState<Variant>(variants[0]?.variant ?? "default");

  React.useEffect(() => {
    // Un fotograma después del cambio de tema, cuando los colores nuevos ya están pintados.
    const id = requestAnimationFrame(() => {
      const next: Partial<Record<Variant, Measure>> = {};
      for (const item of variants) {
        const node = samples.current[item.variant];
        if (node) next[item.variant] = measure(node);
      }
      setMeasures(next);
    });
    return () => cancelAnimationFrame(id);
  }, [variants, tokens, resolvedMode]);

  const current = variants.find((item) => item.variant === selected) ?? variants[0];
  const result = measures[selected];
  const ratio = useCountUp(result?.ratio ?? 0);
  const level = levelOf(result?.ratio ?? 0);
  const passing = variants.filter((item) => (measures[item.variant]?.ratio ?? 0) >= 4.5).length;

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 border-b border-border/60 p-6 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text-primary">{current?.name}</p>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", TONE_CLASSES[level.tone].chip)}>{level.label}</span>
        </div>
        <div className="flex items-end gap-3">
          <span className="font-heading text-7xl font-bold leading-none tabular-nums tracking-tight text-text-primary">{ratio.toFixed(1)}</span>
          <span className="pb-1.5 text-sm text-text-muted">: 1</span>
        </div>
        {/* La escala con sus dos umbrales a la vista: AA en 4,5 y AAA en 7. */}
        <div className="relative pt-5">
          <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
            <div
              className={cn("h-full rounded-full transition-[width] duration-700 ease-out-expo motion-reduce:transition-none", TONE_CLASSES[level.tone].bar)}
              style={{ width: `${Math.min(100, ((result?.ratio ?? 0) / SCALE_MAX) * 100)}%` }}
            />
          </div>
          {[
            { at: 4.5, label: "AA" },
            { at: 7, label: "AAA" },
          ].map((mark) => (
            <span key={mark.label} aria-hidden className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${(mark.at / SCALE_MAX) * 100}%` }}>
              <span className="text-[10px] font-semibold text-text-muted">{mark.label}</span>
              <span className="mt-0.5 h-4 w-px bg-text-muted/60" />
            </span>
          ))}
        </div>
        {result && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: result.text }} />
              Texto <span className="font-mono text-text-secondary">{result.text}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: result.bg }} />
              Fondo <span className="font-mono text-text-secondary">{result.bg}</span>
            </span>
          </div>
        )}
        <p className="mt-auto text-xs text-text-muted">Medido en vivo sobre el botón de verdad, con el tema y el vidrio de esta página. Cambia el tema y vuelve a medir.</p>
      </div>

      <div className="flex flex-col gap-1 p-3">
        <p className="px-3 pb-2 pt-3 text-xs font-medium text-text-muted">
          {passing} de {variants.length} variantes pasan AA
        </p>
        {variants.map((item) => {
          const value = measures[item.variant]?.ratio ?? 0;
          const itemLevel = levelOf(value);
          const active = item.variant === selected;
          return (
            <button
              key={item.variant}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(item.variant)}
              onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(item.variant)}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-card shadow-card" : "hover:bg-muted"
              )}
            >
              {/* La muestra es el botón real que se mide; no se enfoca ni se pulsa. */}
              <span inert className="flex w-24 shrink-0 justify-center">
                <Button
                  ref={(node) => {
                    samples.current[item.variant] = node;
                  }}
                  tabIndex={-1}
                  size="sm"
                  variant={item.variant}
                >
                  {item.label}
                </Button>
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-text-primary">{item.name}</span>
                <span className="text-xs tabular-nums text-text-muted">{value ? `${value.toFixed(1)} : 1` : "Midiendo…"}</span>
              </span>
              <span className={cn("shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold", TONE_CLASSES[itemLevel.tone].chip)}>{itemLevel.label}</span>
            </button>
          );
        })}
      </div>
    </GlowCard>
  );
}

/* ── Teclado ───────────────────────────────────────────────────────────────────────────── */

const KEYS = [
  { id: "Tab", label: "Tab", does: "mueve el foco" },
  { id: "Enter", label: "Enter", does: "activa" },
  { id: " ", label: "Espacio", does: "también activa" },
] as const;

const KEY_FLASH_MS = 350;

export function KeyboardDemo() {
  const [last, setLast] = React.useState("Pulsa Tab para entrar en la fila");
  const [pressed, setPressed] = React.useState<string | null>(null);
  const [focused, setFocused] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!pressed) return;
    const id = window.setTimeout(() => setPressed(null), KEY_FLASH_MS);
    return () => window.clearTimeout(id);
  }, [pressed]);

  return (
    <GlowCard
      className="grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center"
      onKeyDown={(event) => KEYS.some((key) => key.id === event.key) && setPressed(event.key)}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-text-primary">Con el teclado</p>
        <ul className="flex flex-col gap-2.5">
          {KEYS.map((key) => (
            <li key={key.id} className="flex items-center gap-3 text-sm text-text-secondary">
              <Kbd className={cn("min-w-16 justify-center transition-all duration-150", pressed === key.id && "scale-110 border-primary bg-primary text-primary-foreground")}>{key.label}</Kbd>
              {key.does}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-border p-5">
          {["Cancelar", "Reagendar", "Confirmar"].map((label, index) => (
            <Button
              key={label}
              variant={index === 2 ? "default" : "outline"}
              onFocus={() => {
                setFocused(label);
                setLast(`Foco en «${label}»: ahora Enter o Espacio`);
              }}
              onBlur={() => setFocused(null)}
              onClick={() => setLast(`Activaste «${label}»`)}
            >
              {label}
            </Button>
          ))}
        </div>
        <p aria-live="polite" className="flex items-center gap-2 font-mono text-xs text-primary">
          <span className={cn("size-1.5 rounded-full bg-primary", focused ? "animate-pulse" : "opacity-40")} />
          {last}
        </p>
      </div>
    </GlowCard>
  );
}

/* ── Antes de entregar ─────────────────────────────────────────────────────────────────── */

const CHECKS = [
  { id: "tag", title: "Es un botón de verdad", detail: "Un <button>; si navega, <a> con asChild.", code: "<Button asChild><a href=…>" },
  { id: "icon", title: "Solo icono, con nombre", detail: "aria-label con la acción, no con el dibujo.", code: 'aria-label="Eliminar cita"' },
  { id: "focus", title: "El foco se ve", detail: "El anillo de foco nunca se quita.", code: "focus-visible:ring-2" },
  { id: "loading", title: "Cargando dice qué hace", detail: "Se deshabilita y cambia el texto.", code: "«Guardando…»" },
  { id: "disabled", title: "Deshabilitado con motivo", detail: "Di por qué al lado o en un tooltip.", code: "<Tooltip>…</Tooltip>" },
  { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "Mídelo arriba con el tema del producto.", code: "AA · texto normal" },
] as const;

export function A11yChecklist() {
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const total = CHECKS.length;
  const count = done.size;
  const ready = count === total;

  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <GlowCard className={cn("flex flex-wrap items-center gap-4 p-5 transition-colors", ready && "border-success/40")}>
        <ProgressRing value={count} max={total} size="lg" color={ready ? "success" : "primary"} aria-label={`${count} de ${total} revisados`}>
          {ready ? <ThemaIcon name="check" className="size-5 text-success" /> : <span className="text-sm font-bold tabular-nums text-text-primary">{count}</span>}
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-text-primary">{ready ? "Listo para entregar" : `Te faltan ${total - count} de ${total}`}</p>
          <p className="text-sm text-text-muted">{ready ? "El botón se lee, se entiende y se usa sin ratón." : "Repasa cada punto en la pantalla que vas a entregar y márcalo."}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setDone(ready ? new Set() : new Set(CHECKS.map((check) => check.id)))}>
          {ready ? "Empezar de nuevo" : "Marcar todo"}
        </Button>
      </GlowCard>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {CHECKS.map((check, index) => {
          const checked = done.has(check.id);
          const inputId = `a11y-check-${check.id}`;
          return (
            <li key={check.id} className="dos-rise" style={{ "--i": index } as React.CSSProperties}>
              <label
                htmlFor={inputId}
                className={cn(
                  "flex h-full cursor-pointer flex-col gap-3 rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                  checked ? "border-success/40 bg-success/5" : "border-border/60 bg-card/70 hover:border-border"
                )}
              >
                <span className="flex items-start gap-3">
                  <Checkbox id={inputId} checked={checked} onCheckedChange={() => toggle(check.id)} className="mt-0.5" />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className={cn("text-sm font-semibold transition-colors", checked ? "text-success" : "text-text-primary")}>{check.title}</span>
                    <span className="text-sm text-text-secondary">{check.detail}</span>
                  </span>
                </span>
                <code className="mt-auto self-start rounded-lg bg-muted px-2 py-1 font-mono text-[11px] text-text-secondary">{check.code}</code>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
