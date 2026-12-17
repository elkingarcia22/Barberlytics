import * as React from "react";
import { GlassIcon, ThemaIcon, type GlassSize, type GlassTone } from "@/icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useCopy } from "../../hooks/useCopy";
import { GLASS_SHORTCUTS, GLASS_SIZES, GLASS_TONES, MENU, type GlassShortcut } from "./iconData";

/** Ilustraciones Glass, el menú de la barbería y lo que oye un lector de pantalla. */

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1 font-mono text-xs transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "bg-primary text-primary-foreground" : "text-text-secondary hover:text-text-primary"
      )}
    >
      {children}
    </button>
  );
}

function GlassShortcutTile({ item, tone, size }: { item: GlassShortcut; tone: GlassTone; size: GlassSize }) {
  const snippet = `<GlassIcon name="${item.name}" tone="${tone}"${size === 64 ? "" : ` size={${size}}`} />`;
  const { copied, copy } = useCopy();
  return (
    <li>
      <button
        type="button"
        onClick={() => void copy(snippet)}
        title={`Copiar ${snippet}`}
        className="group flex w-full items-center gap-4 rounded-2xl border border-border/60 bg-card p-4 text-left transition-[transform,border-color] duration-fast ease-out-expo hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0"
      >
        <GlassIcon name={item.name} tone={tone} size={size} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-text-primary">{item.title}</span>
          <span className="block truncate text-xs text-text-secondary">{item.note}</span>
          <span className="mt-1 block font-mono text-[10.5px] text-text-muted">{copied ? "Copiado" : `${item.name} · ${tone}`}</span>
        </span>
      </button>
    </li>
  );
}

/**
 * Dos capas de cristal con gradiente y el glifo del registro en blanco. Siempre junto a un título:
 * ilustran atajos, indicadores y estados vacíos; nunca van solas en un botón.
 */
export function GlassLab() {
  const [size, setSize] = React.useState<GlassSize>(64);
  const [tone, setTone] = React.useState<GlassTone | "mix">("mix");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Tamaño de las ilustraciones" className="inline-flex rounded-full border border-border/60 bg-card p-0.5">
          {GLASS_SIZES.map((value) => (
            <Pill key={value} active={value === size} onClick={() => setSize(value)}>
              {value}
            </Pill>
          ))}
        </div>
        <div role="radiogroup" aria-label="Tono de las ilustraciones" className="inline-flex flex-wrap rounded-full border border-border/60 bg-card p-0.5">
          <Pill active={tone === "mix"} onClick={() => setTone("mix")}>
            mezcla
          </Pill>
          {GLASS_TONES.map((value) => (
            <Pill key={value} active={value === tone} onClick={() => setTone(value)}>
              {value}
            </Pill>
          ))}
        </div>
      </div>
      <ul className={cn("grid gap-2", size === 96 ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4")}>
        {GLASS_SHORTCUTS.map((item, index) => (
          <GlassShortcutTile key={item.name} item={item} size={size} tone={tone === "mix" ? GLASS_TONES[index % GLASS_TONES.length] : tone} />
        ))}
      </ul>
      <p className="text-sm text-text-secondary">
        Ocho tonos (<code className="font-mono">brand</code> sigue al gradiente de marca del tema) y tres tamaños: 48, 64 y 96 px. Toca una para copiar su uso.
      </p>
    </div>
  );
}

/** El menú real: cada módulo con un objeto de la barbería. Toca uno para ver qué concepto pide. */
export function MenuScene() {
  const [active, setActive] = React.useState(MENU[1].name);
  const item = MENU.find((entry) => entry.name === active) ?? MENU[0];
  return (
    <div className="grid gap-6 md:grid-cols-[240px_minmax(0,1fr)] md:items-center">
      <nav aria-label="Menú de ejemplo" className="rounded-3xl bg-nav p-2 shadow-rail">
        <ul className="space-y-0.5">
          {MENU.map((entry) => {
            const isActive = entry.name === active;
            return (
              <li key={entry.name}>
                <button
                  type="button"
                  onClick={() => setActive(entry.name)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive ? "bg-primary/10 font-semibold text-primary ring-1 ring-inset ring-primary/25" : "text-nav-foreground/75 hover:bg-nav-foreground/10 hover:text-nav-foreground"
                  )}
                >
                  <ThemaIcon name={entry.name} size="sm" className="text-current" />
                  {entry.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div key={item.name} className="dos-rise flex flex-col items-start gap-3">
        <span className="flex size-20 items-center justify-center rounded-3xl border border-border/60 bg-card text-primary">
          <ThemaIcon name={item.name} size="xl" tone="primary" />
        </span>
        <p className="font-heading text-2xl font-bold text-text-primary">{item.label}</p>
        <code className="rounded-xl bg-surface-subtle px-3 py-2 font-mono text-xs text-text-primary">icon: iconComponent("{item.name}")</code>
        <p className="max-w-sm text-sm text-text-secondary">
          El menú pide el concepto, no el dibujo. Si mañana cambia el glifo de <span className="font-mono">{item.name}</span>, cambia en el registro y en toda la app a la vez.
        </p>
      </div>
    </div>
  );
}

const READOUTS = {
  decorative: { label: "Con texto al lado", says: "«Agendar cita, botón»", note: "El icono es decorativo (lo es por defecto): aria-hidden, el lector lee el texto." },
  labelled: { label: "Solo el icono, con nombre", says: "«Enviar recordatorio por SMS, botón»", note: "El botón lleva aria-label y un tooltip con las mismas palabras." },
  meaning: { label: "Icono con significado", says: "«Pagada, imagen»", note: "Sin texto al lado, el icono dice algo: decorative={false} y label." },
  unnamed: { label: "Solo el icono, sin nombre", says: "«Botón»", note: "Así no: el lector no sabe qué hace. Nunca un botón de solo icono sin nombre." },
} as const;

type Readout = keyof typeof READOUTS;

/** Lo que oye una persona con lector de pantalla en cada caso. */
export function ScreenReaderDemo() {
  const [mode, setMode] = React.useState<Readout>("decorative");
  const readout = READOUTS[mode];
  const sample: Record<Readout, React.ReactNode> = {
    decorative: (
      <Button tabIndex={-1}>
        <ThemaIcon name="calendarAdd" /> Agendar cita
      </Button>
    ),
    labelled: (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon" variant="outline" aria-label="Enviar recordatorio por SMS">
            <ThemaIcon name="smsCode" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Enviar recordatorio por SMS</TooltipContent>
      </Tooltip>
    ),
    meaning: <ThemaIcon name="success" size="lg" tone="positive" decorative={false} label="Pagada" />,
    unnamed: (
      <Button size="icon" variant="outline" tabIndex={-1}>
        <ThemaIcon name="smsCode" />
      </Button>
    ),
  };
  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Caso" className="flex flex-wrap gap-2">
        {(Object.keys(READOUTS) as Readout[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={key === mode}
            onClick={() => setMode(key)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              key === mode ? "border-primary bg-primary text-primary-foreground" : "border-border/60 bg-card text-text-secondary hover:text-text-primary"
            )}
          >
            {READOUTS[key].label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 rounded-3xl bg-surface-subtle p-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:items-center">
        <div className="flex min-h-[88px] items-center justify-center">{sample[mode]}</div>
        <div key={mode} className="dos-rise flex flex-col gap-2">
          <span className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <ThemaIcon name="volume" size="xs" /> El lector dice
          </span>
          <p className={cn("font-heading text-xl font-bold", mode === "unnamed" ? "text-destructive" : "text-text-primary")}>{readout.says}</p>
          <p className="text-sm text-text-secondary">{readout.note}</p>
        </div>
      </div>
    </div>
  );
}
