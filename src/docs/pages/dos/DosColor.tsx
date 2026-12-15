import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { GlowCard } from "./DosBits";
import { toRgb } from "./useThemePalette";

/* ── Lectura de tokens ─────────────────────────────────────────────────────────────────── */

/** Los valores resueltos de un puñado de variables, releídos cuando cambia el tema. */
function useTokens(names: readonly string[]): Record<string, string> {
  const { tokens, resolvedMode } = useTheme();
  const [values, setValues] = React.useState<Record<string, string>>({});
  const key = names.join(",");
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      const css = getComputedStyle(document.documentElement);
      setValues(Object.fromEntries(key.split(",").map((name) => [name, css.getPropertyValue(name).trim()])));
    });
    return () => cancelAnimationFrame(id);
  }, [key, tokens, resolvedMode]);
  return values;
}

function luminance(color: string): number {
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const [r, g, b] = toRgb(color);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  if (!a || !b) return 0;
  const [x, y] = [luminance(a), luminance(b)];
  const [light, dark] = x > y ? [x, y] : [y, x];
  return (light + 0.05) / (dark + 0.05);
}

const toHex = (color: string) => {
  if (!color) return "—";
  const [r, g, b] = toRgb(color);
  return `#${[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
};

function useCopy(): [string | null, (text: string) => void] {
  const [copied, setCopied] = React.useState<string | null>(null);
  const copy = React.useCallback((text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(text);
      window.setTimeout(() => setCopied(null), 1400);
    });
  }, []);
  return [copied, copy];
}

/* ── Colores · Marca ───────────────────────────────────────────────────────────────────── */

const BRAND_VARS = ["--color-brand", "--color-brand-hover", "--color-brand-pressed", "--color-brand-gradient-from", "--color-brand-gradient-via", "--color-brand-gradient-to"] as const;

function BrandBlock() {
  const values = useTokens(BRAND_VARS);
  const { preset, setPreset } = useTheme();
  const [copied, copy] = useCopy();
  const brand = values["--color-brand"];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        {/* El bloque grande: se vuelve a desplegar cada vez que cambia el tema. */}
        <button
          key={preset.id}
          type="button"
          onClick={() => copy(toHex(brand))}
          className="dos-spill group/brand relative flex min-h-[260px] flex-col justify-between rounded-3xl bg-primary p-6 text-left text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">{copied === toHex(brand) ? "Copiado" : toHex(brand)}</span>
          <span className="flex items-end justify-between">
            <span>
              <span className="block text-sm font-semibold">Primario</span>
              <span className="block font-mono text-xs opacity-75">bg-primary · --color-brand</span>
            </span>
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/15 transition-transform group-hover/brand:scale-110">
              <ThemaIcon name="copy" className="size-4" />
            </span>
          </span>
        </button>
        {[
          { name: "--color-brand-hover", label: "Encima", cls: "bg-brand-hover" },
          { name: "--color-brand-pressed", label: "Presionado", cls: "bg-brand-pressed" },
        ].map((item, i) => (
          <button
            key={`${preset.id}-${item.name}`}
            type="button"
            onClick={() => copy(toHex(values[item.name]))}
            className={cn("dos-spill flex min-h-[260px] flex-col justify-end rounded-3xl p-5 text-left text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", item.cls)}
            style={{ "--i": i + 1 } as React.CSSProperties}
          >
            <span className="font-mono text-lg font-bold">{copied === toHex(values[item.name]) ? "Copiado" : toHex(values[item.name])}</span>
            <span className="text-sm font-semibold">{item.label}</span>
            <span className="font-mono text-[11px] opacity-75">{item.cls}</span>
          </button>
        ))}
      </div>

      {/* El gradiente de marca: tres paradas que se pueden copiar. */}
      <div className="overflow-hidden rounded-3xl border border-border/60">
        <div key={preset.id} className="dos-spill h-20 bg-brand-gradient" />
        <div className="grid grid-cols-3 divide-x divide-border/60 bg-surface">
          {(["--color-brand-gradient-from", "--color-brand-gradient-via", "--color-brand-gradient-to"] as const).map((name, i) => (
            <button key={name} type="button" onClick={() => copy(toHex(values[name]))} className="flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted">
              <span className="size-6 shrink-0 rounded-full border border-border/60" style={{ background: `var(${name})` }} />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-text-primary">{["Desde", "Medio", "Hasta"][i]}</span>
                <span className="block truncate font-mono text-[11px] text-text-muted">{copied === toHex(values[name]) ? "Copiado" : toHex(values[name])}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-surface/70 p-3">
        <span className="px-2 text-sm text-text-secondary">Prueba otro tema:</span>
        {THEME_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            title={item.name}
            aria-label={`Aplicar ${item.name}`}
            aria-pressed={item.id === preset.id}
            onClick={() => setPreset(item.id)}
            className={cn("rounded-full p-0.5 ring-2 transition-transform hover:scale-110", item.id === preset.id ? "ring-primary" : "ring-transparent")}
          >
            <ThemeSwatch preset={item} className="size-7" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Colores · Superficies ─────────────────────────────────────────────────────────────── */

const SURFACES = [
  { cls: "bg-background", name: "Fondo de app", token: "--color-bg-app", note: "La pantalla base." },
  { cls: "bg-surface", name: "Superficie", token: "--color-surface", note: "Tarjetas y paneles." },
  { cls: "bg-surface-muted", name: "Muted", token: "--color-surface-muted", note: "Bloques de apoyo." },
  { cls: "bg-surface-subtle", name: "Subtle", token: "--color-surface-subtle", note: "Zonas hundidas, código." },
] as const;

function SurfaceStack() {
  const [hover, setHover] = React.useState<number | null>(null);
  const values = useTokens(SURFACES.map((item) => item.token));
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
      {/* Las capas apiladas en perspectiva: de la más honda a la que está más cerca. */}
      <div className="relative h-[320px] [perspective:1200px]">
        {SURFACES.map((item, i) => (
          <div
            key={item.cls}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            className={cn("absolute inset-x-[6%] h-[150px] rounded-3xl border border-border/70 shadow-premium transition-all duration-500 ease-out-expo", item.cls)}
            style={{
              top: 20 + i * 44,
              transform: `rotateX(52deg) rotateZ(-8deg) translateZ(${hover === i ? 40 : 0}px)`,
              opacity: hover === null || hover === i ? 1 : 0.55,
            }}
          >
            <span className="absolute left-5 top-4 text-sm font-semibold text-text-primary">{item.name}</span>
            <span className="absolute right-5 top-4 font-mono text-xs text-text-muted">{toHex(values[item.token])}</span>
          </div>
        ))}
      </div>
      <ul className="space-y-2">
        {SURFACES.map((item, i) => (
          <li
            key={item.cls}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            className={cn("flex items-center gap-4 rounded-2xl border p-3 transition-all", hover === i ? "border-primary/60 bg-surface" : "border-transparent")}
          >
            <span className={cn("size-10 shrink-0 rounded-xl border border-border/70", item.cls)} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-text-primary">{item.name}</span>
              <span className="block text-xs text-text-muted">{item.note}</span>
            </span>
            <code className="shrink-0 font-mono text-[11px] text-text-secondary">{item.cls}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Colores · Texto ───────────────────────────────────────────────────────────────────── */

const TEXTS = [
  { cls: "text-text-primary", token: "--color-text-primary", name: "Primario", sample: "Corte clásico" },
  { cls: "text-text-secondary", token: "--color-text-secondary", name: "Secundario", sample: "45 min · con Daniela" },
  { cls: "text-text-muted", token: "--color-text-muted", name: "Muted", sample: "Última visita hace 3 semanas" },
] as const;

function TextRamp() {
  const values = useTokens([...TEXTS.map((item) => item.token), "--color-surface"]);
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {TEXTS.map((item, i) => {
        const ratio = contrast(values[item.token], values["--color-surface"]);
        const level = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "Grande" : "No";
        return (
          <GlowCard key={item.cls} className="dos-rise flex flex-col justify-between gap-6 p-6" style={{ "--i": i } as React.CSSProperties}>
            <p className={cn("font-heading text-3xl font-bold leading-tight tracking-tight", item.cls)}>{item.sample}</p>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                <p className="font-mono text-[11px] text-text-muted">{item.cls}</p>
              </div>
              <div className="text-right">
                <p className="font-heading text-2xl font-bold tabular-nums text-text-primary">{ratio.toFixed(1)}</p>
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", level === "No" ? "bg-destructive/15 text-destructive" : level === "Grande" ? "bg-warning/15 text-warning" : "bg-success/15 text-success")}>{level}</span>
              </div>
            </div>
          </GlowCard>
        );
      })}
    </div>
  );
}

/* ── Colores · Estado ──────────────────────────────────────────────────────────────────── */

const STATUS = [
  { key: "success", name: "Positivo", token: "--color-positive", icon: "success", text: "Cita confirmada", bg: "bg-success/10", fg: "text-success", dot: "bg-success" },
  { key: "destructive", name: "Negativo", token: "--color-negative", icon: "error", text: "No asistió", bg: "bg-destructive/10", fg: "text-destructive", dot: "bg-destructive" },
  { key: "warning", name: "Atención", token: "--color-warning", icon: "warning", text: "Llega tarde", bg: "bg-warning/10", fg: "text-warning", dot: "bg-warning" },
  { key: "info", name: "Información", token: "--color-info", icon: "info", text: "Primera visita", bg: "bg-info/10", fg: "text-info", dot: "bg-info" },
] as const;

function StatusSet() {
  const values = useTokens(STATUS.map((item) => item.token));
  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    const timer = window.setInterval(() => setActive((value) => (value + 1) % STATUS.length), 2200);
    return () => window.clearInterval(timer);
  }, []);
  const current = STATUS[active];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid grid-cols-2 gap-3">
        {STATUS.map((item, i) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActive(i)}
            className={cn("flex flex-col justify-between gap-6 rounded-3xl border p-5 text-left transition-all duration-300", active === i ? "border-transparent shadow-premium" : "border-border/60 bg-surface/60", active === i && item.bg)}
          >
            <span className={cn("flex size-10 items-center justify-center rounded-2xl", item.bg, item.fg)}>
              <ThemaIcon name={item.icon} className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-text-primary">{item.name}</span>
              <span className="block font-mono text-[11px] text-text-muted">{toHex(values[item.token])}</span>
            </span>
          </button>
        ))}
      </div>
      {/* El estado en su sitio: una fila de agenda que cambia de estado sola. */}
      <div className="flex items-center justify-center rounded-3xl border border-border/60 bg-surface-subtle/70 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-6 [background-size:18px_18px]">
        <div key={current.key} className="dos-rise w-full max-w-sm space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
            <span className={cn("h-10 w-1 rounded-full", current.dot)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-text-primary">10:30 · Juan Pablo Ríos</p>
              <p className="text-xs text-text-muted">Corte + barba · con Mateo</p>
            </div>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", current.bg, current.fg)}>
              <span className={cn("size-1.5 rounded-full", current.dot)} />
              {current.text}
            </span>
          </div>
          <div className={cn("flex items-center gap-2 rounded-2xl px-4 py-3 text-sm", current.bg, current.fg)}>
            <ThemaIcon name={current.icon} className="size-4" />
            <span className="font-medium">{current.text}</span>
            <span className="text-text-secondary">· se avisó al barbero</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Colores · IA ──────────────────────────────────────────────────────────────────────── */

function AiBlock() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-ai-border bg-ai-bg p-8">
      <div aria-hidden className="ai-mesh-agent absolute inset-0 opacity-70" />
      <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="font-heading text-4xl font-bold tracking-tight text-ai-gradient">Lo que hace la IA, se ve.</p>
          <p className="mt-2 max-w-md text-sm text-text-secondary">Un gradiente propio, separado de la marca: así nadie confunde una sugerencia con una acción suya.</p>
        </div>
        <div className="relative size-32">
          <span className="absolute inset-0 animate-[spin_6s_linear_infinite] rounded-full bg-[conic-gradient(var(--color-ai-gradient-start),var(--color-ai-gradient-end),var(--color-ai-gradient-start))] blur-md motion-reduce:animate-none" />
          <span className="absolute inset-2 flex items-center justify-center rounded-full bg-surface">
            <ThemaIcon name="sparkles" className="size-8 text-primary" />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── En acción · inspector ─────────────────────────────────────────────────────────────── */

const INSPECT = [
  { id: "primary", label: "bg-primary", note: "La acción principal" },
  { id: "surface", label: "bg-surface", note: "La tarjeta" },
  { id: "subtle", label: "bg-surface-subtle", note: "La zona hundida" },
  { id: "muted", label: "text-text-muted", note: "Lo secundario" },
  { id: "success", label: "text-success", note: "El estado" },
  { id: "border", label: "border-border", note: "Los bordes" },
] as const;

type InspectId = (typeof INSPECT)[number]["id"];

function Inspector() {
  const [focus, setFocus] = React.useState<InspectId | null>(null);
  const mark = (id: InspectId) => cn("transition-all duration-300", focus && (focus === id ? "relative z-[1] outline outline-2 outline-offset-4 outline-primary" : "opacity-40"));
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex items-center justify-center rounded-3xl border border-border/60 bg-background p-8">
        <div className={cn("w-full max-w-md rounded-3xl border border-border bg-surface shadow-premium", mark("surface"), focus === "border" && "outline outline-2 outline-offset-4 outline-primary")}>
          <div className="flex items-center gap-3 p-5">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <ThemaIcon name="barberChair" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-text-primary">Corte + barba</p>
              <p className={cn("text-sm text-text-muted", mark("muted"))}>Hoy · 10:30 · Silla 2</p>
            </div>
            <span className={cn("rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success", mark("success"))}>Confirmada</span>
          </div>
          <div className={cn("mx-5 rounded-2xl bg-surface-subtle p-4", mark("subtle"))}>
            <p className="text-xs text-text-muted">Nota del barbero</p>
            <p className="mt-1 text-sm text-text-secondary">Degradado bajo, dejar volumen arriba.</p>
          </div>
          <div className="flex justify-end gap-2 p-5">
            <Button variant="outline" tabIndex={-1}>Reagendar</Button>
            <Button tabIndex={-1} className={mark("primary")}>Cobrar</Button>
          </div>
        </div>
      </div>
      <ul className="grid content-center gap-1.5">
        {INSPECT.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onPointerEnter={() => setFocus(item.id)}
              onPointerLeave={() => setFocus(null)}
              onFocus={() => setFocus(item.id)}
              onBlur={() => setFocus(null)}
              className={cn("flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all", focus === item.id ? "border-primary/60 bg-primary/10" : "border-border/60 bg-surface/60")}
            >
              <code className="font-mono text-xs text-text-primary">{item.label}</code>
              <span className="text-xs text-text-muted">{item.note}</span>
            </button>
          </li>
        ))}
        <li className="px-2 pt-2 text-xs text-text-muted">Pasa por un token y mira dónde vive.</li>
      </ul>
    </div>
  );
}

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const RULES = [
  {
    title: "El color dice algo",
    good: { node: <span className="rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">Pagada</span>, note: "Verde porque está bien." },
    bad: { node: <span className="rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">Corte clásico</span>, note: "Verde porque sí: ya no avisa." },
  },
  {
    title: "Tokens, nunca hex",
    good: { node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">bg-primary</code>, note: "Cambia con el tema y el modo." },
    bad: { node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">bg-[#0C5BEF]</code>, note: "Queda azul en el tema Oro." },
  },
  {
    title: "Una sola tinta de marca por bloque",
    good: { node: <div className="flex gap-2"><Button tabIndex={-1}>Guardar</Button><Button variant="outline" tabIndex={-1}>Cancelar</Button></div>, note: "El primario manda en un solo sitio." },
    bad: { node: <div className="flex gap-2 rounded-xl bg-primary/20 p-2"><Button tabIndex={-1}>Guardar</Button><span className="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground">Nuevo</span></div>, note: "Todo es primario: nada destaca." },
  },
];

function DoDont() {
  return (
    <div className="space-y-6">
      {RULES.map((rule) => (
        <div key={rule.title} className="space-y-3">
          <p className="text-sm font-semibold text-text-primary">{rule.title}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {(["good", "bad"] as const).map((kind) => (
              <div key={kind} className={cn("overflow-hidden rounded-3xl border", kind === "good" ? "border-success/40" : "border-destructive/40")}>
                <div inert className={cn("flex min-h-[120px] items-center justify-center p-6", kind === "good" ? "bg-success/5" : "bg-destructive/5")}>
                  {rule[kind].node}
                </div>
                <div className={cn("flex items-center gap-2 px-4 py-3 text-sm", kind === "good" ? "bg-success/10" : "bg-destructive/10")}>
                  <span className={cn("flex size-5 items-center justify-center rounded-full text-primary-foreground", kind === "good" ? "bg-success" : "bg-destructive")}>
                    <ThemaIcon name={kind === "good" ? "check" : "close"} className="size-3" />
                  </span>
                  <span className="font-semibold text-text-primary">{kind === "good" ? "Haz" : "Evita"}</span>
                  <span className="text-text-secondary">{rule[kind].note}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Accesibilidad · matriz de contraste ───────────────────────────────────────────────── */

const MATRIX_TEXT = TEXTS;
const MATRIX_BG = SURFACES;

function ContrastMatrix() {
  const values = useTokens([...MATRIX_TEXT.map((item) => item.token), ...MATRIX_BG.map((item) => item.token)]);
  return (
    <div className="overflow-x-auto rounded-3xl border border-border/60">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="bg-surface p-4 text-left text-xs font-semibold text-text-muted">Texto ↓ · Fondo →</th>
            {MATRIX_BG.map((bg) => (
              <th key={bg.cls} className={cn("p-4 text-left text-xs font-semibold text-text-primary", bg.cls)}>
                {bg.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MATRIX_TEXT.map((text) => (
            <tr key={text.cls} className="border-t border-border/60">
              <th className="bg-surface p-4 text-left text-xs font-semibold text-text-primary">{text.name}</th>
              {MATRIX_BG.map((bg) => {
                const ratio = contrast(values[text.token], values[bg.token]);
                const ok = ratio >= 4.5;
                return (
                  <td key={bg.cls} className={cn("p-4", bg.cls)}>
                    <span className={cn("font-heading text-xl font-bold tabular-nums", text.cls)}>{ratio.toFixed(1)}</span>
                    <span className={cn("ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold", ok ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>{ok ? "AA" : "Grande"}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "colores",
    label: "Colores",
    sections: [
      { id: "marca", title: "Marca", lead: "El primario del tema. Se usa para actuar y para marcar lo elegido, no para decorar. Toca una muestra para copiarla.", content: <BrandBlock /> },
      { id: "superficies", title: "Superficies", lead: "Cuatro capas, de la más honda a la más cercana. Pasa por encima para separarlas.", content: <SurfaceStack /> },
      { id: "texto", title: "Texto", lead: "Tres tintas y su contraste real sobre la superficie, medido con el tema activo.", content: <TextRamp /> },
      { id: "estado", title: "Estado", lead: "Cuatro colores que avisan. Cada uno en su sitio: una cita de la agenda.", content: <StatusSet /> },
      { id: "ia", title: "IA", lead: "La gradación de la inteligencia artificial.", content: <AiBlock /> },
    ],
  },
  {
    id: "en-accion",
    label: "En acción",
    sections: [{ id: "inspector", title: "Dónde vive cada token", lead: "Una tarjeta de cita real, desarmada por colores.", content: <Inspector /> }],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", content: <DoDont /> }],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [{ id: "matriz", title: "Matriz de contraste", lead: "Cada texto sobre cada fondo, con el tema que tienes puesto. AA pide 4.5 : 1.", content: <ContrastMatrix /> }],
  },
];

function HeaderPalette() {
  const { preset } = useTheme();
  const swatches = ["bg-primary", "bg-brand-hover", "bg-brand-pressed", "bg-surface", "bg-surface-muted", "bg-success", "bg-warning", "bg-destructive", "bg-info"];
  return (
    <div key={preset.id} className="grid h-[240px] grid-cols-9 gap-1.5 overflow-hidden rounded-3xl border border-border/60 bg-surface p-2">
      {swatches.map((cls, i) => (
        <span
          key={cls}
          className={cn("dos-spill rounded-2xl border border-border/40 transition-all duration-500 hover:-translate-y-2", cls)}
          style={{ "--i": i, marginTop: `${Math.abs(4 - i) * 10}px` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

export function DosColor() {
  const { preset } = useTheme();
  return (
    <DosDocLayout
      eyebrow="Fundamentos · Color"
      title="Color"
      lead="Todos los colores salen del tema: el modo oscuro y un cambio de marca funcionan solos. Los valores se leen en vivo."
      chips={
        <>
          <DosChip icon={<ThemeSwatch preset={preset} className="size-3.5" />}>Tema {preset.name}</DosChip>
          <DosChip>{THEME_PRESETS.length} presets</DosChip>
          <DosChip>Claro y oscuro</DosChip>
        </>
      }
      actions={<CopyAction text="Colores solo con clases del tema: bg-primary, bg-surface, text-text-secondary, border-border, text-success, text-destructive, text-warning. Nunca hex ni paleta cruda de Tailwind." label="Copiar para IA" />}
      aside={<HeaderPalette />}
      groups={GROUPS}
    />
  );
}
