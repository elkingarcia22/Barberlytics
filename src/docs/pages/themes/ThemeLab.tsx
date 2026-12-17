import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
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
  DENSITY_FACTORS,
  RADIUS_FACTORS,
  THEME_PRESETS,
  ThemeSwatch,
  useTheme,
  type CustomColors,
  type DensityScale,
  type RadiusScale,
  type ResolvedMode,
} from "@/themes";
import { cn } from "@/lib/utils";
import { BarberScene, ScopedTheme } from "./ThemeScene";
import { CATALOG, DENSITY_LABELS, LOGO_SAMPLES, RADIUS_LABELS, swatchOf } from "./themeScope";

const MODE_OPTIONS = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];

/* ── De un color a un tema ─────────────────────────────────────────────────────────────── */

const DERIVED = [
  { token: "--color-brand-hover", name: "Hover", note: "Al pasar el cursor" },
  { token: "--color-brand-pressed", name: "Pressed", note: "Al pulsar" },
  { token: "--ring", name: "Anillo de foco", note: "Teclado" },
  { token: "--color-bg-app", name: "Fondo de app", note: "Detrás de todo" },
  { token: "--color-surface", name: "Superficie", note: "Tarjetas y paneles" },
  {
    token: "--color-tab-track",
    name: "Pista de pestañas",
    note: "Segmentados",
  },
  {
    token: "--color-ai-gradient-start",
    name: "IA · inicio",
    note: "Arranca cerca del primario",
  },
  {
    token: "--color-ai-gradient-end",
    name: "IA · final",
    note: "120° más allá, o el del tema",
  },
] as const;

const FIXED = [
  { cls: "bg-success", name: "Positivo" },
  { cls: "bg-destructive", name: "Negativo" },
  { cls: "bg-warning", name: "Aviso" },
  { cls: "bg-info", name: "Info" },
] as const;

/** Un primario por modo entra; salen hover, pressed, fondos, foco y el gradiente de IA. */
export function DerivationLab() {
  const theme = useTheme();
  const [presetId, setPresetId] = React.useState(THEME_PRESETS.some((item) => item.id === theme.preset.id) ? theme.preset.id : THEME_PRESETS[0].id);
  const [mode, setMode] = React.useState<ResolvedMode>(theme.resolvedMode);
  const preset = THEME_PRESETS.find((item) => item.id === presetId) ?? THEME_PRESETS[0];
  const tokens = buildThemeTokens(preset, mode);
  const primary = mode === "light" ? preset.primary.light : preset.primary.dark;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {THEME_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === preset.id}
            onClick={() => setPresetId(item.id)}
            className={cn(
              "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === preset.id ? "border-primary/60 bg-surface text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted",
            )}
          >
            <ThemeSwatch preset={item} className="size-3.5" />
            {item.name}
          </button>
        ))}
        <SegmentedControl
          ariaLabel="Modo"
          size="sm"
          options={MODE_OPTIONS}
          value={mode}
          onChange={(value) => setMode(value as ResolvedMode)}
          className="ml-auto"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:items-center">
        {/* La semilla: lo único que escribe quien crea un tema. */}
        <div className="flex flex-col items-center gap-3 text-center">
          <span key={primary} className="dos-pop size-28 rounded-full shadow-premium" style={{ background: primary }} />
          <span>
            <span className="block text-sm font-semibold text-text-primary">Primario · {mode === "light" ? "claro" : "oscuro"}</span>
            <span className="block font-mono text-xs text-text-muted">{primary}</span>
          </span>
        </div>
        <ul key={`${preset.id}-${mode}`} className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          {DERIVED.map((item, i) => {
            const value = tokens[item.token] ?? "";
            return (
              <li
                key={item.token}
                className="dos-rise flex flex-col gap-2 rounded-2xl border border-border/60 bg-card p-3"
                style={{ "--i": Math.min(i, 7) } as React.CSSProperties}
              >
                <span className="h-10 rounded-xl border border-border/40" style={{ background: swatchOf(value) }} />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-text-primary">{item.name}</span>
                  <span className="block truncate text-[11px] text-text-muted">{item.note}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border/70 px-4 py-3">
        <span className="text-xs font-medium text-text-secondary">No cambian con el tema: son significado, no decoración</span>
        <span className="flex flex-wrap gap-2">
          {FIXED.map((item) => (
            <span key={item.cls} className="flex items-center gap-1.5 text-xs text-text-primary">
              <span className={cn("size-3 rounded-full", item.cls)} />
              {item.name}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/* ── Radio y densidad ──────────────────────────────────────────────────────────────────── */

const RADIUS_OPTIONS = (Object.keys(RADIUS_LABELS) as RadiusScale[]).map((value) => ({ value, label: RADIUS_LABELS[value] }));
const DENSITY_OPTIONS = (Object.keys(DENSITY_LABELS) as DensityScale[]).map((value) => ({ value, label: DENSITY_LABELS[value] }));
const SPACE_NAMES: Readonly<Record<string, string>> = {
  "--space-inline": "inline · en una fila",
  "--space-stack": "stack · entre bloques",
  "--space-card": "card · dentro de una tarjeta",
  "--space-section": "section · entre secciones",
};

/** El radio multiplica los siete pasos; la densidad, la unidad de 4 px. Mira la agenda respirar. */
export function ShapeLab() {
  const theme = useTheme();
  const [radius, setRadius] = React.useState<RadiusScale>(theme.radius);
  const [density, setDensity] = React.useState<DensityScale>(theme.density);
  const radii = buildRadiusTokens(radius);
  const space = buildSpacingTokens(density);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl ariaLabel="Radio" size="sm" options={RADIUS_OPTIONS} value={radius} onChange={(value) => setRadius(value as RadiusScale)} />
            <span className="font-mono text-xs text-text-muted">× {RADIUS_FACTORS[radius]}</span>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            {Object.entries(radii).map(([name, value]) => (
              <span key={name} className="flex flex-col items-center gap-1.5">
                <span className="size-12 border-2 border-primary/70 bg-primary/10" style={{ borderRadius: value }} />
                <span className="font-mono text-[10px] text-text-muted">
                  {name.replace("--radius-", "")} · {value}
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              ariaLabel="Densidad"
              size="sm"
              options={DENSITY_OPTIONS}
              value={density}
              onChange={(value) => setDensity(value as DensityScale)}
            />
            <span className="font-mono text-xs text-text-muted">
              unidad {space["--space-unit"]} · × {DENSITY_FACTORS[density]}
            </span>
          </div>
          <ul className="space-y-2">
            {Object.entries(SPACE_NAMES).map(([token, name]) => (
              <li key={token} className="flex items-center gap-3">
                <span className="w-40 shrink-0 truncate text-xs text-text-secondary">{name}</span>
                <span
                  className="h-3 origin-left rounded-full bg-primary/70 transition-transform duration-300"
                  style={{
                    width: 160,
                    transform: `scaleX(${parseFloat(space[token]) / 40})`,
                  }}
                />
                <span className="font-mono text-[11px] tabular-nums text-text-muted">{space[token]}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-text-muted">
            Solo se mueven los tokens de espacio; un <code className="font-mono">p-4</code> fijo no cambia.
          </p>
        </div>
      </div>
      <ScopedTheme
        options={{
          preset: theme.preset,
          mode: theme.resolvedMode,
          radius,
          density,
          font: theme.font,
          headingFont: theme.headingFont,
        }}
        className="overflow-hidden rounded-3xl border border-border/60 shadow-card"
      >
        <BarberScene name={`${RADIUS_LABELS[radius]} · ${DENSITY_LABELS[density]}`} />
      </ScopedTheme>
    </div>
  );
}

/* ── Personalizado ─────────────────────────────────────────────────────────────────────── */

const LIGHT_BG = "#FFFFFF";
const DARK_BG = "#15171B";

function FitRow({ label, from, to, background }: { label: string; from: string; to: string; background: string }) {
  const ratio = contrastRatio(to, background);
  const moved = from.toUpperCase() !== to.toUpperCase();
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3">
      <span className="flex items-center">
        <span className="size-8 rounded-full border border-border/40" style={{ background: from }} />
        <ThemaIcon name="arrowRight" className={cn("mx-1 size-4", moved ? "text-text-secondary" : "text-text-muted opacity-40")} />
        <span key={to} className="dos-pop size-8 rounded-full border border-border/40" style={{ background: to }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-text-primary">{label}</span>
        <span className="block font-mono text-[11px] text-text-muted">
          {to} · {ratio.toFixed(1)}:1 {moved ? "ajustado" : "tal cual"}
        </span>
      </span>
      {ratio >= 4.5 ? (
        <ThemaIcon name="check" className="size-4 text-success" aria-label="Pasa 4,5:1" />
      ) : (
        <ThemaIcon name="warning" className="size-4 text-warning" aria-label="No llega a 4,5:1" />
      )}
    </div>
  );
}

/**
 * «Personalizado»: dos colores de la barbería (a mano o leídos de su logo) bastan. El primario se
 * aclara u oscurece en cada modo hasta contrastar 4,5:1 (`fitToMode`).
 */
export function CustomLab() {
  const theme = useTheme();
  const [colors, setColors] = React.useState<CustomColors>(LOGO_SAMPLES[0].colors);
  const preset = React.useMemo(() => buildCustomPreset(colors), [colors]);
  const base = {
    preset,
    radius: theme.radius,
    density: theme.density,
    font: theme.font,
    headingFont: theme.headingFont,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {LOGO_SAMPLES.map((sample) => {
          const selected = sample.colors.primary === colors.primary && sample.colors.secondary === colors.secondary;
          return (
            <button
              key={sample.name}
              type="button"
              aria-pressed={selected}
              onClick={() => setColors(sample.colors)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-primary/60 bg-surface text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted",
              )}
            >
              <span className="flex -space-x-1">
                <span className="size-3.5 rounded-full ring-2 ring-card" style={{ background: sample.colors.primary }} />
                <span className="size-3.5 rounded-full ring-2 ring-card" style={{ background: sample.colors.secondary }} />
              </span>
              {sample.name}
            </button>
          );
        })}
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" variant="outline">
              <ThemaIcon name="palette" /> Otro primario
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72">
            <ColorPicker label="Color primario" value={colors.primary} onChange={(primary) => setColors((prev) => ({ ...prev, primary }))} />
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <FitRow label="En claro, sobre blanco" from={colors.primary} to={preset.primary.light} background={LIGHT_BG} />
        <FitRow label="En oscuro, sobre carbón" from={colors.primary} to={preset.primary.dark} background={DARK_BG} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <ScopedTheme key={mode} options={{ ...base, mode }} className="overflow-hidden rounded-3xl border border-border/60 shadow-card">
            <div className="flex items-center gap-2 px-4 pt-3 text-[11px] text-text-muted">
              <ThemaIcon name={mode === "dark" ? "moon" : "sun"} className="size-3.5" />
              {mode === "dark" ? "Oscuro" : "Claro"}
              <span className="ml-auto h-2 w-20 rounded-full bg-brand-gradient" title="Gradiente de marca: primario → secundario" />
            </div>
            <BarberScene name="Personalizado" compact />
          </ScopedTheme>
        ))}
      </div>
    </div>
  );
}

/* ── Apariencia forzada ────────────────────────────────────────────────────────────────── */

/**
 * `useForcedAppearance`: la reserva en línea se ve como la configuró la barbería, sin tocar lo
 * que eligió quien mira. Al salir, todo vuelve solo.
 */
export function ForcedLab() {
  const theme = useTheme();
  const [inside, setInside] = React.useState(false);
  const shop = CATALOG.find((item) => item.id === "crimson") ?? CATALOG[0];
  const viewerMode = theme.resolvedMode;
  const preset = inside ? shop : theme.preset;
  const mode: ResolvedMode = inside ? "light" : viewerMode;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:items-center">
      <ol className="space-y-3">
        {(
          [
            {
              icon: "users",
              title: "Quien mira eligió",
              body: `${theme.preset.name}, ${viewerMode === "dark" ? "oscuro" : "claro"}. Vive en su navegador.`,
              on: !inside,
            },
            {
              icon: "barbershop",
              title: "La barbería fijó su reserva",
              body: `${shop.name}, claro. Configuración › Reserva online › Apariencia, guardado en el servidor.`,
              on: inside,
            },
            {
              icon: "refresh",
              title: "Al salir se suelta",
              body: "La preferencia de quien mira no se tocó: vuelve tal cual.",
              on: false,
            },
          ] satisfies {
            icon: IconName;
            title: string;
            body: string;
            on: boolean;
          }[]
        ).map((step, i) => (
          <li
            key={step.title}
            className={cn(
              "flex items-start gap-3 rounded-2xl border p-4 transition-all duration-300",
              step.on ? "border-primary/60 bg-surface" : "border-border/60",
            )}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs text-text-secondary">{i + 1}</span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <ThemaIcon name={step.icon} className="size-4" />
                {step.title}
              </span>
              <span className="mt-0.5 block text-xs text-text-secondary">{step.body}</span>
            </span>
          </li>
        ))}
        <Button onClick={() => setInside((value) => !value)} variant={inside ? "outline" : "default"}>
          <ThemaIcon name={inside ? "arrowLeft" : "calendar"} />
          {inside ? "Salir de la reserva" : "Abrir la reserva"}
        </Button>
      </ol>
      <ScopedTheme
        options={{
          preset,
          mode,
          radius: theme.radius,
          density: theme.density,
          font: theme.font,
          headingFont: theme.headingFont,
        }}
        className="overflow-hidden rounded-3xl border border-border/60 shadow-premium"
      >
        <div key={inside ? "in" : "out"} className="dos-rise" style={{ "--i": 0 } as React.CSSProperties}>
          <BarberScene name={inside ? "Reserva · Rojo" : `App · ${theme.preset.name}`} />
        </div>
      </ScopedTheme>
    </div>
  );
}
