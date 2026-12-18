import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ColorPicker } from "@/components/forms";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import {
  buildCustomPreset,
  buildRadiusTokens,
  buildSpacingTokens,
  buildThemeTokens,
  contrastRatio,
  THEME_PRESETS,
  ThemeSwatch,
  useTheme,
  type CustomColors,
  type DensityScale,
  type RadiusScale,
  type ResolvedMode,
} from "@/themes";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import { ColorStrips, type Swatch } from "../dos/DosColorBrand";
import { ScopedTheme } from "./ThemeScene";
import { DENSITY_LABELS, LOGO_SAMPLES, RADIUS_LABELS } from "./themeScope";

/**
 * Cómo funciona un tema, con piezas que se tocan: las franjas de lo que sale de un color, una
 * tarjeta de cita que cambia de radio y de aire, y la misma tarjeta pasando de gris a los colores
 * de una barbería.
 */

const MODE_OPTIONS = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];
const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";

/** Arranca una vez lo que se le pase cuando el elemento entra en pantalla. */
function useOnceInView(run: () => void): React.RefObject<HTMLDivElement | null> {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const saved = React.useRef(run);
  React.useEffect(() => {
    saved.current = run;
  });
  React.useEffect(() => {
    const node = ref.current;
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node || reduced || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        saved.current();
      },
      { threshold: 0.5 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return ref;
}

/** Una lista de pasos, uno cada `everyMs`. Devuelve cómo arrancarla y cómo pararla. */
function useTour(everyMs: number): { run: (steps: readonly (() => void)[]) => void; stop: () => void } {
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = React.useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const run = React.useCallback(
    (steps: readonly (() => void)[]) => {
      stop();
      timers.current = steps.map((step, index) => setTimeout(step, index * everyMs));
    },
    [everyMs, stop]
  );
  React.useEffect(() => stop, [stop]);
  return { run, stop };
}

/** La cita del calendario: la pieza con la que se enseñan el radio, el aire y los colores. */
function AppointmentCard() {
  return (
    <div className="relative w-full max-w-[320px] space-y-stack rounded-2xl border border-border/70 bg-card p-card shadow-card">
      <div className="flex items-center justify-between gap-inline">
        <span className="rounded-md bg-primary/15 px-2 py-1 font-mono text-xs font-semibold text-primary">9:45 – 10:30</span>
        <Badge variant="info">En silla</Badge>
      </div>
      <div className="flex items-center gap-inline">
        <Avatar className="size-11">
          <AvatarImage src={TEAM_PHOTOS["team-07"]} alt="" />
          <AvatarFallback>C</AvatarFallback>
        </Avatar>
        <span className="min-w-0">
          <span className="block truncate font-heading text-base font-bold text-text-primary">Carlos Rojas</span>
          <span className="block truncate text-xs text-text-secondary">Corte + barba · con Mateo</span>
        </span>
      </div>
      <div className="flex gap-inline">
        <Button size="sm" tabIndex={-1} className="flex-1">
          Cobrar $45.000
        </Button>
        <Button size="sm" variant="outline" tabIndex={-1}>
          Reagendar
        </Button>
      </div>
    </div>
  );
}

/** Todo lo de dentro cambia despacio: así se ve el borde redondearse, el aire abrirse y el color llegar. */
const SLOW = "[&_*]:transition-all [&_*]:duration-500 [&_*]:ease-out-expo motion-reduce:[&_*]:transition-none";

/* ── De un color a un tema ─────────────────────────────────────────────────────────────── */

const DERIVED: readonly Swatch[] = [
  { id: "primario", name: "Primario", token: "--color-brand", cls: "bg-primary", use: "Lo único que se escribe: un color por modo." },
  { id: "hover", name: "Encima", token: "--color-brand-hover", cls: "bg-brand-hover", use: "Sale solo: el primario al pasar el cursor." },
  { id: "pressed", name: "Presionado", token: "--color-brand-pressed", cls: "bg-brand-pressed", use: "Sale solo: el primario mientras se pulsa." },
  { id: "fondo", name: "Fondo", token: "--color-bg-app", cls: "bg-background", use: "Sale solo: neutro teñido con el matiz del primario, o gris." },
  { id: "superficie", name: "Superficie", token: "--color-surface", cls: "bg-surface", use: "Sale solo: tarjetas y paneles." },
  { id: "ia-inicio", name: "IA · inicio", token: "--color-ai-gradient-start", cls: "--color-ai-gradient-start", use: "Sale solo: el gradiente de IA arranca cerca del primario." },
  { id: "ia-final", name: "IA · final", token: "--color-ai-gradient-end", cls: "--color-ai-gradient-end", use: "Sale solo: 120° más allá, o el que diga el tema." },
];

const FIXED = [
  { cls: "bg-success", name: "Positivo" },
  { cls: "bg-destructive", name: "Negativo" },
  { cls: "bg-warning", name: "Aviso" },
  { cls: "bg-info", name: "Info" },
] as const;

/** Un primario por modo entra; salen hover, pressed, fondos, foco y el gradiente de IA. Como en Color: franjas que se abren. */
export function DerivationLab() {
  const theme = useTheme();
  const [presetId, setPresetId] = React.useState(THEME_PRESETS.some((item) => item.id === theme.preset.id) ? theme.preset.id : THEME_PRESETS[0].id);
  const [mode, setMode] = React.useState<ResolvedMode>(theme.resolvedMode);
  const preset = THEME_PRESETS.find((item) => item.id === presetId) ?? THEME_PRESETS[0];
  const tokens = buildThemeTokens(preset, mode);
  const values = { ...tokens, "--color-brand": mode === "light" ? preset.primary.light : preset.primary.dark };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Tema de partida" className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((item) => {
            const selected = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={item.name}
                title={item.name}
                onClick={() => setPresetId(item.id)}
                className={cn(
                  "rounded-full p-1 ring-2 transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-ring motion-reduce:transition-none",
                  selected ? "scale-110 ring-primary" : "ring-transparent"
                )}
              >
                <ThemeSwatch preset={item} className="size-7" />
              </button>
            );
          })}
        </div>
        <SegmentedControl ariaLabel="Modo" size="sm" options={MODE_OPTIONS} value={mode} onChange={(value) => setMode(value as ResolvedMode)} className="ml-auto" />
      </div>

      <ColorStrips swatches={DERIVED} label={`Lo que sale del primario de ${preset.name}`} values={values} />

      <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-secondary">
        No cambian con el tema:
        {FIXED.map((item) => (
          <span key={item.cls} className="flex items-center gap-1.5 text-text-primary">
            <span className={cn("size-3 rounded-full", item.cls)} />
            {item.name}
          </span>
        ))}
      </p>
    </div>
  );
}

/* ── Radio y densidad ──────────────────────────────────────────────────────────────────── */

const RADIUS_STEPS = Object.keys(RADIUS_LABELS) as RadiusScale[];
const DENSITY_STEPS = Object.keys(DENSITY_LABELS) as DensityScale[];
const RADIUS_OPTIONS = RADIUS_STEPS.map((value) => ({ value, label: RADIUS_LABELS[value] }));
const DENSITY_OPTIONS = DENSITY_STEPS.map((value) => ({ value, label: DENSITY_LABELS[value] }));

type ShapeFocus = "radius" | "density";

/** La cita cambia de esquina y de aire. Lo que se está tocando se marca sobre la propia tarjeta. */
export function ShapeLab() {
  const theme = useTheme();
  const [radius, setRadius] = React.useState<RadiusScale>(theme.radius);
  const [density, setDensity] = React.useState<DensityScale>(theme.density);
  const [focus, setFocus] = React.useState<ShapeFocus>("radius");
  const tour = useTour(850);
  const radii = buildRadiusTokens(radius);
  const space = buildSpacingTokens(density);

  const play = () =>
    tour.run([
      ...RADIUS_STEPS.map((step) => () => {
        setFocus("radius");
        setRadius(step);
      }),
      () => setRadius("md"),
      ...DENSITY_STEPS.map((step) => () => {
        setFocus("density");
        setDensity(step);
      }),
      () => setDensity("normal"),
    ]);
  const stage = useOnceInView(play);

  const pickRadius = (value: string) => {
    tour.stop();
    setFocus("radius");
    setRadius(value as RadiusScale);
  };
  const pickDensity = (value: string) => {
    tour.stop();
    setFocus("density");
    setDensity(value as DensityScale);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
      <div ref={stage}>
        <ScopedTheme
          options={{ preset: theme.preset, mode: theme.resolvedMode, radius, density, font: theme.font, headingFont: theme.headingFont }}
          className={cn("flex h-[340px] items-center justify-center rounded-3xl border border-border/60 p-6", SLOW)}
        >
          <div className="relative w-full max-w-[320px]">
            <AppointmentCard />
            {/* La esquina que cambia con el radio. */}
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 rounded-2xl border-2 border-primary [mask-image:linear-gradient(135deg,black_16%,transparent_30%)]",
                focus === "radius" ? "opacity-100" : "opacity-0"
              )}
            />
            {/* El aire de dentro: la banda es el `p-card` de la densidad. */}
            <span
              aria-hidden
              className={cn("pointer-events-none absolute inset-0 rounded-2xl", focus === "density" ? "opacity-100" : "opacity-0")}
              style={{ boxShadow: "inset 0 0 0 var(--space-card) hsl(var(--primary) / 0.16)" }}
            />
          </div>
        </ScopedTheme>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <span className={LABEL}>Radio</span>
            <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">{radii["--radius-xl"]}</span>
          </div>
          <SegmentedControl ariaLabel="Radio" size="sm" options={RADIUS_OPTIONS} value={radius} onChange={pickRadius} />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <span className={LABEL}>Densidad</span>
            <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">{space["--space-card"]}</span>
          </div>
          <SegmentedControl ariaLabel="Densidad" size="sm" options={DENSITY_OPTIONS} value={density} onChange={pickDensity} />
        </div>
        <Button variant="outline" size="sm" onClick={play} className="self-start">
          <ThemaIcon name="refresh" size="sm" />
          Reproducir
        </Button>
      </div>
    </div>
  );
}

/* ── Personalizado ─────────────────────────────────────────────────────────────────────── */

/** Sin marca todavía: todo gris. De aquí parte el recorrido. */
const GRAY: CustomColors = { primary: "#6B7280", secondary: "#9CA3AF" };
const BACKGROUNDS: Readonly<Record<ResolvedMode, string>> = { light: "#FFFFFF", dark: "#15171B" };
const sameColors = (a: CustomColors, b: CustomColors) => a.primary === b.primary && a.secondary === b.secondary;

function ColorWell({ label, value, onChange }: { label: string; value: string; onChange: (next: string) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-border/60 py-1 pl-1 pr-3 text-xs font-medium text-text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="size-6 rounded-full border border-border/60 transition-colors duration-500" style={{ background: value }} />
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72">
        <ColorPicker label={label} value={value} onChange={onChange} />
      </PopoverContent>
    </Popover>
  );
}

/**
 * «Personalizado»: la tarjeta empieza gris y recorre los colores de varias barberías hasta quedarse
 * en uno. Después se elige otro par o se cambia cada color a mano; el primario se ajusta en cada
 * modo hasta contrastar 4,5:1.
 */
export function CustomLab() {
  const theme = useTheme();
  const [colors, setColors] = React.useState<CustomColors>(GRAY);
  const tour = useTour(1300);
  const preset = React.useMemo(() => buildCustomPreset(colors), [colors]);
  const base = { preset, radius: theme.radius, density: theme.density, font: theme.font, headingFont: theme.headingFont };

  const play = () => {
    const stops = [GRAY, ...LOGO_SAMPLES.slice(1).map((sample) => sample.colors), LOGO_SAMPLES[0].colors];
    tour.run(stops.map((stop) => () => setColors(stop)));
  };
  const stage = useOnceInView(play);
  const choose = (next: CustomColors) => {
    tour.stop();
    setColors(next);
  };

  return (
    <div className="flex flex-col gap-5">
      <div ref={stage} className="grid gap-4 md:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => {
          const fitted = mode === "light" ? preset.primary.light : preset.primary.dark;
          const ratio = contrastRatio(fitted, BACKGROUNDS[mode]);
          return (
            <ScopedTheme key={mode} options={{ ...base, mode }} className={cn("flex flex-col items-center gap-4 rounded-3xl border border-border/60 p-6", SLOW)}>
              <AppointmentCard />
              <p className="flex items-center gap-2 text-[11px] text-text-muted">
                <ThemaIcon name={mode === "dark" ? "moon" : "sun"} className="size-3.5" />
                <span className="h-2 w-16 rounded-full bg-brand-gradient" />
                <span className="font-mono tabular-nums">{ratio.toFixed(1)}:1</span>
                <ThemaIcon name={ratio >= 4.5 ? "check" : "warning"} className={cn("size-3.5", ratio >= 4.5 ? "text-success" : "text-warning")} aria-label={ratio >= 4.5 ? "Pasa 4,5:1" : "No llega a 4,5:1"} />
              </p>
            </ScopedTheme>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[{ name: "Sin color", colors: GRAY }, ...LOGO_SAMPLES].map((sample) => {
          const selected = sameColors(sample.colors, colors);
          return (
            <button
              key={sample.name}
              type="button"
              aria-pressed={selected}
              aria-label={sample.name}
              title={sample.name}
              onClick={() => choose(sample.colors)}
              className={cn(
                "flex -space-x-2 rounded-full p-1 ring-2 transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-ring motion-reduce:transition-none",
                selected ? "scale-110 ring-primary" : "ring-transparent"
              )}
            >
              <span className="size-7 rounded-full border border-border/60" style={{ background: sample.colors.primary }} />
              <span className="size-7 rounded-full border border-border/60" style={{ background: sample.colors.secondary }} />
            </button>
          );
        })}
        <span className="mx-1 h-6 w-px bg-border" />
        <ColorWell label="Primario" value={colors.primary} onChange={(primary) => choose({ ...colors, primary })} />
        <ColorWell label="Secundario" value={colors.secondary} onChange={(secondary) => choose({ ...colors, secondary })} />
        <Button variant="outline" size="sm" onClick={play} className="ml-auto">
          <ThemaIcon name="refresh" size="sm" />
          Reproducir
        </Button>
      </div>
    </div>
  );
}
