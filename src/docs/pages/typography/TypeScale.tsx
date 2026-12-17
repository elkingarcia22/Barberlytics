import * as React from "react";
import { Heading, Text } from "@/components/typography";
import { SegmentedControl } from "@/components/selection";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { BARE_HEADINGS, HEADING_LEVELS, SIZES, WEIGHTS } from "./typeData";

/* ── Tamaños con regla ─────────────────────────────────────────────────────────────────── */

/** La muestra de la regla se ve ampliada ×2 para que las marcas se lean. */
const ZOOM = 2;

/** Una regla vertical en px reales (dibujada ×2): una marca cada 2 px y un número cada 4. */
function Ruler({ height }: { height: number }) {
  const ticks = Math.max(10, Math.ceil(height / 2) + 2);
  return (
    <div aria-hidden className="relative w-10 shrink-0 border-r border-border/70" style={{ height: ticks * 2 * ZOOM }}>
      {Array.from({ length: ticks + 1 }, (_, i) => (
        <span key={i} className="absolute right-0 flex items-center gap-1" style={{ top: i * 2 * ZOOM, transform: "translateY(-50%)" }}>
          {i % 2 === 0 && <span className="font-mono text-[9px] tabular-nums text-text-muted">{i * 2}</span>}
          <span className={cn("h-px bg-border", i % 2 === 0 ? "w-2.5" : "w-1.5")} />
        </span>
      ))}
    </div>
  );
}

/** La escala entera a la izquierda; el tamaño elegido, medido contra una regla a la derecha. */
export function SizeRuler() {
  const [index, setIndex] = React.useState(4);
  const item = SIZES[index];
  const [lineBox, setLineBox] = React.useState(0);
  // La copia se monta de nuevo con cada tamaño (key) y se mide al engancharse: sin efectos.
  const measure = React.useCallback((node: HTMLParagraphElement | null) => {
    if (node) setLineBox(node.getBoundingClientRect().height);
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <ul className="space-y-0.5" aria-label="Tamaños de la escala">
        {SIZES.map((size, i) => (
          <li key={size.cls}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              className={cn(
                "grid w-full grid-cols-[52px_minmax(0,1fr)_auto] items-baseline gap-3 rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === index ? "bg-primary/10" : "hover:bg-muted"
              )}
            >
              <span className={cn("font-mono text-[11px]", i === index ? "text-primary" : "text-text-muted")}>{size.px} px</span>
              <span className={cn(size.cls, "truncate text-text-primary")}>Recordatorio por SMS</span>
              {size.chrome && <span className="text-[10px] font-medium text-text-muted">marco</span>}
            </button>
          </li>
        ))}
      </ul>

      <GlowCard className="flex flex-col p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <code className="font-mono text-sm font-semibold text-primary">{item.cls}</code>
          <span className="text-xs text-text-muted">{item.use}</span>
        </div>
        <div className="mt-6 flex items-start gap-4 overflow-hidden">
          <Ruler height={lineBox} />
          <div className="relative min-w-0 flex-1">
            {/* La copia sin ampliar es la que se mide; la que se ve va ×2 con transform. */}
            <p key={item.cls} ref={measure} aria-hidden className={cn(item.cls, "invisible absolute left-0 top-0 whitespace-nowrap")}>
              Ag 10:30
            </p>
            <div className="origin-top-left" style={{ transform: `scale(${ZOOM})` }}>
              <p className={cn(item.cls, "relative w-max whitespace-nowrap bg-primary/10 text-text-primary")}>Ag 10:30</p>
            </div>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-text-muted">Ampliado ×2. La franja es la caja de línea: lo que el texto ocupa de verdad.</p>
        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-border/60 pt-4">
          {[
            { label: "Tamaño", value: `${item.px} px` },
            { label: "Caja de línea", value: lineBox ? `${Math.round(lineBox)} px` : "—" },
            { label: "Dónde", value: item.chrome ? "Solo el marco" : "Pantallas" },
          ].map((entry) => (
            <div key={entry.label}>
              <dt className="text-[11px] text-text-muted">{entry.label}</dt>
              <dd className="mt-0.5 text-sm font-semibold tabular-nums text-text-primary">{entry.value}</dd>
            </div>
          ))}
        </dl>
      </GlowCard>
    </div>
  );
}

/* ── Jerarquía ─────────────────────────────────────────────────────────────────────────── */

const LADDER_MODES = [
  { value: "component", label: "<Heading level>" },
  { value: "bare", label: "Etiqueta sola" },
];

/** La escalera de títulos: con el componente (lo que usan las pantallas) o la etiqueta pelada de globals.css. */
export function HeadingLadder() {
  const [mode, setMode] = React.useState("component");
  const [hover, setHover] = React.useState<number | null>(null);

  return (
    <div className="space-y-5">
      <SegmentedControl options={LADDER_MODES} value={mode} onChange={setMode} ariaLabel="Qué escala mirar" />
      <ul className="divide-y divide-border/50">
        {(mode === "component" ? HEADING_LEVELS : BARE_HEADINGS).map((row, i) => {
          const tag = "tag" in row ? row.tag : `h${row.level}`;
          const meta = "tag" in row ? row.use : `${row.px} / ${row.line} px · ${row.note}`;
          return (
            <li
              key={tag}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className={cn("grid items-baseline gap-2 py-4 transition-opacity sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)]", hover !== null && hover !== i && "opacity-40")}
            >
              {"tag" in row ? (
                <span className={cn(row.cls, "min-w-0 truncate text-text-primary")}>Agenda de Santiago Pérez</span>
              ) : (
                <Heading level={row.level} as="span" truncate className="min-w-0">
                  Agenda de Santiago Pérez
                </Heading>
              )}
              <span className="sm:text-right">
                <code className="block font-mono text-[11px] text-primary">
                  &lt;{tag}&gt; · {row.cls}
                </code>
                <span className="block text-[11px] text-text-muted">{meta}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-text-secondary">
        {mode === "component"
          ? "En las pantallas un título es <Heading level={n}>: el nivel fija tamaño, interlínea y la etiqueta HTML, así la jerarquía visual y la semántica no se separan."
          : "Los encabezados vienen estilizados desde globals.css: un <h2> ya es text-xl bold sin clases. Es la red de seguridad, no la forma de trabajar."}
      </p>
    </div>
  );
}

/* ── Pesos ─────────────────────────────────────────────────────────────────────────────── */

/** Cuatro pesos en un deslizador: la misma palabra cambia de voz. */
export function WeightDial() {
  const [index, setIndex] = React.useState(1);
  const weight = WEIGHTS[index];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className="flex min-h-[220px] flex-col items-center justify-center gap-4 p-8">
        <p className={cn(weight.cls, "font-heading text-[clamp(2.5rem,1.5rem+3vw,4.5rem)] leading-none tracking-tight text-text-primary")}>Cobrar</p>
        <Text size="sm" tone="muted" className="text-center">
          {weight.value} · {weight.use}
        </Text>
      </GlowCard>
      <div className="space-y-5">
        <Slider min={0} max={WEIGHTS.length - 1} step={1} value={[index]} onValueChange={([next]) => setIndex(next)} aria-label="Peso" />
        <ul className="grid grid-cols-4 gap-1">
          {WEIGHTS.map((item, i) => (
            <li key={item.cls}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                className={cn("w-full rounded-xl px-2 py-2 text-center transition-colors", i === index ? "bg-primary/10" : "hover:bg-muted")}
              >
                <span className={cn(item.cls, "block text-lg text-text-primary")}>Aa</span>
                <code className="block font-mono text-[10px] text-text-muted">{item.value}</code>
              </button>
            </li>
          ))}
        </ul>
        <code className="block font-mono text-xs text-primary">{weight.cls}</code>
        <p className="text-sm leading-relaxed text-text-secondary">En el producto, font-black y font-extrabold se aplanan a 700 y 600: no hay más de cuatro voces.</p>
      </div>
    </div>
  );
}
