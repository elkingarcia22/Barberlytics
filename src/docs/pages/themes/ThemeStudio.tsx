import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { CUSTOM_THEME_ID, themeToCss, ThemeSwatch, useTheme, type DensityScale, type RadiusScale, type ResolvedMode } from "@/themes";
import { cn } from "@/lib/utils";
import { CopyAction } from "../dos/DosDocLayout";
import { BarberScene, ScopedTheme } from "./ThemeScene";
import { CATALOG, DENSITY_LABELS, RADIUS_LABELS, scopeFonts } from "./themeScope";

const MODE_OPTIONS = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];
const RADIUS_OPTIONS = (Object.keys(RADIUS_LABELS) as RadiusScale[]).map((value) => ({ value, label: RADIUS_LABELS[value] }));
const DENSITY_OPTIONS = (Object.keys(DENSITY_LABELS) as DensityScale[]).map((value) => ({ value, label: DENSITY_LABELS[value] }));

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium text-text-muted">{label}</dt>
      <dd className="mt-0.5 truncate font-mono text-xs text-text-primary">{children}</dd>
    </div>
  );
}

/**
 * El estudio: elige un tema de la lista y míralo puesto en la agenda, con su modo, su radio y su
 * densidad. Todo es local a la vista previa; solo «Usar en la app» cambia el tema de quien mira.
 */
export function ThemeStudio() {
  const theme = useTheme();
  const [selectedId, setSelectedId] = React.useState(theme.preset.id === CUSTOM_THEME_ID ? CUSTOM_THEME_ID : theme.preset.id);
  const [mode, setMode] = React.useState<ResolvedMode>(theme.resolvedMode);
  const [radius, setRadius] = React.useState<RadiusScale>(theme.radius);
  const [density, setDensity] = React.useState<DensityScale>(theme.density);

  const preset = CATALOG.find((item) => item.id === selectedId) ?? CATALOG[0];
  const isCustom = preset.id === CUSTOM_THEME_ID;
  const isActive = theme.preset.id === preset.id;
  const options = {
    preset,
    mode,
    radius,
    density,
    font: theme.font,
    headingFont: theme.headingFont,
  };
  const fonts = scopeFonts(options);

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <div role="radiogroup" aria-label="Temas" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {CATALOG.map((item) => {
          const selected = item.id === preset.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-full",
                selected ? "border-primary/60 bg-surface shadow-card" : "border-transparent hover:bg-muted/60",
              )}
            >
              <ThemeSwatch preset={item} className={cn("size-6 shrink-0 transition-transform duration-300", selected && "scale-110")} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-text-primary">{item.name}</span>
                <span className="hidden text-[11px] text-text-muted lg:block">
                  {item.tier === "premium" ? "Premium · carbón" : item.neutral === "gray" ? "Neutros grises" : "Neutros teñidos"}
                </span>
              </span>
              {theme.preset.id === item.id && <ThemaIcon name="check" className="size-4 shrink-0 text-primary" aria-label="En uso" />}
            </button>
          );
        })}
      </div>

      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            ariaLabel="Modo de la vista previa"
            size="sm"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(value) => setMode(value as ResolvedMode)}
          />
          <SegmentedControl
            ariaLabel="Radio de la vista previa"
            size="sm"
            options={RADIUS_OPTIONS}
            value={radius}
            onChange={(value) => setRadius(value as RadiusScale)}
          />
          <SegmentedControl
            ariaLabel="Densidad de la vista previa"
            size="sm"
            options={DENSITY_OPTIONS}
            value={density}
            onChange={(value) => setDensity(value as DensityScale)}
          />
        </div>

        {/* La vista previa es la pieza pequeña con borde: el tema vive dentro y no sale. */}
        <ScopedTheme options={options} className="overflow-hidden rounded-3xl border border-border/60 shadow-premium">
          <div key={`${preset.id}-${mode}`} className="dos-rise" style={{ "--i": 0 } as React.CSSProperties}>
            <BarberScene name={preset.name} />
          </div>
        </ScopedTheme>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 xl:flex-1">
            <p className="font-heading text-xl font-bold text-text-primary">{preset.name}</p>
            <p className="mt-1 text-sm text-text-secondary">{preset.description}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
              <Fact label="Primario claro">{preset.primary.light}</Fact>
              <Fact label="Primario oscuro">{preset.primary.dark}</Fact>
              <Fact label="Neutros">{preset.neutral === "tinted" ? "teñidos" : "grises"}</Fact>
              <Fact label="Letra">
                {fonts.bodyOption.name} / {fonts.headingOption.name}
              </Fact>
            </dl>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <CopyAction text={themeToCss(preset, radius, { body: fonts.body, heading: fonts.heading }, density)} label="Copiar CSS" />
            {isCustom ? (
              <Button variant="secondary" disabled title="Personalizado se arma en el selector de tema de la cabecera">
                Se elige en la cabecera
              </Button>
            ) : (
              <Button onClick={() => theme.setPreset(preset.id)} disabled={isActive}>
                <ThemaIcon name={isActive ? "check" : "palette"} />
                {isActive ? "En uso" : "Usar en la app"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Todos los temas a la vez, en el modo de quien mira. Pasa por uno para verlo en el otro modo. */
export function ThemeWall() {
  const theme = useTheme();
  const [flipped, setFlipped] = React.useState<string | null>(null);
  const other: ResolvedMode = theme.resolvedMode === "dark" ? "light" : "dark";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {CATALOG.map((preset) => {
        const isFlipped = flipped === preset.id;
        const mode = isFlipped ? other : theme.resolvedMode;
        return (
          <figure
            key={preset.id}
            onPointerEnter={() => setFlipped(preset.id)}
            onPointerLeave={() => setFlipped(null)}
            onFocus={() => setFlipped(preset.id)}
            onBlur={() => setFlipped(null)}
            tabIndex={0}
            className="group/wall space-y-2 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ScopedTheme
              options={{
                preset,
                mode,
                radius: theme.radius,
                density: theme.density,
                font: theme.font,
                headingFont: theme.headingFont,
              }}
              className="overflow-hidden rounded-3xl border border-border/60 shadow-card transition-transform duration-300 ease-out-expo group-hover/wall:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover/wall:translate-y-0"
            >
              <div inert>
                <BarberScene name={preset.name} compact />
              </div>
            </ScopedTheme>
            <figcaption className="flex items-center justify-between gap-2 px-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <ThemeSwatch preset={preset} className="size-4" />
                {preset.name}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-text-muted">
                <ThemaIcon name={mode === "dark" ? "moon" : "sun"} className="size-3.5" />
                {mode === "dark" ? "Oscuro" : "Claro"}
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
