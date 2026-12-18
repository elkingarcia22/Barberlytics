import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { CUSTOM_THEME_ID, themeToCss, ThemeSwatch, useTheme, type ResolvedMode } from "@/themes";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import { CopyAction } from "../dos/DosDocLayout";
import { ScopedTheme } from "./ThemeScene";
import { CATALOG, scopeFonts, type ScopeOptions } from "./themeScope";

/**
 * El catálogo de temas, contado con una sola pieza: la tarjeta de un barbero. Arriba se arma por
 * capas (fondo, superficie, contenido y primario) con el tema elegido; abajo está la misma tarjeta,
 * más pequeña, en todos los temas a la vez.
 */

const MODE_OPTIONS = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];

const BARBERS = [
  { name: "Mateo Ruiz", role: "Barbero · sede Centro", photo: TEAM_PHOTOS["team-04"] },
  { name: "Santiago Pérez", role: "Barbero · sede Norte", photo: TEAM_PHOTOS["team-07"] },
  { name: "Daniela Osorio", role: "Barbera · sede Centro", photo: TEAM_PHOTOS["team-01"] },
] as const;
type Barber = (typeof BARBERS)[number];

/** Las cuatro capas, de la más honda a la más cercana. */
const LAYERS = [
  { id: "fondo", name: "Fondo", cls: "bg-background", dot: "bg-background" },
  { id: "superficie", name: "Superficie", cls: "bg-card", dot: "bg-card" },
  { id: "contenido", name: "Contenido", cls: "text-text-primary", dot: "bg-foreground" },
  { id: "primario", name: "Primario", cls: "bg-primary", dot: "bg-primary" },
] as const;

const LAYER_GAP = 52;
const ASSEMBLE_MS = 520;

type Owner = "contenido" | "primario";

/** El contenido de la tarjeta. Se pinta dos veces, una por capa, y cada vez solo se ve lo suyo. */
function CardBody({ owner, barber }: { owner: Owner; barber: Barber }) {
  const only = (layer: Owner) => (layer === owner ? undefined : "invisible");
  return (
    <div className="absolute inset-3 flex flex-col p-5">
      <div className="flex items-start justify-between">
        <span className="relative">
          <Avatar className={cn("size-16", only("contenido"))}>
            <AvatarImage src={barber.photo} alt="" />
            <AvatarFallback>{barber.name.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <span className={cn("absolute -inset-1 rounded-full border-2 border-primary", only("primario"))} />
        </span>
        <span className={cn("rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-semibold text-primary", only("primario"))}>Disponible</span>
      </div>
      <p className={cn("mt-4 font-heading text-xl font-bold tracking-tight text-text-primary", only("contenido"))}>{barber.name}</p>
      <p className={cn("text-sm text-text-secondary", only("contenido"))}>{barber.role}</p>
      <p className="mt-3 flex items-center gap-1.5 text-sm">
        <ThemaIcon name="star" className={cn("size-4 text-primary", only("primario"))} />
        <span className={cn("font-semibold text-text-primary", only("contenido"))}>4,9</span>
        <span className={cn("text-text-muted", only("contenido"))}>· 212 cortes</span>
      </p>
      <div className={cn("mt-auto border-t border-border/60 pt-3", only("contenido"))}>
        <p className="text-[11px] text-text-muted">Próximo cupo</p>
        <p className="text-sm font-semibold text-text-primary">Hoy, 10:30</p>
      </div>
      <Button tabIndex={-1} className={cn("mt-3 w-full", only("primario"))}>
        <ThemaIcon name="calendar" />
        Agendar
      </Button>
    </div>
  );
}

interface LayeredCardProps {
  barber: Barber;
  /** Separada en capas o armada. */
  apart: boolean;
  /** La capa que se levanta sobre las demás. */
  lifted: number | null;
}

/** La tarjeta en cuatro placas. Armada, coinciden y son una sola; separada, se ven una sobre otra. */
function LayeredCard({ barber, apart, lifted }: LayeredCardProps) {
  const plate = "absolute inset-0 rounded-3xl transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none";
  // Separadas, cada capa es una lámina con borde y un velo: así se distinguen también sobre un tema oscuro.
  const outline = cn(
    "pointer-events-none absolute inset-0 rounded-3xl border border-foreground/30 bg-foreground/[0.04] shadow-card transition-opacity duration-500",
    apart ? "opacity-100" : "opacity-0"
  );
  const place = (index: number): React.CSSProperties => ({
    transform: `translateZ(${apart ? index * LAYER_GAP + (lifted === index ? 28 : 0) : 0}px)`,
    transitionDelay: `${(apart ? index : LAYERS.length - 1 - index) * 60}ms`,
    opacity: apart && lifted !== null && lifted !== index ? 0.4 : 1,
  });
  return (
    <div
      className="relative h-[352px] w-[272px] transition-transform duration-700 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
      style={{ transform: apart ? "translateY(70px) scale(0.9) rotateX(46deg) rotateZ(-20deg)" : "none" }}
    >
      <div className={cn(plate, "border border-border/70 bg-background shadow-premium")} style={place(0)}>
        <span className="absolute inset-0 rounded-3xl bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.14),transparent_60%)]" />
        <span className={outline} />
      </div>
      <div className={plate} style={place(1)}>
        <span className={outline} />
        <span className="absolute inset-3 rounded-2xl border border-border/70 bg-card shadow-card" />
      </div>
      <div className={plate} style={place(2)}>
        <span className={outline} />
        <CardBody owner="contenido" barber={barber} />
      </div>
      <div className={plate} style={place(3)}>
        <span className={outline} />
        <CardBody owner="primario" barber={barber} />
      </div>
    </div>
  );
}

/** Elige un tema y míralo armarse por capas sobre la tarjeta de un barbero. Solo afecta a la vista previa. */
export function ThemeStudio() {
  const theme = useTheme();
  const [selectedId, setSelectedId] = React.useState(theme.preset.id);
  const [mode, setMode] = React.useState<ResolvedMode>(theme.resolvedMode);
  const [apart, setApart] = React.useState(true);
  const [lifted, setLifted] = React.useState<number | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const assembleSoon = React.useCallback((delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setApart(false), delay);
  }, []);

  // Entra separada y se arma sola una vez.
  React.useEffect(() => {
    assembleSoon(1100);
    return () => clearTimeout(timer.current);
  }, [assembleSoon]);

  const preset = CATALOG.find((item) => item.id === selectedId) ?? CATALOG[0];
  const isCustom = preset.id === CUSTOM_THEME_ID;
  const isActive = theme.preset.id === preset.id;
  const options: ScopeOptions = { preset, mode, radius: theme.radius, density: theme.density, font: theme.font, headingFont: theme.headingFont };
  const fonts = scopeFonts(options);

  const pick = (id: string) => {
    setSelectedId(id);
    setLifted(null);
    setApart(true);
    assembleSoon(ASSEMBLE_MS);
  };
  const toggle = () => {
    clearTimeout(timer.current);
    setLifted(null);
    setApart((current) => !current);
  };

  return (
    <div className="flex flex-col gap-6">
      <div role="radiogroup" aria-label="Temas" className="flex flex-wrap gap-2">
        {CATALOG.map((item) => {
          const selected = item.id === preset.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.name}
              title={item.name}
              onClick={() => pick(item.id)}
              className={cn(
                "rounded-full p-1 ring-2 transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-ring motion-reduce:transition-none",
                selected ? "scale-110 ring-primary" : "ring-transparent"
              )}
            >
              <ThemeSwatch preset={item} className="size-8" />
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
        <ScopedTheme options={options} className="flex h-[460px] items-center justify-center overflow-hidden rounded-3xl !bg-transparent [perspective:2000px]">
          <LayeredCard barber={BARBERS[0]} apart={apart} lifted={lifted} />
        </ScopedTheme>

        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <p className="font-heading text-3xl font-bold tracking-tight text-text-primary">{preset.name}</p>
            <p className="mt-1 text-sm text-text-secondary">{preset.description}</p>
          </div>

          <ul className="flex flex-col gap-1" onPointerLeave={() => setLifted(null)}>
            {LAYERS.map((layer, index) => (
              <li key={layer.id}>
                <button
                  type="button"
                  onPointerEnter={() => {
                    clearTimeout(timer.current);
                    setApart(true);
                    setLifted(index);
                  }}
                  onFocus={() => {
                    clearTimeout(timer.current);
                    setApart(true);
                    setLifted(index);
                  }}
                  onBlur={() => setLifted(null)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    lifted === index ? "border-primary/60 bg-surface" : "border-transparent"
                  )}
                >
                  <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                  <ScopedTheme options={options} className="size-5 shrink-0 overflow-hidden rounded-md border border-border/70 !bg-transparent">
                    <span className={cn("block size-full", layer.dot)} />
                  </ScopedTheme>
                  <span className="flex-1 text-sm font-semibold text-text-primary">{layer.name}</span>
                  <code className="font-mono text-[11px] text-text-muted">{layer.cls}</code>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={toggle}>
              <ThemaIcon name="layers" size="sm" />
              {apart ? "Armar la tarjeta" : "Ver las capas"}
            </Button>
            <SegmentedControl ariaLabel="Modo de la vista previa" size="sm" options={MODE_OPTIONS} value={mode} onChange={(value) => setMode(value as ResolvedMode)} />
          </div>

          <div className="flex flex-wrap gap-2">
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
            <CopyAction text={themeToCss(preset, theme.radius, { body: fonts.body, heading: fonts.heading }, theme.density)} label="Copiar CSS" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** La tarjeta del barbero, pequeña y ya armada. */
function BarberMini({ barber }: { barber: Barber }) {
  return (
    <div className="p-3">
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-card p-4 text-center shadow-card">
        <span className="rounded-full border-2 border-primary p-0.5">
          <Avatar className="size-12">
            <AvatarImage src={barber.photo} alt="" />
            <AvatarFallback>{barber.name.slice(0, 1)}</AvatarFallback>
          </Avatar>
        </span>
        <span className="min-w-0">
          <span className="block truncate font-heading text-sm font-bold text-text-primary">{barber.name}</span>
          <span className="flex items-center justify-center gap-1 text-[11px] text-text-secondary">
            <ThemaIcon name="star" className="size-3 text-primary" />
            4,9 · Hoy, 10:30
          </span>
        </span>
        <Button size="sm" tabIndex={-1} className="w-full">
          Agendar
        </Button>
      </div>
    </div>
  );
}

/** Todos los temas a la vez sobre la misma tarjeta, en el modo de quien mira. Pasa por uno para verlo en el otro. */
export function ThemeWall() {
  const theme = useTheme();
  const [flipped, setFlipped] = React.useState<string | null>(null);
  const other: ResolvedMode = theme.resolvedMode === "dark" ? "light" : "dark";

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {CATALOG.map((preset, index) => {
        const mode = flipped === preset.id ? other : theme.resolvedMode;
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
              options={{ preset, mode, radius: theme.radius, density: theme.density, font: theme.font, headingFont: theme.headingFont }}
              className="overflow-hidden rounded-3xl border border-border/60 transition-transform duration-300 ease-out-expo group-hover/wall:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover/wall:translate-y-0"
            >
              <div inert>
                <BarberMini barber={BARBERS[index % BARBERS.length]} />
              </div>
            </ScopedTheme>
            <figcaption className="flex items-center gap-2 px-1 text-sm font-semibold text-text-primary">
              <ThemeSwatch preset={preset} className="size-4" />
              <span className="truncate">{preset.name}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
