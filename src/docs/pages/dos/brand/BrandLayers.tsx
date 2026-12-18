import * as React from "react";
import { BarberlyticsLogo, type BarberlyticsLogoGradient } from "@/components/ui/BarberlyticsLogo";
import { ARROW_PATH, BARBER_PATH, LYTICS_PATH, WORDMARK_BOX } from "@/components/ui/barberlyticsLogoPaths";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * El logo contado con piezas que se tocan: primero se arma por capas (el aire, «Barber», «lytics»
 * y la flecha) y luego se ve en sus tres tintas, que se abren como las franjas de Color.
 */

/* ── El logo, capa a capa ──────────────────────────────────────────────────────────────── */

const LAYERS = [
  { id: "aire", label: "El aire", code: "½ alto", note: "Media altura del logo libre por cada lado. Nada lo toca." },
  { id: "barber", label: "Barber", code: "currentColor", note: "El oficio. Va en la tinta del texto: es la parte que no cambia." },
  { id: "lytics", label: "lytics", code: "color del tema", note: "La lectura: los datos que dicen cómo va el negocio." },
  { id: "flecha", label: "La flecha", code: "color del tema", note: "Un pulso: baja antes de subir y termina por encima de donde empezó. No se gira ni se invierte." },
] as const;

const PATHS: Readonly<Record<string, { d: string; fill: string }>> = {
  barber: { d: BARBER_PATH, fill: "currentColor" },
  lytics: { d: LYTICS_PATH, fill: "var(--color-brand)" },
  flecha: { d: ARROW_PATH, fill: "var(--color-brand)" },
};

const LAYER_GAP = 60;
const ENTER_MS = 1100;
const VIEW_BOX = `${WORDMARK_BOX.x} ${WORDMARK_BOX.y} ${WORDMARK_BOX.w} ${WORDMARK_BOX.h}`;

export function BrandLayers() {
  const [apart, setApart] = React.useState(true);
  const [lifted, setLifted] = React.useState<number | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Entra separado y se arma solo una vez.
  React.useEffect(() => {
    timer.current = setTimeout(() => setApart(false), ENTER_MS);
    return () => clearTimeout(timer.current);
  }, []);

  const lift = (index: number) => {
    clearTimeout(timer.current);
    setApart(true);
    setLifted(index);
  };
  const toggle = () => {
    clearTimeout(timer.current);
    setLifted(null);
    setApart((current) => !current);
  };
  const place = (index: number): React.CSSProperties => ({
    transform: `translateZ(${apart ? index * LAYER_GAP + (lifted === index ? 24 : 0) : 0}px)`,
    transitionDelay: `${(apart ? index : LAYERS.length - 1 - index) * 60}ms`,
    opacity: apart && lifted !== null && lifted !== index ? 0.3 : 1,
  });
  const active = lifted === null ? null : LAYERS[lifted];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
      <div className="flex h-[420px] items-center justify-center overflow-hidden [perspective:2000px]">
        <div
          className="relative aspect-[3/1] w-full max-w-[460px] text-text-primary transition-transform duration-700 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{ transform: apart ? "translateY(90px) scale(0.82) rotateX(58deg) rotateZ(-14deg)" : "none" }}
        >
          {LAYERS.map((layer, index) => {
            const path = PATHS[layer.id];
            return (
              <div key={layer.id} className="absolute inset-0 rounded-3xl transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none" style={place(index)}>
                <span
                  className={cn(
                    "pointer-events-none absolute inset-0 rounded-3xl border transition-opacity duration-500",
                    index === 0
                      ? "border-dashed border-primary/60 bg-[linear-gradient(to_right,hsl(var(--primary)/0.14)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.14)_1px,transparent_1px)] bg-[size:24px_24px]"
                      : "border-foreground/25 bg-foreground/[0.03]",
                    apart ? "opacity-100" : "opacity-0"
                  )}
                />
                {path && (
                  <svg viewBox={VIEW_BOX} className="absolute inset-x-[9%] top-1/2 w-[82%] -translate-y-1/2" aria-hidden>
                    <path d={path.d} fill={path.fill} />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <ul className="flex flex-col gap-1" onPointerLeave={() => setLifted(null)}>
          {LAYERS.map((layer, index) => (
            <li key={layer.id}>
              <button
                type="button"
                onPointerEnter={() => lift(index)}
                onFocus={() => lift(index)}
                onBlur={() => setLifted(null)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  lifted === index ? "border-primary/60 bg-surface" : "border-transparent"
                )}
              >
                <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                <span className="flex-1 text-sm font-semibold text-text-primary">{layer.label}</span>
                <code className="truncate font-mono text-[11px] text-text-muted">{layer.code}</code>
              </button>
            </li>
          ))}
        </ul>
        <p className="min-h-16 px-3 text-sm leading-relaxed text-text-secondary">{active ? active.note : "Pasa por una capa para levantarla."}</p>
        <Button variant="outline" size="sm" onClick={toggle} className="ml-3 self-start">
          <ThemaIcon name="layers" size="sm" />
          {apart ? "Armar el logo" : "Ver las capas"}
        </Button>
      </div>
    </div>
  );
}

/* ── Versiones: tres tintas que se abren ───────────────────────────────────────────────── */

const VERSIONS: readonly { gradient: BarberlyticsLogoGradient; label: string; use: string }[] = [
  { gradient: "brand", label: "Marca", use: "La de siempre: «lytics» y la flecha con el gradiente del tema." },
  { gradient: "ai", label: "IA", use: "Solo en superficies de IA: lleva la gradación de la IA, no la de la marca." },
  { gradient: "mono", label: "Una tinta", use: "Cuando no hay gradiente: grabado, una tinta, un icono de sistema." },
];
const GROUND_OPTIONS = [
  { value: "surface", label: "Superficie" },
  { value: "chrome", label: "Cromo" },
];

/** La franja abierta enseña el logotipo; las cerradas, la flecha sola. El suelo se cambia arriba. */
export function BrandVersions() {
  const [open, setOpen] = React.useState<BarberlyticsLogoGradient>("brand");
  const [ground, setGround] = React.useState("surface");
  const current = VERSIONS.find((item) => item.gradient === open) ?? VERSIONS[0];
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl ariaLabel="Suelo" size="sm" options={GROUND_OPTIONS} value={ground} onChange={setGround} className="self-start" />
      <div role="radiogroup" aria-label="Versiones del logo" className="flex h-[420px] flex-col gap-2 sm:h-[240px] sm:flex-row">
        {VERSIONS.map((item, index) => {
          const selected = item.gradient === open;
          return (
            <button
              key={item.gradient}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setOpen(item.gradient)}
              className={cn(
                "dos-spill relative flex min-h-0 min-w-0 basis-0 flex-col items-center justify-center overflow-hidden rounded-3xl border border-border/60 p-5 transition-[flex-grow,background-color,color] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
                ground === "chrome" ? "bg-surface-nav text-nav-foreground" : "bg-surface text-text-primary",
                selected ? "grow-[3.2]" : "grow hover:grow-[1.25]"
              )}
              style={{ "--i": index } as React.CSSProperties}
            >
              {selected ? (
                <BarberlyticsLogo key="word" gradient={item.gradient} height={34} className="dos-rise max-w-full" />
              ) : (
                <BarberlyticsLogo key="mark" variant="mark" gradient={item.gradient} height={30} />
              )}
              <span className="absolute bottom-4 left-5 truncate text-sm font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div key={current.gradient} className="dos-rise flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{current.label}</p>
          <p className="text-sm text-text-secondary">{current.use}</p>
        </div>
        <code className="rounded-full border border-border/60 px-3 py-1.5 font-mono text-xs text-text-secondary">gradient="{current.gradient}"</code>
      </div>
    </div>
  );
}
