import * as React from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import { useTheme } from "@/themes";
import { GlowCard } from "./DosBits";
import { A11yChecklist, ContrastScale, MeasuredPair, RatioNumber, type A11yCheck } from "./contrastKit";
import { TONE_CLASSES, levelOf, measure, type Measure } from "./contrastMeasure";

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
  const level = levelOf(result?.ratio ?? 0);
  const passing = variants.filter((item) => (measures[item.variant]?.ratio ?? 0) >= 4.5).length;

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 border-b border-border/60 p-6 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text-primary">{current?.name}</p>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", TONE_CLASSES[level.tone].chip)}>{level.label}</span>
        </div>
        <RatioNumber ratio={result?.ratio ?? 0} />
        <ContrastScale ratio={result?.ratio ?? 0} />
        <MeasuredPair measure={result} />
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

const CHECKS: readonly A11yCheck[] = [
  { id: "tag", title: "Es un botón de verdad", detail: "Un <button>; si navega, <a> con asChild.", code: "<Button asChild><a href=…>" },
  { id: "icon", title: "Solo icono, con nombre", detail: "aria-label con la acción, no con el dibujo.", code: 'aria-label="Eliminar cita"' },
  { id: "focus", title: "El foco se ve", detail: "El anillo de foco nunca se quita.", code: "focus-visible:ring-2" },
  { id: "loading", title: "Cargando dice qué hace", detail: "Se deshabilita y cambia el texto.", code: "«Guardando…»" },
  { id: "disabled", title: "Deshabilitado con motivo", detail: "Di por qué al lado o en un tooltip.", code: "<Tooltip>…</Tooltip>" },
  { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "Mídelo arriba con el tema del producto.", code: "AA · texto normal" },
];

export function ButtonChecklist() {
  return <A11yChecklist checks={CHECKS} readyNote="El botón se lee, se entiende y se usa sin ratón." />;
}
